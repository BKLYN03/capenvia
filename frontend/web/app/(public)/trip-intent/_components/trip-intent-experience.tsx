"use client";

import { useEffect, useMemo, useState, type ElementType } from "react";
import { useRouter } from "next/navigation";
import {
  Backpack,
  Check,
  ChevronsUpDown,
  Coins,
  CreditCard,
  Gem,
  Heart,
  Home,
  Languages,
  Loader2,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Waves,
  Zap,
} from "lucide-react";
import {
  createRecommendations,
  createTripIntent,
  isDepartureCity,
  type DepartureCity,
  type PublicDestinationTag,
  type TripIntentResponse,
} from "@/lib/api/public";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getMyProfile } from "@/lib/api/me";
import { getAuthToken } from "@/lib/auth/session";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  TravelIllustration,
  TravelIllustrationVariant,
} from "@/components/public/travel-illustration";

import { DepartureCountryLocator } from "./departure-country-locator";
import { DepartureCitySelector } from "./departure-city-selector";
import { formatDepartureLabel } from "@/lib/format/departure";
import {
  climateSelectionGuidance,
  isRetiredTripIntentTag,
  isVisibleTripIntentTag,
  selectionGuidance,
} from "@/lib/trip-intent/tag-selection";

type TravelerType = "solo" | "couple" | "family" | "friends";
type BudgetLevel = "low" | "medium" | "high" | "premium";
type SafetyImportance = "low" | "medium" | "high";
type LanguageComfort = "low" | "medium" | "high";
type RhythmPreference = "calme" | "balanced" | "festif";
type DepartureCountryCode = "FR" | "BE" | "CH" | "CA" | "US" | "MA";

const TRAVEL_STYLES: Array<{
  id: TravelerType;
  icon: ElementType;
  illustration: TravelIllustrationVariant;
  label: string;
  desc: string;
}> = [
  {
    id: "solo",
    icon: Backpack,
    illustration: "solo",
    label: "En solo",
    desc: "Liberté, rythme personnel, rencontres",
  },
  {
    id: "couple",
    icon: Heart,
    illustration: "couple",
    label: "En couple",
    desc: "Escapade, douceur, moments à deux",
  },
  {
    id: "family",
    icon: Home,
    illustration: "family",
    label: "En famille",
    desc: "Simple, sûr, adapté à tous",
  },
  {
    id: "friends",
    icon: Users,
    illustration: "friends",
    label: "Entre amis",
    desc: "Découvertes, énergie, souvenirs",
  },
];

const BUDGET_LEVELS: Array<{
  id: BudgetLevel;
  icon: ElementType;
  illustration: TravelIllustrationVariant;
  label: string;
  desc: string;
}> = [
  {
    id: "low",
    icon: Coins,
    illustration: "budget-low",
    label: "Économique",
    desc: "Optimiser sans se priver",
  },
  {
    id: "medium",
    icon: Wallet,
    illustration: "budget-medium",
    label: "Modéré",
    desc: "Bon équilibre confort / prix",
  },
  {
    id: "high",
    icon: CreditCard,
    illustration: "budget-high",
    label: "Confort",
    desc: "Plus de marge et de fluidité",
  },
  {
    id: "premium",
    icon: Gem,
    illustration: "budget-premium",
    label: "Premium",
    desc: "Expérience sans trop compter",
  },
];

const SAFETY_LEVELS: Array<{
  id: SafetyImportance;
  label: string;
  desc: string;
}> = [
  {
    id: "low",
    label: "Flexible",
    desc: "Je peux gérer un peu d’imprévu.",
  },
  {
    id: "medium",
    label: "Équilibré",
    desc: "Je veux un cadre rassurant sans tout filtrer.",
  },
  {
    id: "high",
    label: "Prioritaire",
    desc: "Je privilégie les destinations très rassurantes.",
  },
];

const LANGUAGE_COMFORT_LEVELS: Array<{
  id: LanguageComfort;
  icon: ElementType;
  label: string;
  desc: string;
}> = [
  {
    id: "low",
    icon: Sparkles,
    label: "Peu importe",
    desc: "Je peux me débrouiller même si la langue locale est différente.",
  },
  {
    id: "medium",
    icon: Languages,
    label: "Je préfère être à l’aise",
    desc: "L’anglais, le français ou une langue familière est un vrai plus.",
  },
  {
    id: "high",
    icon: ShieldCheck,
    label: "Important pour moi",
    desc: "Je privilégie les destinations où la communication sera simple.",
  },
];

const RHYTHM_PREFERENCES: Array<{
  id: RhythmPreference;
  icon: ElementType;
  label: string;
  desc: string;
}> = [
  {
    id: "calme",
    icon: Waves,
    label: "Calme",
    desc: "Je cherche un rythme doux, moins d’affluence et plus de respiration.",
  },
  {
    id: "balanced",
    icon: Sparkles,
    label: "Équilibré",
    desc: "Je veux pouvoir alterner visites, pauses et lieux animés.",
  },
  {
    id: "festif",
    icon: Zap,
    label: "Animé",
    desc: "Je veux une destination vivante, avec de l’énergie et de l’ambiance.",
  },
];

