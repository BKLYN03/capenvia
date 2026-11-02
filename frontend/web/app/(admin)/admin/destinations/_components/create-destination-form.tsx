"use client";

import { FormEvent, useState } from "react";
import { LocationMap } from "@/components/maps/location-map";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const CONTINENTS = [
  "Europe",
  "Asia",
  "Africa",
  "North America",
  "South America",
  "Oceania",
];

const SAFETY_LEVELS = ["low", "medium", "high"];
const ENGLISH_LEVELS = ["low", "medium", "high"];
const BUDGET_LEVELS = ["low", "medium", "high", "premium"];

function parseCoordinate(value: string) {
  const normalized = value.trim().replace(",", ".");

  if (!normalized) {
    return null;
  }

  const number = Number(normalized);

  return Number.isFinite(number) ? number : null;
}

function toNumberOrNull(value: string) {
  return parseCoordinate(value);
}

function isValidLatitude(value: number | null) {
  return value !== null && value >= -90 && value <= 90;
}

function isValidLongitude(value: number | null) {
  return value !== null && value >= -180 && value <= 180;
}

function toNullableString(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function MapPreview({
  latitude,
  longitude,
}: {
  latitude: string;
  longitude: string;
}) {
  const parsedLatitude = parseCoordinate(latitude);
  const parsedLongitude = parseCoordinate(longitude);

  const hasValidCoordinates =
    isValidLatitude(parsedLatitude) && isValidLongitude(parsedLongitude);

  if (!hasValidCoordinates || parsedLatitude === null || parsedLongitude === null) {
    return (
      <div className="flex h-full min-h-[260px] items-center justify-center rounded-xl border bg-muted/20 p-6 text-center">
        <div>
          <p className="text-sm font-medium">Map preview</p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Renseigne une latitude et une longitude valides pour afficher le
            point sur la carte.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Exemple : Kyoto → 35.0116, 135.7681
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-muted/20 p-4">
      <p className="text-sm font-medium">Aperçu de la destination</p>
      <p className="mb-3 text-xs text-muted-foreground">{parsedLatitude.toFixed(4)}, {parsedLongitude.toFixed(4)}</p>
      <LocationMap latitude={parsedLatitude} longitude={parsedLongitude} name="Destination en cours de création" lazy={false} />
    </div>
  );
}

export function CreateDestinationForm() {
  const router = useRouter();

  const [canonicalName, setCanonicalName] = useState("");
  const [slug, setSlug] = useState("");

  const [countryCode, setCountryCode] = useState("");
  const [countryName, setCountryName] = useState("");
  const [city, setCity] = useState("");
  const [continent, setContinent] = useState("Europe");

  const [shortTagline, setShortTagline] = useState("");
  const [description, setDescription] = useState("");

  const [bestPeriod, setBestPeriod] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState("");
  const [spokenLanguages, setSpokenLanguages] = useState("");

  const [currencyCode, setCurrencyCode] = useState("");
  const [timeZone, setTimeZone] = useState("");

  const [safetyLevel, setSafetyLevel] = useState("medium");
  const [englishProficiency, setEnglishProficiency] = useState("medium");

  const [visaRequiredForFr, setVisaRequiredForFr] = useState(false);
  const [visaInfo, setVisaInfo] = useState("");

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [averageDailyCost, setAverageDailyCost] = useState("");
  const [budgetLevel, setBudgetLevel] = useState("medium");

  const [published, setPublished] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/destinations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          canonicalName,
          slug: toNullableString(slug),

          countryCode: toNullableString(countryCode.toUpperCase()),
          countryName: toNullableString(countryName),
          city: toNullableString(city),
          continent: toNullableString(continent),

          shortTagline: toNullableString(shortTagline),
          description: toNullableString(description),

          bestPeriod: toNullableString(bestPeriod),
          primaryLanguage: toNullableString(primaryLanguage),
          spokenLanguages: toNullableString(spokenLanguages),

          currencyCode: toNullableString(currencyCode.toUpperCase()),
          timeZone: toNullableString(timeZone),

          safetyLevel,
          englishProficiency,

          visaRequiredForFr,
          visaInfo: toNullableString(visaInfo),

          latitude: toNumberOrNull(latitude),
          longitude: toNumberOrNull(longitude),
          averageDailyCost: toNumberOrNull(averageDailyCost),
          budgetLevel,

          published,
        }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("Une destination avec ce slug existe déjà.");
        }

        if (response.status === 400) {
          throw new Error("Le formulaire contient une donnée invalide.");
        }

        throw new Error(`Erreur API ${response.status}`);
      }

      const createdDestination = await response.json();

      setSuccessMessage(
        `Destination "${createdDestination.canonicalName}" créée avec succès.`
      );

      setCanonicalName("");
      setSlug("");
      setCountryCode("");
      setCountryName("");
      setCity("");
      setContinent("Europe");
      setShortTagline("");
      setDescription("");
      setBestPeriod("");
      setPrimaryLanguage("");
      setSpokenLanguages("");
      setCurrencyCode("");
      setTimeZone("");
      setSafetyLevel("medium");
      setEnglishProficiency("medium");
      setVisaRequiredForFr(false);
      setVisaInfo("");
      setLatitude("");
      setLongitude("");
      setAverageDailyCost("");
      setBudgetLevel("medium");
      setPublished(false);

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur inconnue est survenue."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nouvelle destination</CardTitle>
        <CardDescription>
          Crée une fiche destination enrichie pour le catalogue CapEnvia.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-sm font-medium">Identité</h3>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="canonical-name">Nom canonique</Label>
                <Input
                  id="canonical-name"
                  value={canonicalName}
                  onChange={(event) => setCanonicalName(event.target.value)}
                  placeholder="Ex: Kyoto"
                  required
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug optionnel</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  placeholder="Laisse vide pour génération automatique"
                  maxLength={255}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-medium">Localisation</h3>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-5">
                <div className="grid gap-5 md:grid-cols-4">
                    <div className="space-y-2">
                    <Label htmlFor="country-code">Code pays</Label>
                    <Input
                        id="country-code"
                        value={countryCode}
                        onChange={(event) => setCountryCode(event.target.value)}
                        placeholder="JP"
                        maxLength={2}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="country-name">Pays</Label>
                    <Input
                        id="country-name"
                        value={countryName}
                        onChange={(event) => setCountryName(event.target.value)}
                        placeholder="Japon"
                        maxLength={255}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="city">Ville</Label>
                    <Input
                        id="city"
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        placeholder="Kyoto"
                        maxLength={255}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="continent">Continent</Label>
                    <select
                        id="continent"
                        value={continent}
                        onChange={(event) => setContinent(event.target.value)}
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                        {CONTINENTS.map((continentOption) => (
                        <option key={continentOption} value={continentOption}>
                            {continentOption}
                        </option>
                        ))}
                    </select>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                        id="latitude"
                        value={latitude}
                        onChange={(event) => setLatitude(event.target.value)}
                        placeholder="35.0116"
                        inputMode="decimal"
                    />
                    <p className="text-xs text-muted-foreground">
                        Nord/Sud. Entre -90 et 90.
                    </p>
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                        id="longitude"
                        value={longitude}
                        onChange={(event) => setLongitude(event.target.value)}
                        placeholder="135.7681"
                        inputMode="decimal"
                    />
                    <p className="text-xs text-muted-foreground">
                        Est/Ouest. Entre -180 et 180.
                    </p>
                    </div>
                </div>

                <div className="rounded-lg border bg-muted/20 p-4 text-xs text-muted-foreground">
                    <p className="font-medium text-foreground">Astuce coordonnées</p>
                    <p className="mt-1">
                    Dans un service cartographique, copie les
                    coordonnées. Le premier nombre est la latitude, le second la longitude.
                    </p>
                </div>
                </div>

                <MapPreview latitude={latitude} longitude={longitude} />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-medium">Contenu éditorial</h3>

            <div className="space-y-2">
              <Label htmlFor="short-tagline">Tagline</Label>
              <Input
                id="short-tagline"
                value={shortTagline}
                onChange={(event) => setShortTagline(event.target.value)}
                placeholder="Ex: Temples dorés, ruelles de bois et saisons qui changent tout."
                maxLength={280}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description longue</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Rédige une description immersive, précise et séduisante."
                rows={7}
              />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-medium">Informations pratiques</h3>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="best-period">Meilleure période</Label>
                <Input
                  id="best-period"
                  value={bestPeriod}
                  onChange={(event) => setBestPeriod(event.target.value)}
                  placeholder="Mars à mai, octobre à novembre"
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="primary-language">Langue principale</Label>
                <Input
                  id="primary-language"
                  value={primaryLanguage}
                  onChange={(event) => setPrimaryLanguage(event.target.value)}
                  placeholder="Japonais"
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="spoken-languages">Langues parlées</Label>
                <Input
                  id="spoken-languages"
                  value={spokenLanguages}
                  onChange={(event) => setSpokenLanguages(event.target.value)}
                  placeholder="Japonais, anglais dans les zones touristiques"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="currency-code">Devise</Label>
                <Input
                  id="currency-code"
                  value={currencyCode}
                  onChange={(event) => setCurrencyCode(event.target.value)}
                  placeholder="JPY"
                  maxLength={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time-zone">Fuseau horaire</Label>
                <Input
                  id="time-zone"
                  value={timeZone}
                  onChange={(event) => setTimeZone(event.target.value)}
                  placeholder="Asia/Tokyo"
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="average-daily-cost">Budget moyen / jour</Label>
                <Input
                  id="average-daily-cost"
                  value={averageDailyCost}
                  onChange={(event) =>
                    setAverageDailyCost(event.target.value)
                  }
                  placeholder="95"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="budget-level">Niveau budget</Label>
                <select
                  id="budget-level"
                  value={budgetLevel}
                  onChange={(event) => setBudgetLevel(event.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {BUDGET_LEVELS.map((budgetOption) => (
                    <option key={budgetOption} value={budgetOption}>
                      {budgetOption}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="safety-level">Sécurité</Label>
                <select
                  id="safety-level"
                  value={safetyLevel}
                  onChange={(event) => setSafetyLevel(event.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {SAFETY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="english-proficiency">Niveau d’anglais</Label>
                <select
                  id="english-proficiency"
                  value={englishProficiency}
                  onChange={(event) =>
                    setEnglishProficiency(event.target.value)
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {ENGLISH_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-medium">Visa & publication</h3>

            <div className="flex items-center gap-3">
              <input
                id="visa-required"
                type="checkbox"
                checked={visaRequiredForFr}
                onChange={(event) =>
                  setVisaRequiredForFr(event.target.checked)
                }
                className="h-4 w-4 rounded border-input"
              />
              <Label htmlFor="visa-required">
                Visa requis pour les citoyens français
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visa-info">Information visa</Label>
              <Textarea
                id="visa-info"
                value={visaInfo}
                onChange={(event) => setVisaInfo(event.target.value)}
                placeholder="Ex: Aucun visa requis pour un séjour touristique de moins de 90 jours."
                rows={3}
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                id="published"
                type="checkbox"
                checked={published}
                onChange={(event) => setPublished(event.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <Label htmlFor="published">Publier directement</Label>
            </div>
          </section>

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">
              {successMessage}
            </div>
          )}

          <Button type="submit" disabled={isSubmitting || !canonicalName.trim()}>
            {isSubmitting ? "Création..." : "Créer la destination"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
