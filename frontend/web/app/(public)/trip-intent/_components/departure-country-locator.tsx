/// <reference types="google.maps" />

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APIProvider, useMapsLibrary } from "@vis.gl/react-google-maps";
import { Loader2, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

type CountryOption = { id: string; label: string };
type LocationRequest = {
  id: number;
  position: { lat: number; lng: number };
};
type Status = "idle" | "locating" | "geocoding" | "success" | "error";
type DepartureCountryLocatorProps = {
  countries: readonly CountryOption[];
  onCountryDetected: (countryCode: string) => void;
};

function getCountryCode(results: google.maps.GeocoderResult[]): string | null {
  for (const result of results) {
    const country = result.address_components.find((component) =>
      component.types.includes("country")
    );

    if (country?.short_name) {
      return country.short_name.toUpperCase();
    }
  }

  return null;
}

function getLocationErrorMessage(code: number): string {
  switch (code) {
    case 1:
      return "Localisation non autorisée. Vous pouvez choisir votre pays manuellement.";
    case 3:
      return "La localisation a pris trop de temps. Réessayez ou choisissez votre pays manuellement.";
    default:
      return "Votre position est indisponible. Choisissez votre pays manuellement.";
  }
}

// This component is mounted only after the user has requested location access.
function ResolveCountry({
  request,
  onResolved,
  onError,
}: Readonly<{
  request: LocationRequest;
  onResolved: (id: number, results: google.maps.GeocoderResult[]) => void;
  onError: (id: number, message: string) => void;
}>) {
  const geocoding = useMapsLibrary("geocoding");
  const lookup = useRef<Promise<google.maps.GeocoderResponse> | null>(null);

  useEffect(() => {
    if (!geocoding) {
      return;
    }

    let ignore = false;

    // Reuse the same request during Strict Mode effect replays or rerenders.
    // Each new location request mounts a new ResolveCountry instance via its key.
    if (!lookup.current) {
      lookup.current = Promise.resolve().then(() =>
        new geocoding.Geocoder().geocode({ location: request.position })
      );
    }

    void lookup.current.then(
      ({ results }) => {
        if (!ignore) {
          onResolved(request.id, results);
        }
      },
      () => {
        if (!ignore) {
          onError(
            request.id,
            "Le pays n’a pas pu être identifié. Choisissez-le manuellement."
          );
        }
      }
    );

    return () => {
      ignore = true;
    };
  }, [geocoding, request, onResolved, onError]);

  return null;
}

export function DepartureCountryLocator({
  countries,
  onCountryDetected,
}: Readonly<DepartureCountryLocatorProps>) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const requestId = useRef(0);
  const [request, setRequest] = useState<LocationRequest | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const isLoading = status === "locating" || status === "geocoding";

  const fail = useCallback((id: number, errorMessage: string) => {
    if (id !== requestId.current) {
      return;
    }

    requestId.current += 1;
    setRequest(null);
    setStatus("error");
    setMessage(errorMessage);
  }, []);

  const resolve = useCallback(
    (id: number, results: google.maps.GeocoderResult[]) => {
      if (id !== requestId.current) {
        return;
      }

      const code = getCountryCode(results);
      const country = countries.find((item) => item.id === code);

      if (!country) {
        fail(
          id,
          code
            ? "Votre pays actuel n’est pas encore proposé. Le pays sélectionné n’a pas été modifié."
            : "Aucun pays n’a pu être identifié. Le choix manuel reste disponible."
        );
        return;
      }

      // Never normalize an unsupported code to the default country (France).
      requestId.current += 1;
      setRequest(null);
      setStatus("success");
      setMessage(
        `Pays détecté : ${country.label}. Vérifiez qu’il s’agit bien du départ prévu.`
      );
      onCountryDetected(country.id);
    },
    [countries, fail, onCountryDetected]
  );

  useEffect(() => {
    return () => {
      // Native geolocation is not cancellable: discard late callbacks instead.
      requestId.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const id = requestId.current;
    const timer = window.setTimeout(() => {
      fail(id, "La détection a pris trop de temps. Choisissez votre pays manuellement.");
    }, 20000);

    return () => window.clearTimeout(timer);
  }, [isLoading, fail]);

  function requestLocation() {
    if (isLoading) {
      return;
    }

    const id = ++requestId.current;
    setMessage("");

    if (!apiKey?.trim()) {
      fail(id, "La localisation n’est pas configurée. Choisissez votre pays manuellement.");
      return;
    }

    if (!window.isSecureContext || !("geolocation" in navigator)) {
      fail(id, "Localisation indisponible ici. Utilisez localhost ou HTTPS, ou choisissez votre pays manuellement.");
      return;
    }

    setStatus("locating");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (id !== requestId.current) {
          return;
        }

        setStatus("geocoding");
        setRequest({
          id,
          position: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        });
      },
      (error) => fail(id, getLocationErrorMessage(error.code)),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 1000 * 60 * 15 }
    );
  }

  function cancel() {
    requestId.current += 1;
    setRequest(null);
    setStatus("idle");
    setMessage("");
  }

  return (
    <div className="space-y-2 border-t border-black/5 pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-10 whitespace-normal rounded-xl py-2 text-left"
          disabled={isLoading}
          onClick={requestLocation}
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <LocateFixed aria-hidden="true" className="mr-2 h-4 w-4 shrink-0" />
          )}
          {status === "locating"
            ? "Localisation…"
            : status === "geocoding"
              ? "Identification du pays…"
              : "Utiliser ma position actuelle"}
        </Button>

        {isLoading && (
          <Button type="button" variant="ghost" onClick={cancel}>
            Annuler
          </Button>
        )}
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Facultatif : après votre autorisation, vos coordonnées sont transmises à
        Google pour identifier le pays. Vous pouvez ensuite corriger ce choix.
      </p>

      <div role="status" aria-live="polite" aria-atomic="true">
        {message && (
          <p className={status === "error" ? "text-sm text-red-700" : "text-sm text-emerald-800"}>
            {message}
          </p>
        )}
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Détection du pays :{" "}
        <span translate="no" className="whitespace-nowrap font-sans text-xs font-normal not-italic tracking-normal text-[#5e5e5e]">
          Google Maps
        </span>
      </p>

      {request && apiKey && (
        <APIProvider
          apiKey={apiKey}
          onError={() => fail(request.id, "Le service de localisation est indisponible. Choisissez votre pays manuellement.")}
        >
          <ResolveCountry
            key={request.id}
            request={request}
            onResolved={resolve}
            onError={fail}
          />
        </APIProvider>
      )}
    </div>
  );
}