const DEPARTURE_COUNTRIES: Array<{
  id: DepartureCountryCode;
  label: string;
  desc: string;
}> = [
  {
    id: "FR",
    label: "France",
    desc: "Point de départ par défaut pour estimer l’accessibilité.",
  },
  {
    id: "BE",
    label: "Belgique",
    desc: "Utile pour comparer les destinations depuis l’Europe de l’Ouest.",
  },
  {
    id: "CH",
    label: "Suisse",
    desc: "Prend en compte un départ depuis l’Europe centrale.",
  },
  {
    id: "CA",
    label: "Canada",
    desc: "Adapte le signal d’accessibilité depuis l’Amérique du Nord.",
  },
  {
    id: "US",
    label: "États-Unis",
    desc: "Adapte le signal d’accessibilité depuis l’Amérique du Nord.",
  },
  {
    id: "MA",
    label: "Maroc",
    desc: "Adapte le signal d’accessibilité depuis l’Afrique du Nord.",
  },
];

const DURATION_OPTIONS = [
  { value: "3", label: "3 jours" },
  { value: "5", label: "5 jours" },
  { value: "7", label: "1 semaine" },
  { value: "10", label: "10 jours" },
  { value: "14", label: "2 semaines" },
];

const PERIOD_OPTIONS = [
  { value: "flexible", label: "Flexible" },
  { value: "janvier", label: "Janvier" },
  { value: "février", label: "Février" },
  { value: "mars", label: "Mars" },
  { value: "avril", label: "Avril" },
  { value: "mai", label: "Mai" },
  { value: "juin", label: "Juin" },
  { value: "juillet", label: "Juillet" },
  { value: "août", label: "Août" },
  { value: "septembre", label: "Septembre" },
  { value: "octobre", label: "Octobre" },
  { value: "novembre", label: "Novembre" },
  { value: "décembre", label: "Décembre" },
];

const TRAVELER_VALUES: TravelerType[] = [
  "solo",
  "couple",
  "family",
  "friends",
];

const BUDGET_VALUES: BudgetLevel[] = ["low", "medium", "high", "premium"];
const SAFETY_VALUES: SafetyImportance[] = ["low", "medium", "high"];
const LANGUAGE_COMFORT_VALUES: LanguageComfort[] = ["low", "medium", "high"];
const RHYTHM_VALUES: RhythmPreference[] = ["calme", "balanced", "festif"];
const DEPARTURE_COUNTRY_VALUES: DepartureCountryCode[] = [
  "FR",
  "BE",
  "CH",
  "CA",
  "US",
  "MA",
];

const CONTINENTS = [
  { id: "Europe", label: "🌍 Europe" },
  { id: "Asia", label: "🌏 Asie" },
  { id: "Africa", label: "🌍 Afrique" },
  { id: "North America", label: "🌎 Amérique du Nord" },
  { id: "South America", label: "🌎 Amérique du Sud" },
  { id: "Oceania", label: "🦘 Océanie" },
];

const MATCHING_LOADING_MESSAGES = [
  "Analyse de vos envies…",
  "Comparaison des destinations…",
  "Préparation des explications…",
  "Classement des meilleurs matchs…",
];

const TAG_CATEGORY_LABELS: Record<string, string> = {
  activity: "Activités",
  ambiance: "Ambiances",
  climate: "Climat",
  rhythm: "Style de séjour",
  audience: "Profil voyageur",
  constraint: "Contraintes",
};

const AUDIENCE_TAG_SLUGS = new Set([
  "solo",
  "solo-friendly",
  "couple",
  "couple-friendly",
  "family",
  "family-friendly",
  "friends",
  "friends-friendly",
]);

const AUDIENCE_TAG_CATEGORIES = new Set(["audience"]);

function isAudienceTag(tag: PublicDestinationTag) {
  return (
    AUDIENCE_TAG_CATEGORIES.has(tag.category.toLowerCase()) ||
    AUDIENCE_TAG_SLUGS.has(tag.slug.toLowerCase())
  );
}

function toggleItem<T>(items: T[], item: T) {
  return items.includes(item)
    ? items.filter((current) => current !== item)
    : [...items, item];
}

function toTravelerType(value: string | null | undefined): TravelerType | null {
  return value && TRAVELER_VALUES.includes(value as TravelerType)
    ? (value as TravelerType)
    : null;
}

function toBudgetLevel(value: string | null | undefined): BudgetLevel | null {
  return value && BUDGET_VALUES.includes(value as BudgetLevel)
    ? (value as BudgetLevel)
    : null;
}

function toSafetyImportance(
  value: string | null | undefined
): SafetyImportance | null {
  return value && SAFETY_VALUES.includes(value as SafetyImportance)
    ? (value as SafetyImportance)
    : null;
}

function toLanguageComfort(
  value: string | null | undefined
): LanguageComfort {
  return value && LANGUAGE_COMFORT_VALUES.includes(value as LanguageComfort)
    ? (value as LanguageComfort)
    : "medium";
}

function toRhythmPreference(
  value: string | null | undefined
): RhythmPreference {
  return value && RHYTHM_VALUES.includes(value as RhythmPreference)
    ? (value as RhythmPreference)
    : "balanced";
}

