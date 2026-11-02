"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updateAdminDestination,
  type AdminDestination,
} from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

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

type EditDestinationFormProps = {
  destination: AdminDestination;
};

function toInputValue(value: string | number | null) {
  return value === null ? "" : String(value);
}

function parseNumberOrNull(value: string) {
  const normalized = value.trim().replace(",", ".");

  if (!normalized) {
    return null;
  }

  const number = Number(normalized);

  return Number.isFinite(number) ? number : null;
}

function toNullableString(value: string) {
  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}

export function EditDestinationForm({
  destination,
}: EditDestinationFormProps) {
  const router = useRouter();

  const [canonicalName, setCanonicalName] = useState(
    destination.canonicalName
  );
  const [slug, setSlug] = useState(destination.slug);

  const [countryCode, setCountryCode] = useState(
    toInputValue(destination.countryCode)
  );
  const [countryName, setCountryName] = useState(
    toInputValue(destination.countryName)
  );
  const [city, setCity] = useState(toInputValue(destination.city));
  const [continent, setContinent] = useState(
    destination.continent ?? "Europe"
  );

  const [shortTagline, setShortTagline] = useState(
    toInputValue(destination.shortTagline)
  );
  const [description, setDescription] = useState(
    toInputValue(destination.description)
  );

  const [bestPeriod, setBestPeriod] = useState(
    toInputValue(destination.bestPeriod)
  );
  const [primaryLanguage, setPrimaryLanguage] = useState(
    toInputValue(destination.primaryLanguage)
  );
  const [spokenLanguages, setSpokenLanguages] = useState(
    toInputValue(destination.spokenLanguages)
  );

  const [currencyCode, setCurrencyCode] = useState(
    toInputValue(destination.currencyCode)
  );
  const [timeZone, setTimeZone] = useState(
    toInputValue(destination.timeZone)
  );

  const [safetyLevel, setSafetyLevel] = useState(
    destination.safetyLevel ?? "medium"
  );
  const [englishProficiency, setEnglishProficiency] = useState(
    destination.englishProficiency ?? "medium"
  );

  const [visaRequiredForFr, setVisaRequiredForFr] = useState(
    Boolean(destination.visaRequiredForFr)
  );
  const [visaInfo, setVisaInfo] = useState(
    toInputValue(destination.visaInfo)
  );

  const [latitude, setLatitude] = useState(
    toInputValue(destination.latitude)
  );
  const [longitude, setLongitude] = useState(
    toInputValue(destination.longitude)
  );
  const [averageDailyCost, setAverageDailyCost] = useState(
    toInputValue(destination.averageDailyCost)
  );
  const [budgetLevel, setBudgetLevel] = useState(
    destination.budgetLevel ?? "medium"
  );

  const [published, setPublished] = useState(destination.published);

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);

    try {
      await updateAdminDestination(destination.id, {
        canonicalName,
        slug,
        description: toNullableString(description),

        countryCode: toNullableString(countryCode.toUpperCase()),
        countryName: toNullableString(countryName),
        city: toNullableString(city),
        continent: toNullableString(continent),

        latitude: parseNumberOrNull(latitude),
        longitude: parseNumberOrNull(longitude),

        averageDailyCost: parseNumberOrNull(averageDailyCost),
        budgetLevel,

        published,

        shortTagline: toNullableString(shortTagline),

        bestPeriod: toNullableString(bestPeriod),
        primaryLanguage: toNullableString(primaryLanguage),
        spokenLanguages: toNullableString(spokenLanguages),

        currencyCode: toNullableString(currencyCode.toUpperCase()),
        timeZone: toNullableString(timeZone),

        safetyLevel,
        englishProficiency,

        visaRequiredForFr,
        visaInfo: toNullableString(visaInfo),
      });

      toast.success("Destination mise à jour.", {
        position: "top-center",
      });

      router.push("/admin/destinations");
      router.refresh();
    } catch {
      toast.error("Impossible de mettre à jour la destination.", {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Identité</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <Label>Nom</Label>
            <Input
              value={canonicalName}
              onChange={(event) => setCanonicalName(event.target.value)}
              required
            />
          </label>

          <label className="space-y-2">
            <Label>Slug</Label>
            <Input
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              required
            />
          </label>

          <label className="space-y-2">
            <Label>Pays</Label>
            <Input
              value={countryName}
              onChange={(event) => setCountryName(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Code pays</Label>
            <Input
              value={countryCode}
              onChange={(event) =>
                setCountryCode(event.target.value.toUpperCase())
              }
              maxLength={2}
            />
          </label>

          <label className="space-y-2">
            <Label>Ville</Label>
            <Input
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Continent</Label>
            <select
              value={continent}
              onChange={(event) => setContinent(event.target.value)}
              className="h-10 w-full rounded-md border bg-white px-3 text-sm"
            >
              {CONTINENTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Éditorial</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <label className="space-y-2">
            <Label>Tagline courte</Label>
            <Input
              value={shortTagline}
              onChange={(event) => setShortTagline(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={8}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Coordonnées et budget</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <Label>Latitude</Label>
            <Input
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Longitude</Label>
            <Input
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Budget moyen / jour</Label>
            <Input
              value={averageDailyCost}
              onChange={(event) => setAverageDailyCost(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Niveau budget</Label>
            <select
              value={budgetLevel}
              onChange={(event) => setBudgetLevel(event.target.value)}
              className="h-10 w-full rounded-md border bg-white px-3 text-sm"
            >
              {BUDGET_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Informations pratiques</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <Label>Période idéale</Label>
            <Input
              value={bestPeriod}
              onChange={(event) => setBestPeriod(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Langue principale</Label>
            <Input
              value={primaryLanguage}
              onChange={(event) => setPrimaryLanguage(event.target.value)}
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <Label>Langues parlées</Label>
            <Input
              value={spokenLanguages}
              onChange={(event) => setSpokenLanguages(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Devise</Label>
            <Input
              value={currencyCode}
              onChange={(event) =>
                setCurrencyCode(event.target.value.toUpperCase())
              }
              maxLength={3}
            />
          </label>

          <label className="space-y-2">
            <Label>Fuseau horaire</Label>
            <Input
              value={timeZone}
              onChange={(event) => setTimeZone(event.target.value)}
            />
          </label>

          <label className="space-y-2">
            <Label>Sécurité</Label>
            <select
              value={safetyLevel}
              onChange={(event) => setSafetyLevel(event.target.value)}
              className="h-10 w-full rounded-md border bg-white px-3 text-sm"
            >
              {SAFETY_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <Label>Anglais</Label>
            <select
              value={englishProficiency}
              onChange={(event) =>
                setEnglishProficiency(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-white px-3 text-sm"
            >
              {ENGLISH_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-3 rounded-lg border p-4 md:col-span-2">
            <input
              type="checkbox"
              checked={visaRequiredForFr}
              onChange={(event) =>
                setVisaRequiredForFr(event.target.checked)
              }
            />
            <span className="text-sm font-medium">
              Visa requis pour les voyageurs français
            </span>
          </label>

          <label className="space-y-2 md:col-span-2">
            <Label>Infos visa</Label>
            <Textarea
              value={visaInfo}
              onChange={(event) => setVisaInfo(event.target.value)}
              rows={4}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Publication</CardTitle>
        </CardHeader>

        <CardContent>
          <label className="flex items-center gap-3 rounded-lg border p-4">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
            />

            <span className="text-sm font-medium">
              Destination publiée
            </span>
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className="rounded-lg"
          onClick={() => router.push("/admin/destinations")}
        >
          Annuler
        </Button>

        <Button type="submit" className="rounded-lg" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