function toDepartureCountryCode(
  value: string | null | undefined
): DepartureCountryCode {
  return value && DEPARTURE_COUNTRY_VALUES.includes(value as DepartureCountryCode)
    ? (value as DepartureCountryCode)
    : "FR";
}

function getTravelerLabel(value: TravelerType | null) {
  return TRAVEL_STYLES.find((item) => item.id === value)?.label ?? null;
}

function getBudgetLabel(value: BudgetLevel | null) {
  return BUDGET_LEVELS.find((item) => item.id === value)?.label ?? null;
}

function getLanguageComfortLabel(value: LanguageComfort) {
  return (
    LANGUAGE_COMFORT_LEVELS.find((item) => item.id === value)?.label ?? null
  );
}

function getRhythmPreferenceLabel(value: RhythmPreference) {
  return RHYTHM_PREFERENCES.find((item) => item.id === value)?.label ?? null;
}

function getPeriodLabel(value: string) {
  return PERIOD_OPTIONS.find((item) => item.value === value)?.label ?? value;
}

function getDepartureCountryLabel(value: DepartureCountryCode) {
  return DEPARTURE_COUNTRIES.find((item) => item.id === value)?.label ?? value;
}

function formatContinentList(continents: string[]) {
  if (continents.length === 0) {
    return "Toutes les régions";
  }

  return continents
    .map((continent) => {
      const option = CONTINENTS.find((item) => item.id === continent);
      return option?.label.replace(/^[^\s]+\s/, "") ?? continent;
    })
    .join(", ");
}

type TripIntentExperienceProps = {
  tags: PublicDestinationTag[];
  initialTripIntent?: TripIntentResponse | null;
};

export function TripIntentExperience({
  tags,
  initialTripIntent = null,
}: TripIntentExperienceProps) {
  const router = useRouter();

  const initialTagIds = useMemo(
    () => new Set(initialTripIntent?.selectedTags?.map((tag) => tag.id) ?? []),
    [initialTripIntent]
  );
  const selectableTags = useMemo(() => {
    return tags.filter(
      (tag) => !isAudienceTag(tag) && isVisibleTripIntentTag(tag, initialTagIds)
    );
  }, [tags, initialTagIds]);

  const [travelerType, setTravelerType] = useState<TravelerType | null>(() =>
    toTravelerType(initialTripIntent?.travelerType)
  );

  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel | null>(() =>
    toBudgetLevel(initialTripIntent?.budgetLevel)
  );

  const [preferredContinents, setPreferredContinents] = useState<string[]>(
    () => initialTripIntent?.preferredContinents ?? []
  );

  const [safetyImportance, setSafetyImportance] =
    useState<SafetyImportance | null>(() =>
      toSafetyImportance(initialTripIntent?.safetyImportance)
    );

  const [languageComfort, setLanguageComfort] =
    useState<LanguageComfort>(() =>
      toLanguageComfort(initialTripIntent?.languageComfort)
    );

  const [rhythmPreference, setRhythmPreference] =
    useState<RhythmPreference>(() =>
      toRhythmPreference(initialTripIntent?.rhythmPreference)
    );

  const [departureCountryCode, setDepartureCountryCode] =
    useState<DepartureCountryCode>(() =>
      toDepartureCountryCode(initialTripIntent?.departureCountryCode)
    );

  const [departureCity, setDepartureCity] = useState<DepartureCity | null>(() => {
    const city = initialTripIntent?.departureCity;
    return isDepartureCity(city) && city.countryCode === initialTripIntent?.departureCountryCode
      && city.countryCode === toDepartureCountryCode(initialTripIntent?.departureCountryCode) ? city : null;
  });
  const [departureCityDraft, setDepartureCityDraft] = useState(false);
  const departureLabel = formatDepartureLabel(departureCity, departureCountryCode, getDepartureCountryLabel(departureCountryCode));

  const [departureSelectionRevision, setDepartureSelectionRevision] = useState(0);

  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    () =>
      initialTripIntent?.selectedTags
        ?.filter((tag) => !isAudienceTag(tag))
        .map((tag) => tag.id) ?? []
  );

  const [durationDays, setDurationDays] = useState(
    () => initialTripIntent?.durationDays ?? 5
  );

  const [preferredPeriod, setPreferredPeriod] = useState(
    () => initialTripIntent?.preferredPeriod ?? "flexible"
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [createdIntent, setCreatedIntent] = useState<TripIntentResponse | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfileDefaults() {
      if (initialTripIntent) {
        return;
      }

      const token = getAuthToken();

      if (!token) {
        return;
      }

      try {
        const profile = await getMyProfile(token);

        if (
          profile.primaryPersona &&
          TRAVELER_VALUES.includes(profile.primaryPersona as TravelerType)
        ) {
          setTravelerType(profile.primaryPersona as TravelerType);
        }

        if (
          profile.budgetLevel &&
          BUDGET_VALUES.includes(profile.budgetLevel as BudgetLevel)
        ) {
          setBudgetLevel(profile.budgetLevel as BudgetLevel);
        }

        if (profile.preferredContinents?.length) {
          setPreferredContinents(profile.preferredContinents);
        }

        if (
          profile.safetySensitivity &&
          SAFETY_VALUES.includes(profile.safetySensitivity as SafetyImportance)
        ) {
          setSafetyImportance(profile.safetySensitivity as SafetyImportance);
        }
      } catch {
        // Le parcours anonyme ou token invalide ne doit pas bloquer le formulaire.
      }
    }

    void loadProfileDefaults();
  }, [initialTripIntent]);

  useEffect(() => {
    if (!isSubmitting) {
      return;
    }

    const interval = globalThis.setInterval(() => {
      setLoadingMessageIndex((current) =>
        current >= MATCHING_LOADING_MESSAGES.length - 1 ? 0 : current + 1
      );
    }, 1400);

    return () => globalThis.clearInterval(interval);
  }, [isSubmitting]);

  const groupedTags = useMemo(() => {
    return selectableTags.reduce<Record<string, PublicDestinationTag[]>>(
      (acc, tag) => {
        acc[tag.category] = acc[tag.category] ?? [];
        acc[tag.category].push(tag);
        return acc;
      },
      {}
    );
  }, [selectableTags]);

  const selectedTags = useMemo(() => {
    return selectableTags.filter((tag) => selectedTagIds.includes(tag.id));
  }, [selectableTags, selectedTagIds]);

  const climateGuidance = climateSelectionGuidance(selectedTags);

  const hasNarrowSearch =
    preferredContinents.length > 0 && selectedTags.length > 0;

  const selectedTagPreview = selectedTags
    .slice(0, 3)
    .map((tag) => tag.name)
    .join(", ");

  const canSubmit =
    travelerType !== null &&
    budgetLevel !== null &&
    selectedTagIds.length > 0 &&
    !departureCityDraft &&
    !isSubmitting;

  const completedSteps = [
    travelerType !== null,
    budgetLevel !== null,
    selectedTagIds.length > 0,
  ].filter(Boolean).length;

  const summaryItems = [
    getTravelerLabel(travelerType),
    getBudgetLabel(budgetLevel),
    getRhythmPreferenceLabel(rhythmPreference),
    getLanguageComfortLabel(languageComfort),
    `Départ : ${departureLabel}`,
    `${durationDays} jours`,
    getPeriodLabel(preferredPeriod),
    formatContinentList(preferredContinents),
  ].filter((item): item is string => Boolean(item));

  const missingSubmitHint = (() => {
    if (!travelerType) {
      return "Choisissez d’abord avec qui vous partez.";
    }

    if (!budgetLevel) {
      return "Indiquez ensuite le budget que vous avez en tête.";
    }

    if (selectedTagIds.length === 0) {
      return "Ajoutez au moins une envie pour lancer le matching.";
    }

    if (departureCityDraft) {
      return "Choisissez une ville proposée ou continuez avec le pays uniquement.";
    }
    return null;
  })();

  async function handleSubmit() {
    if (!travelerType || !budgetLevel || departureCityDraft) {
      return;
    }

    const token = getAuthToken();

    setIsSubmitting(true);
    setLoadingMessageIndex(0);
    setError(null);
    setCreatedIntent(null);

    try {
      const tripIntent = await createTripIntent(
        {
          travelerType,
          departureCountryCode,
          departureCityId: departureCity?.countryCode === departureCountryCode ? departureCity.id : undefined,
          budgetLevel,
          durationDays,
          preferredPeriod,
          preferredContinents,
          climatePreference: undefined,
          rhythmPreference:
            rhythmPreference === "balanced" ? undefined : rhythmPreference,
          safetyImportance:
            safetyImportance ?? (travelerType === "solo" ? "high" : "medium"),
          languageComfort,
          selectedTagIds,
        },
        token ?? undefined
      );

      const recommendations = await createRecommendations(
        {
          tripIntentId: tripIntent.id,
        },
        token ?? undefined
      );

      sessionStorage.setItem(
        "destimatch:lastRecommendations",
        JSON.stringify({
          tripIntent,
          recommendations,
        })
      );

      setCreatedIntent(tripIntent);

      router.push(`/recommendations/${recommendations.sessionId}`);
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
    <main className="min-h-screen">
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div>
            <Badge variant="secondary" className="px-3 py-1 text-sm">
              {initialTripIntent ? "Recherche reprise" : "Votre voyage, votre façon"}
            </Badge>

            <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">
              {initialTripIntent
                ? "Affinons votre prochaine escapade."
                : "Et si on trouvait votre prochaine destination ?"}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
              {initialTripIntent
                ? "Vos choix sont conservés. Modifiez ce qui a changé, puis relancez vos recommandations."
                : "Avec qui vous partez, votre budget, vos envies : trois choix pour faire émerger des destinations qui vous ressemblent."}
            </p>

            <p className="mt-3 text-sm text-muted-foreground">
              Quelques minutes · Résultats expliqués · Sans compte obligatoire
            </p>
          </div>

          <nav
            aria-label="Vos trois choix essentiels"
            className="rounded-2xl border border-border/50 bg-white/80 p-5"
          >
            <p className="text-sm font-medium">Votre voyage prend forme</p>

            <p
              className="mt-1 font-display text-3xl font-semibold"
              aria-live="polite"
              aria-atomic="true"
            >
              {completedSteps}
              <span className="text-lg text-muted-foreground">
                {" "}
                / 3 choix essentiels
              </span>
            </p>

            <div className="mt-4 space-y-1">
              {[
                {
                  id: "voyageurs",
                  label: "Avec qui partir",
                  complete: travelerType !== null,
                },
                {
                  id: "budget",
                  label: "Votre budget",
                  complete: budgetLevel !== null,
                },
                {
                  id: "envies",
                  label: "Vos envies",
                  complete: selectedTagIds.length > 0,
                },
              ].map((step, index) => (
                <a
                  key={step.id}
                  href={`#${step.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm transition hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm",
                      step.complete
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground"
                    )}
                  >
                    {step.complete ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </span>

                  <span className="font-medium">{step.label}</span>

                  <span className="ml-auto text-sm text-muted-foreground">
                    {step.complete ? "Prêt" : "À choisir"}
                  </span>
                </a>
              ))}
            </div>
          </nav>
        </div>

        <div className="space-y-6 pb-12">
          <Card
            id="voyageurs"
            className="scroll-mt-24 rounded-2xl border border-border/40 bg-white/90 py-6 shadow-none ring-0"
          >
            <CardHeader className="gap-3 px-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-primary"
                >
                  01
                </span>

                <CardTitle>
                  <h2 className="font-display text-2xl font-semibold leading-tight">
                    Avec qui partez-vous ?
                  </h2>
                </CardTitle>
              </div>

              <p className="text-sm leading-6 text-muted-foreground">
                Un premier repère pour adapter les recommandations à votre façon
                de voyager.
              </p>
            </CardHeader>

            <CardContent className="px-5 sm:px-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                {TRAVEL_STYLES.map((style) => {
                  const Icon = style.icon;
                  const active = travelerType === style.id;

                  return (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTravelerType(style.id)}
                      className={cn(
                        "group rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                        active
                          ? "border-primary bg-secondary/60 text-foreground ring-1 ring-primary"
                          : "border-border/60 bg-white hover:border-primary hover:bg-secondary/20"
                      )}
                    >
                      <TravelIllustration
                        variant={style.illustration}
                        className={cn(
                          "h-24 transition",
                          active
                            ? "border-primary/15 bg-white/70"
                            : "bg-muted/40"
                        )}
                      />

                      <div className="mt-4 flex items-start justify-between gap-3 px-1">
                        <div>
                          <p className="font-medium">{style.label}</p>

                          <p
                            className={cn(
                              "mt-1 text-sm leading-5",
                              active
                                ? "text-muted-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {style.desc}
                          </p>
                        </div>

                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-primary"
                          )}
                        >
                          {active ? (
                            <Check
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card
            id="budget"
            className="scroll-mt-24 rounded-2xl border border-border/40 bg-white/90 py-6 shadow-none ring-0"
          >
            <CardHeader className="gap-3 px-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-primary"
                >
                  02
                </span>

                <CardTitle>
                  <h2 className="font-display text-2xl font-semibold leading-tight">
                    Quel budget avez-vous en tête ?
                  </h2>
                </CardTitle>
              </div>

              <p className="text-sm leading-6 text-muted-foreground">
                Choisissez un niveau de dépense, pas un montant exact. La
                comparaison porte sur le coût sur place ; vols et trains
                aller-retour ne sont pas inclus.
              </p>
            </CardHeader>

            <CardContent className="px-5 sm:px-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                {BUDGET_LEVELS.map((budget) => {
                  const Icon = budget.icon;
                  const active = budgetLevel === budget.id;

                  return (
                    <button
                      key={budget.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBudgetLevel(budget.id)}
                      className={cn(
                        "group rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                        active
                          ? "border-primary bg-secondary/60 text-foreground ring-1 ring-primary"
                          : "border-border/60 bg-white hover:border-primary hover:bg-secondary/20"
                      )}
                    >
                      <TravelIllustration
                        variant={budget.illustration}
                        className={cn(
                          "h-24 transition",
                          active
                            ? "border-primary/15 bg-white/70"
                            : "bg-muted/40"
                        )}
                      />

                      <div className="mt-4 flex items-start justify-between gap-3 px-1">
                        <div>
                          <p className="font-medium">{budget.label}</p>

                          <p
                            className={cn(
                              "mt-1 text-sm leading-5",
                              active
                                ? "text-muted-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {budget.desc}
                          </p>
                        </div>

                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-primary"
                          )}
                        >
                          {active ? (
                            <Check
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card
            id="envies"
            className="scroll-mt-24 rounded-2xl border border-border/40 bg-white/90 py-6 shadow-none ring-0"
          >
            <CardHeader className="gap-3 px-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-primary"
                >
                  03
                </span>

                <CardTitle>
                  <h2 className="font-display text-2xl font-semibold leading-tight">
                    Qu’est-ce qui vous ferait plaisir ?
                  </h2>
                </CardTitle>
              </div>

              <p className="text-sm leading-6 text-muted-foreground">
                Une envie suffit pour commencer. Pour une sélection plus précise,
                choisissez-en 3 à 6 qui comptent vraiment pour vous.
              </p>
            </CardHeader>

            <CardContent className="space-y-6 px-5 sm:px-6">
              {selectionGuidance(selectedTagIds.length) && (
                <p role="status" className="rounded-xl bg-secondary/50 px-4 py-3 text-sm leading-6 text-foreground">
                  {selectionGuidance(selectedTagIds.length)}
                </p>
              )}
              {climateGuidance.length > 0 && (
                <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-foreground">
                  <p className="font-semibold">À vérifier pour le climat</p>
                  {climateGuidance.map((message) => (
                    <p key={message} className="mt-2">{message}</p>
                  ))}
                </div>
              )}
              {Object.entries(groupedTags).map(([category, categoryTags]) => (
                <div key={category}>
                  <div className="mb-3 flex items-center gap-2">
                    <h3 className="text-sm font-semibold">
                      {TAG_CATEGORY_LABELS[category] ?? category}
                    </h3>

                    <Badge variant="outline">{categoryTags.length}</Badge>
                  </div>

                  {categoryTags.some((tag) =>
                    ["petit-budget", "budget-moyen", "premium"].includes(tag.slug.toLowerCase())
                  ) && (
                    <p className="mb-3 text-sm leading-6 text-muted-foreground">
                      Le budget choisi plus haut correspond à votre niveau de dépense sur place.
                      Les tags de budget ci-dessous décrivent des caractéristiques attribuées
                      aux destinations et influencent aussi le classement.
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {categoryTags.map((tag) => {
                      const isSelected = selectedTagIds.includes(tag.id);

                      return (
                        <button
                          key={tag.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setSelectedTagIds((current) =>
                              toggleItem(current, tag.id)
                            )
                          }
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-sm"
                              : "border-border/70 bg-white text-foreground hover:border-primary hover:bg-secondary/30"
                          )}
                        >
                          {isSelected && (
                            <Check
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          )}

                          {tag.name}
                          {isRetiredTripIntentTag(tag) && (
                            <span className="text-xs opacity-80">(ancien choix)</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {selectableTags.some((tag) => tag.slug.toLowerCase() === "depaysant") && (
                <p className="text-sm leading-6 text-muted-foreground">
                  « Dépaysant » vient de votre recherche précédente. Vous pouvez le conserver ou le retirer ; il n’est plus proposé dans les nouvelles recherches.
                </p>
              )}
              {selectableTags.some((tag) => tag.slug.toLowerCase() === "sans-visa-ue") && (
                <p className="text-sm leading-6 text-muted-foreground">
                  « Sans visa (UE) » est un ancien choix que vous pouvez conserver ou retirer ; il n’est plus proposé dans les nouvelles recherches. Il ne garantit pas l’absence de visa : vérifiez les formalités auprès des autorités officielles selon votre passeport et votre séjour.
                </p>
              )}
              {Object.keys(groupedTags).length === 0 && (
                <div className="rounded-2xl border border-dashed bg-white/70 p-5 text-sm text-muted-foreground">
                  Aucune envie sélectionnable n’est disponible pour le moment.
                </div>
              )}
            </CardContent>
          </Card>

          <details className="group rounded-2xl border border-border/50 bg-white/50 p-5 sm:p-6">
            <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              <span>
                <span className="text-sm font-medium text-muted-foreground">
                  Facultatif · Vos réglages actuels sont conservés
                </span>

                <span className="mt-1 block font-display text-2xl font-semibold">
                  Affiner mon voyage
                </span>

                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  {departureLabel} ·{" "}
                  {durationDays} jours · {getPeriodLabel(preferredPeriod)}
                </span>

                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  Départ, durée, période, zone, sécurité, rythme et langues.
                </span>
              </span>

              <ChevronsUpDown
                className="mt-1 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
            </summary>

            <div className="mt-6 space-y-5 border-t border-border/40 pt-6">
              <Card className="relative z-10 overflow-visible rounded-xl border border-border/40 bg-white/80 py-5 shadow-none ring-0">
                <CardHeader>
                  <CardTitle>
                    <h3 className="text-lg font-semibold">
                      D’où partez-vous ?
                    </h3>
                  </CardTitle>

                  <p className="text-sm leading-6 text-muted-foreground">
                    Ce pays sert à estimer l’accessibilité générale des
                    destinations : distance, cohérence avec la durée du séjour
                    et transport à anticiper. Les prix de transport restent à
                    vérifier séparément.
                  </p>
                </CardHeader>

                <CardContent>
                  <div
                    className="max-w-md space-y-2"
                    role="group"
                    aria-labelledby="departure-country-label"
                  >
                    <p
                      id="departure-country-label"
                      className="text-sm font-medium"
                    >
                      Pays de départ
                    </p>

                    <TripIntentCombobox
                      value={departureCountryCode}
                      onChange={(value) => {
                        const nextCountry = toDepartureCountryCode(value);
                        if (nextCountry !== departureCountryCode) {
                          setDepartureCity(null);
                          setDepartureCityDraft(false);
                        }
                        setDepartureCountryCode(nextCountry);
                        // Reset the locator, ignoring any late detection after a manual choice.
                        setDepartureSelectionRevision(
                          (revision) => revision + 1
                        );
                      }}
                      options={DEPARTURE_COUNTRIES.map((country) => ({
                        value: country.id,
                        label: country.label,
                      }))}
                      placeholder="Sélectionner un pays"
                      searchPlaceholder="Rechercher un pays..."
                      emptyLabel="Aucun pays proposé ne correspond à votre recherche."
                    />

                    <p className="text-sm leading-5 text-muted-foreground">
                      Choisissez le pays depuis lequel vous prévoyez de
                      commencer votre voyage, même si vous vous trouvez
                      actuellement ailleurs.
                    </p>

                    <DepartureCountryLocator
                      key={departureSelectionRevision}
                      countries={DEPARTURE_COUNTRIES}
                      onCountryDetected={(value) => {
                        const country = DEPARTURE_COUNTRIES.find(
                          (item) => item.id === value
                        );

                        if (country) {
                          if (country.id !== departureCountryCode) {
                            setDepartureCity(null);
                            setDepartureCityDraft(false);
                          }
                          setDepartureCountryCode(country.id);
                        }
                      }}
                    />
                  </div>

                  <DepartureCitySelector
                    key={departureCountryCode}
                    countryCode={departureCountryCode}
                    value={departureCity}
                    disabled={isSubmitting}
                    onDraftChange={setDepartureCityDraft}
                    onChange={(city) => {
                      setDepartureCity(city);
                      // Une saisie manuelle annule toute détection GPS tardive.
                      setDepartureSelectionRevision((revision) => revision + 1);
                    }}
                  />

                  <p className="mt-4 text-sm leading-5 text-muted-foreground">
                    CapEnvia n’estime pas encore le prix exact des vols ou
                    trains. Ce choix aide seulement à éviter les recommandations
                    trop lointaines pour la durée prévue.
                  </p>
                </CardContent>
              </Card>

              <Card className="rounded-xl border border-border/40 bg-white/80 py-5 shadow-none ring-0">
                <CardHeader>
                  <CardTitle>
                    <h3 className="text-lg font-semibold">
                      Quelques détails pour mieux vous guider
                    </h3>
                  </CardTitle>

                  <p className="text-sm leading-6 text-muted-foreground">
                    Ces informations affinent le contexte, mais elles ne
                    bloquent pas le matching si votre projet est encore
                    flexible.
                  </p>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-2">
                      <span className="text-sm font-medium">
                        Durée idéale
                      </span>

                      <TripIntentCombobox
                        value={String(durationDays)}
                        onChange={(value) => setDurationDays(Number(value))}
                        options={DURATION_OPTIONS}
                        placeholder="Choisir une durée"
                        searchPlaceholder="Rechercher une durée..."
                        emptyLabel="Aucune durée trouvée."
                      />
                    </label>

                    <label className="space-y-2">
                      <span className="text-sm font-medium">
                        Période souhaitée
                      </span>

                      <TripIntentCombobox
                        value={preferredPeriod}
                        onChange={setPreferredPeriod}
                        options={PERIOD_OPTIONS}
                        placeholder="Choisir une période"
                        searchPlaceholder="Rechercher une période..."
                        emptyLabel="Aucune période trouvée."
                      />
                    </label>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-muted-foreground" />

                      <p className="text-sm font-medium">
                        Importance de la sécurité
                      </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      {SAFETY_LEVELS.map((level) => {
                        const isSelected = safetyImportance === level.id;

                        return (
                          <button
                            key={level.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSafetyImportance(level.id)}
                            className={cn(
                              "rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:border-primary",
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground shadow-md"
                                : "border-border bg-white/80 hover:border-primary/40"
                            )}
                          >
                            <span className="font-semibold">
                              {level.label}
                            </span>

                            <span
                              className={cn(
                                "mt-1 block text-sm",
                                isSelected
                                  ? "text-primary-foreground/80"
                                  : "text-muted-foreground"
                              )}
                            >
                              {level.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-xl border border-border/40 bg-white/80 py-5 shadow-none ring-0">
                <CardHeader>
                  <CardTitle>
                    <h3 className="text-lg font-semibold">
                      Une zone vous attire déjà ?
                    </h3>
                  </CardTitle>

                  <p className="text-sm leading-6 text-muted-foreground">
                    Sélectionnez une ou plusieurs régions si vous avez une
                    préférence forte. Laissez vide pour comparer toutes les
                    destinations.
                  </p>
                </CardHeader>

                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {CONTINENTS.map((continent) => {
                      const isSelected = preferredContinents.includes(
                        continent.id
                      );

                      return (
                        <button
                          key={continent.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setPreferredContinents((current) =>
                              toggleItem(current, continent.id)
                            )
                          }
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-white/80 text-foreground hover:border-primary/40"
                          )}
                        >
                          {continent.label}

                          {isSelected && <Check className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </div>

                  {hasNarrowSearch && (
                    <div className="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm leading-6 text-amber-950">
                      <p className="font-medium">
                        Recherche spécifique détectée
                      </p>

                      <p className="mt-1 text-amber-950/80">
                        Vous avez choisi une zone géographique et des envies
                        précises
                        {selectedTagPreview
                          ? ` (${selectedTagPreview})`
                          : ""}
                        . CapEnvia va respecter cette zone, mais les résultats
                        peuvent être plus limités si peu de destinations
                        correspondent à cette combinaison.
                      </p>

                      <p className="mt-2 text-sm text-amber-950/70">
                        Si les résultats semblent trop faibles, relancez la
                        recherche en laissant les zones vides pour comparer
                        plus largement.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-xl border border-border/40 bg-white/80 py-5 shadow-none ring-0">
                <CardHeader>
                  <CardTitle>
                    <h3 className="text-lg font-semibold">
                      Quel rythme voulez-vous sur place ?
                    </h3>
                  </CardTitle>

                  <p className="text-sm leading-6 text-muted-foreground">
                    Ce choix aide CapEnvia à mieux pondérer l’affluence,
                    l’ambiance et les destinations plus ou moins intenses.
                  </p>
                </CardHeader>

                <CardContent>
                  <div className="grid gap-3 md:grid-cols-3">
                    {RHYTHM_PREFERENCES.map((option) => {
                      const Icon = option.icon;
                      const active = rhythmPreference === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setRhythmPreference(option.id)}
                          className={cn(
                            "rounded-xl border border-border/60 bg-white p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:border-primary",
                            active &&
                              "border-primary bg-secondary/60 ring-1 ring-primary"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                              <Icon className="h-5 w-5" />
                            </div>

                            {active && (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Check className="h-4 w-4" />
                              </span>
                            )}
                          </div>

                          <p className="mt-4 font-medium">{option.label}</p>

                          <p className="mt-1 text-sm leading-6 text-muted-foreground">
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-xl border border-border/40 bg-white/80 py-5 shadow-none ring-0">
                <CardHeader>
                  <CardTitle>
                    <h3 className="text-lg font-semibold">
                      À quel point la langue locale compte pour vous ?
                    </h3>
                  </CardTitle>

                  <p className="text-sm leading-6 text-muted-foreground">
                    CapEnvia favorisera les destinations où le français,
                    l’anglais ou une langue familière peut faciliter le séjour.
                  </p>
                </CardHeader>

                <CardContent>
                  <div className="grid gap-3 md:grid-cols-3">
                    {LANGUAGE_COMFORT_LEVELS.map((option) => {
                      const Icon = option.icon;
                      const active = languageComfort === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setLanguageComfort(option.id)}
                          className={cn(
                            "rounded-xl border border-border/60 bg-white p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:border-primary",
                            active &&
                              "border-primary bg-secondary/60 ring-1 ring-primary"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                              <Icon className="h-5 w-5" />
                            </div>

                            {active && (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Check className="h-4 w-4" />
                              </span>
                            )}
                          </div>

                          <p className="mt-4 font-medium">{option.label}</p>

                          <p className="mt-1 text-sm leading-6 text-muted-foreground">
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </details>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          {createdIntent && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5"
            >
              <p className="font-semibold text-emerald-900">
                Vos critères sont prêts ✨
              </p>

              <p className="mt-2 text-sm text-emerald-800">
                CapEnvia compare maintenant les destinations et prépare vos
                explications.
              </p>
            </div>
          )}

          <div
            id="lancer-recherche"
            className="rounded-2xl border border-border/60 bg-white/95 p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div
                className="min-w-0"
                aria-live="polite"
                aria-atomic="true"
              >
                <p className="font-medium">
                  {isSubmitting
                    ? "Nous comparons les destinations…"
                    : canSubmit
                      ? "Votre prochaine destination se rapproche."
                      : "Encore quelques choix et on vous guide."}
                </p>

                {canSubmit ? (
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {summaryItems.slice(0, 2).join(" · ")} ·{" "}
                    {selectedTagIds.length} envie
                    {selectedTagIds.length > 1 ? "s" : ""} sélectionnée
                    {selectedTagIds.length > 1 ? "s" : ""}
                  </p>
                ) : (
                  missingSubmitHint && (
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {missingSubmitHint}
                    </p>
                  )
                )}
              </div>

              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="min-h-11 w-full shrink-0 gap-2 whitespace-normal px-5 py-3 text-center md:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {MATCHING_LOADING_MESSAGES[loadingMessageIndex]}
                  </>
                ) : (
                  <>
                    {initialTripIntent
                      ? "Relancer ma sélection"
                      : "Voir mes destinations"}
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

type ComboboxOption = {
  value: string;
  label: string;
};

type TripIntentComboboxProps = {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel: string;
};

function TripIntentCombobox({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyLabel,
}: Readonly<TripIntentComboboxProps>) {
  const [open, setOpen] = useState(false);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-11 w-full justify-between rounded-xl border bg-white px-4 text-sm font-normal hover:bg-white"
        >
          <span
            className={cn(
              "truncate",
              !selectedOption && "text-muted-foreground"
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>

          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] rounded-xl p-0"
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />

          <CommandList>
            <CommandEmpty>{emptyLabel}</CommandEmpty>

            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />

                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
