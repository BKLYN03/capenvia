"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getMyProfile, updateMyProfile, type UserProfile } from "@/lib/api/me";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import { PageLoader } from "@/components/public/page-loader";

type Choice = { value: string; label: string; description: string };
type ProfileForm = {
  primaryPersona: string;
  budgetLevel: string;
  baseDailyBudget: string;
  budgetFlexibilityPercent: string;
  crowdTolerance: string;
  safetySensitivity: string;
  accessibilityNeeds: string;
  preferredContinents: string[];
  excludedContinents: string[];
};

const LOGIN_HREF = "/login?next=/me/profile";
const PERSONAS: Choice[] = [
  {
    value: "solo",
    label: "Voyage solo",
    description: "La liberté de suivre votre rythme.",
  },
  {
    value: "couple",
    label: "En couple",
    description: "Des découvertes à partager à deux.",
  },
  {
    value: "family",
    label: "En famille",
    description: "Un rythme adapté à toute la famille.",
  },
  {
    value: "friends",
    label: "Entre amis",
    description: "Des envies à réunir pour partir ensemble.",
  },
];
const BUDGETS: Choice[] = [
  {
    value: "low",
    label: "Budget doux",
    description: "Garder un œil sur les dépenses.",
  },
  {
    value: "medium",
    label: "Budget modéré",
    description: "Équilibrer le confort et le prix.",
  },
  {
    value: "high",
    label: "Budget confort",
    description: "Prévoir un peu plus de marge.",
  },
  {
    value: "premium",
    label: "Budget premium",
    description: "Privilégier le confort et les expériences.",
  },
];
const CROWD_LEVELS: Choice[] = [
  {
    value: "low",
    label: "Faible",
    description: "Je préfère éviter les lieux très fréquentés.",
  },
  {
    value: "medium",
    label: "Modérée",
    description: "Un peu d’animation me convient, sans excès.",
  },
  {
    value: "high",
    label: "Élevée",
    description: "Les lieux très fréquentés ne me dérangent pas.",
  },
];
const SAFETY_LEVELS: Choice[] = [
  {
    value: "low",
    label: "Faible",
    description: "La sécurité reste un critère secondaire dans mon choix.",
  },
  {
    value: "medium",
    label: "Modérée",
    description: "J’y fais attention, parmi mes autres critères.",
  },
  {
    value: "high",
    label: "Élevée",
    description: "Le niveau de sécurité compte beaucoup dans mon choix.",
  },
];
const CONTINENTS = [
  { value: "Europe", label: "Europe" },
  { value: "Asia", label: "Asie" },
  { value: "Africa", label: "Afrique" },
  { value: "North America", label: "Amérique du Nord" },
  { value: "South America", label: "Amérique du Sud" },
  { value: "Oceania", label: "Océanie" },
];

function toForm(profile: UserProfile | null): ProfileForm {
  return {
    primaryPersona: profile?.primaryPersona ?? "solo",
    budgetLevel: profile?.budgetLevel ?? "",
    baseDailyBudget:
      profile?.baseDailyBudget != null ? String(profile.baseDailyBudget) : "",
    budgetFlexibilityPercent:
      profile?.budgetFlexibilityPercent != null
        ? String(profile.budgetFlexibilityPercent)
        : "",
    crowdTolerance: profile?.crowdTolerance ?? "",
    safetySensitivity: profile?.safetySensitivity ?? "",
    accessibilityNeeds: profile?.accessibilityNeeds ?? "",
    preferredContinents: profile?.preferredContinents ?? [],
    excludedContinents: profile?.excludedContinents ?? [],
  };
}

function choiceLabel(
  options: Choice[],
  value: string,
  fallback = "À préciser",
) {
  return options.find((option) => option.value === value)?.label ?? fallback;
}

function continentNames(values: string[]) {
  return values
    .map(
      (value) =>
        CONTINENTS.find((item) => item.value === value)?.label ?? value,
    )
    .join(", ");
}

function optionalNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}

export default function MeProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState<ProfileForm>(() => toForm(null));
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const saveLock = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const isDirty = JSON.stringify(form) !== savedSnapshot;

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const token = getAuthToken();
      if (!token) {
        router.push(LOGIN_HREF);
        return;
      }
      setIsLoading(true);
      setLoadError(false);
      try {
        const profile = await getMyProfile(token);
        if (!active) return;
        const loaded = toForm(profile);
        setForm(loaded);
        setSavedSnapshot(JSON.stringify(loaded));
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void loadProfile();
    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  useEffect(() => {
    if (saveError) errorRef.current?.focus();
  }, [saveError]);

  function setValue(
    key: Exclude<
      keyof ProfileForm,
      "preferredContinents" | "excludedContinents"
    >,
    value: string,
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaveError(null);
  }

  function toggleContinent(
    key: "preferredContinents" | "excludedContinents",
    value: string,
  ) {
    const other =
      key === "preferredContinents"
        ? "excludedContinents"
        : "preferredContinents";
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
      [other]: current[other].filter((item) => item !== value),
    }));
    setSaveError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveLock.current || !isDirty || isLoading || loadError) return;
    const token = getAuthToken();
    if (!token) {
      router.push(LOGIN_HREF);
      return;
    }
    const dailyBudget = optionalNumber(form.baseDailyBudget);
    const flexibility = optionalNumber(form.budgetFlexibilityPercent);
    if (
      dailyBudget !== null &&
      (!Number.isFinite(dailyBudget) || dailyBudget < 0)
    ) {
      setSaveError("Le budget par jour doit être un nombre positif ou nul.");
      return;
    }
    if (
      flexibility !== null &&
      (!Number.isFinite(flexibility) || flexibility < 0 || flexibility > 100)
    ) {
      setSaveError(
        "La flexibilité du budget doit être comprise entre 0 et 100 %.",
      );
      return;
    }
    saveLock.current = true;
    setIsSaving(true);
    setSaveError(null);
    try {
      await updateMyProfile(token, {
        primaryPersona: form.primaryPersona,
        budgetLevel: form.budgetLevel || null,
        baseDailyBudget: dailyBudget,
        budgetFlexibilityPercent: flexibility,
        crowdTolerance: form.crowdTolerance || null,
        safetySensitivity: form.safetySensitivity || null,
        accessibilityNeeds: form.accessibilityNeeds.trim() || null,
        preferredContinents: form.preferredContinents,
        excludedContinents: form.excludedContinents,
      });
      setSavedSnapshot(JSON.stringify(form));
      router.push("/me");
    } catch {
      setSaveError(
        "L’enregistrement a échoué. Vos modifications sont conservées ici : réessayez.",
      );
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  }

  if (isLoading)
    return <PageLoader label="Chargement de votre profil voyage..." />;

  return (
    <main className="profile-page">
      <style>{PROFILE_STYLES}</style>
      <div className="profile-container">
        <Link href="/me" className="profile-back">
          <span aria-hidden="true">←</span> Retour à mon espace
        </Link>

        {loadError ? (
          <section
            className="profile-load-error"
            aria-labelledby="profile-error-title"
          >
            <p className="profile-eyebrow">Profil voyage</p>
            <h1 id="profile-error-title">
              Votre profil n’a pas pu être chargé.
            </h1>
            <p>
              Réessayez dans un instant. Aucun changement n’a été apporté à vos
              préférences.
            </p>
            <div className="profile-actions">
              <button
                type="button"
                className="profile-button profile-primary"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Réessayer
              </button>
              <button
                type="button"
                className="profile-button"
                onClick={() => {
                  clearAuthToken();
                  router.push(LOGIN_HREF);
                }}
              >
                Me reconnecter
              </button>
            </div>
          </section>
        ) : (
          <>
            <header className="profile-header">
              <p className="profile-eyebrow">Vos préférences</p>
              <h1>Votre profil voyage.</h1>
              <p className="profile-intro">
                Quelques repères sur votre façon de voyager, pour préparer la
                suite à votre rythme.
              </p>
              <p className="profile-muted">
                Gardez ce qui vous ressemble. Vous pourrez ajuster ces
                préférences avant une recherche précise.
              </p>
            </header>

            <nav className="profile-nav" aria-label="Sections du profil">
              <a href="#profile-style">Style de voyage</a>
              <a href="#profile-budget">Budget</a>
              <a href="#profile-comfort">Confort</a>
              <a href="#profile-regions">Régions</a>
              <a href="#profile-needs">Besoins spécifiques</a>
            </nav>

            <form
              onSubmit={handleSubmit}
              aria-label="Profil voyage"
              aria-busy={isSaving}
            >
              <div className="profile-layout">
                <fieldset className="profile-fields" disabled={isSaving}>
                  <legend className="profile-sr-only">
                    Vos préférences de voyage
                  </legend>

                  <section
                    id="profile-style"
                    className="profile-section"
                    aria-labelledby="profile-style-title"
                  >
                    <SectionHeader
                      number="01"
                      eyebrow="Style de voyage"
                      id="profile-style-title"
                      title="Comment voyagez-vous le plus souvent ?"
                      description="Choisissez le style qui vous correspond le mieux au quotidien."
                    />
                    <RadioCards
                      name="primaryPersona"
                      label="Style de voyage"
                      options={PERSONAS}
                      value={form.primaryPersona}
                      onChange={(value) => setValue("primaryPersona", value)}
                    />
                  </section>

                  <section
                    id="profile-budget"
                    className="profile-section"
                    aria-labelledby="profile-budget-title"
                  >
                    <SectionHeader
                      number="02"
                      eyebrow="Budget"
                      id="profile-budget-title"
                      title="Un budget qui vous ressemble."
                      description="Un style général suffit. Le montant par jour et sa flexibilité sont optionnels."
                    />
                    <RadioCards
                      name="budgetLevel"
                      label="Style de budget"
                      options={BUDGETS}
                      value={form.budgetLevel}
                      onChange={(value) => setValue("budgetLevel", value)}
                      allowEmpty
                    />
                    <div className="profile-input-grid">
                      <div className="profile-field">
                        <label htmlFor="profile-daily-budget">
                          Budget de référence / jour
                        </label>
                        <div className="profile-input-unit">
                          <input
                            id="profile-daily-budget"
                            name="baseDailyBudget"
                            type="number"
                            min="0"
                            step="any"
                            inputMode="decimal"
                            value={form.baseDailyBudget}
                            onChange={(event) =>
                              setValue("baseDailyBudget", event.target.value)
                            }
                            placeholder="Ex. : 90"
                            aria-describedby="profile-daily-help"
                          />
                          <span aria-hidden="true">€</span>
                        </div>
                        <p id="profile-daily-help" className="profile-help">
                          Montant en euros, à ajuster selon le voyage.
                        </p>
                      </div>
                      <div className="profile-field">
                        <label htmlFor="profile-flexibility">
                          Flexibilité du budget
                        </label>
                        <div className="profile-input-unit">
                          <input
                            id="profile-flexibility"
                            name="budgetFlexibilityPercent"
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            inputMode="decimal"
                            value={form.budgetFlexibilityPercent}
                            onChange={(event) =>
                              setValue(
                                "budgetFlexibilityPercent",
                                event.target.value,
                              )
                            }
                            placeholder="Ex. : 20"
                            aria-describedby="profile-flexibility-help"
                          />
                          <span aria-hidden="true">%</span>
                        </div>
                        <p
                          id="profile-flexibility-help"
                          className="profile-help"
                        >
                          Marge acceptable autour de ce budget, de 0 à 100 %.
                        </p>
                      </div>
                    </div>
                  </section>

                  <section
                    id="profile-comfort"
                    className="profile-section"
                    aria-labelledby="profile-comfort-title"
                  >
                    <SectionHeader
                      number="03"
                      eyebrow="Confort de voyage"
                      id="profile-comfort-title"
                      title="Les critères qui comptent pour vous."
                      description="Ces deux réglages sont indépendants. Laissez-les à préciser si vous hésitez."
                    />
                    <div className="profile-level-grid">
                      <RadioRows
                        name="crowdTolerance"
                        title="Tolérance à l’affluence"
                        description="À quel point la présence de foule vous convient-elle ?"
                        options={CROWD_LEVELS}
                        value={form.crowdTolerance}
                        onChange={(value) => setValue("crowdTolerance", value)}
                      />
                      <RadioRows
                        name="safetySensitivity"
                        title="Sensibilité à la sécurité"
                        description="Quelle place ce critère prend-il dans votre choix ?"
                        options={SAFETY_LEVELS}
                        value={form.safetySensitivity}
                        onChange={(value) =>
                          setValue("safetySensitivity", value)
                        }
                      />
                    </div>
                  </section>

                  <section
                    id="profile-regions"
                    className="profile-section"
                    aria-labelledby="profile-regions-title"
                  >
                    <SectionHeader
                      number="04"
                      eyebrow="Régions"
                      id="profile-regions-title"
                      title="Des régions en tête ?"
                      description="Privilégiez certains continents ou écartez-en pour le moment. Vous pouvez aussi ne rien sélectionner."
                    />
                    <div className="profile-region-grid">
                      <ContinentPicker
                        name="preferredContinents"
                        title="Régions préférées"
                        description="Celles que vous aimeriez explorer."
                        selected={form.preferredContinents}
                        onToggle={(value) =>
                          toggleContinent("preferredContinents", value)
                        }
                      />
                      <ContinentPicker
                        name="excludedContinents"
                        title="Régions à éviter"
                        description="Celles que vous souhaitez écarter."
                        selected={form.excludedContinents}
                        onToggle={(value) =>
                          toggleContinent("excludedContinents", value)
                        }
                      />
                    </div>
                    <p className="profile-help profile-region-note">
                      Un continent ne peut pas être préféré et à éviter à la
                      fois : votre dernier choix est conservé.
                    </p>
                  </section>

                  <section
                    id="profile-needs"
                    className="profile-section"
                    aria-labelledby="profile-needs-title"
                  >
                    <SectionHeader
                      number="05"
                      eyebrow="Besoins spécifiques"
                      id="profile-needs-title"
                      title="Ce qu’il est utile de savoir."
                      description="Une contrainte de mobilité, des transports faciles ou un besoin de calme : indiquez ce qui compte pour vos déplacements."
                    />
                    <div className="profile-field">
                      <label htmlFor="profile-accessibility">
                        Vos besoins ou contraintes{" "}
                        <span className="profile-optional">— optionnel</span>
                      </label>
                      <textarea
                        id="profile-accessibility"
                        name="accessibilityNeeds"
                        value={form.accessibilityNeeds}
                        onChange={(event) =>
                          setValue("accessibilityNeeds", event.target.value)
                        }
                        placeholder="Ex. : éviter les marches, privilégier les transports simples…"
                        rows={4}
                        aria-describedby="profile-accessibility-help"
                      />
                      <p
                        id="profile-accessibility-help"
                        className="profile-help"
                      >
                        Restez sur vos besoins pratiques ; aucun détail médical
                        n’est nécessaire.
                      </p>
                    </div>
                  </section>
                </fieldset>

                <aside
                  className="profile-summary"
                  aria-labelledby="profile-summary-title"
                >
                  <p className="profile-eyebrow">Vos repères</p>
                  <h2 id="profile-summary-title">
                    Votre voyage, à votre façon.
                  </h2>
                  <p className="profile-help">
                    Aperçu de vos choix dans ce formulaire.
                  </p>
                  <dl>
                    <SummaryRow
                      label="Style de voyage"
                      value={choiceLabel(PERSONAS, form.primaryPersona)}
                    />
                    <SummaryRow
                      label="Style de budget"
                      value={choiceLabel(BUDGETS, form.budgetLevel)}
                    />
                    <SummaryRow
                      label="Budget / jour"
                      value={
                        form.baseDailyBudget !== ""
                          ? `${Number(form.baseDailyBudget).toLocaleString("fr-FR")} €`
                          : "À préciser"
                      }
                    />
                    <SummaryRow
                      label="Tolérance à l’affluence"
                      value={choiceLabel(CROWD_LEVELS, form.crowdTolerance)}
                    />
                    <SummaryRow
                      label="Sensibilité à la sécurité"
                      value={choiceLabel(SAFETY_LEVELS, form.safetySensitivity)}
                    />
                    <SummaryRow
                      label="Régions préférées"
                      value={
                        continentNames(form.preferredContinents) ||
                        "Sans préférence"
                      }
                    />
                    <SummaryRow
                      label="Régions à éviter"
                      value={
                        continentNames(form.excludedContinents) ||
                        "Aucune sélection"
                      }
                    />
                  </dl>
                  <p className="profile-summary-note">
                    Ce profil pose des repères, pas des limites définitives.
                    Chaque voyage peut être différent.
                  </p>
                </aside>
              </div>

              <div className="profile-savebar">
                {saveError && (
                  <p
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="profile-save-error"
                  >
                    {saveError}
                  </p>
                )}
                <div className="profile-savebar-inner">
                  <div
                    className="profile-save-status"
                    role="status"
                    aria-live="polite"
                  >
                    <p>
                      {isSaving
                        ? "Enregistrement en cours…"
                        : isDirty
                          ? "Modifications non enregistrées"
                          : "Aucune modification à enregistrer"}
                    </p>
                    <span className="profile-help">
                      {isSaving
                        ? "Merci de patienter un instant."
                        : "Enregistrez pour retrouver ces repères dans votre espace."}
                    </span>
                  </div>
                  <div className="profile-actions">
                    <button
                      type="button"
                      className="profile-button"
                      onClick={() => router.push("/me")}
                      disabled={isSaving}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="profile-button profile-primary"
                      disabled={isSaving || !isDirty}
                    >
                      {isSaving ? "Enregistrement…" : "Enregistrer mon profil"}
                      {!isSaving && <span aria-hidden="true">→</span>}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

function SectionHeader({
  number,
  eyebrow,
  id,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  id: string;
  title: string;
  description: string;
}) {
  return (
    <header className="profile-section-header">
      <p className="profile-eyebrow">
        <span className="profile-section-number" aria-hidden="true">
          {number}
        </span>
        {eyebrow}
      </p>
      <h2 id={id}>{title}</h2>
      <p className="profile-muted">{description}</p>
    </header>
  );
}

function RadioCards({
  name,
  label,
  options,
  value,
  onChange,
  allowEmpty = false,
}: {
  name: string;
  label: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  allowEmpty?: boolean;
}) {
  return (
    <fieldset className="profile-choice-group">
      <legend className="profile-sr-only">{label}</legend>
      <div className="profile-choice-grid">
        {options.map((option) => (
          <label
            key={option.value}
            className={`profile-choice${value === option.value ? " is-selected" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="profile-choice-title">{option.label}</span>
            <span className="profile-choice-description">
              {option.description}
            </span>
          </label>
        ))}
      </div>
      {allowEmpty && (
        <label className="profile-unspecified">
          <input
            type="radio"
            name={name}
            value=""
            checked={value === ""}
            onChange={() => onChange("")}
          />
          Je préfère préciser mon budget plus tard
        </label>
      )}
    </fieldset>
  );
}

function RadioRows({
  name,
  title,
  description,
  options,
  value,
  onChange,
}: {
  name: string;
  title: string;
  description: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="profile-level-group">
      <legend>{title}</legend>
      <p className="profile-help profile-level-help">{description}</p>
      <div className="profile-level-options">
        {[{ value: "", label: "À préciser", description: "" }, ...options].map(
          (option) => (
            <label
              key={option.value}
              className={`profile-level-choice${value === option.value ? " is-selected" : ""}`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
              />
              <span>
                <span className="profile-choice-title">{option.label}</span>
                {option.description && (
                  <span className="profile-choice-description">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          ),
        )}
      </div>
    </fieldset>
  );
}

function ContinentPicker({
  name,
  title,
  description,
  selected,
  onToggle,
}: {
  name: string;
  title: string;
  description: string;
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <fieldset className="profile-continent-group">
      <legend>{title}</legend>
      <p className="profile-help">{description}</p>
      <div className="profile-continent-options">
        {CONTINENTS.map((continent) => (
          <label
            key={continent.value}
            className={`profile-continent${selected.includes(continent.value) ? " is-selected" : ""}`}
          >
            <input
              type="checkbox"
              name={name}
              value={continent.value}
              checked={selected.includes(continent.value)}
              onChange={() => onToggle(continent.value)}
            />
            {continent.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

const PROFILE_STYLES = `
.profile-page{min-height:100vh;color:#371847;font-family:var(--font-inter,Arial),sans-serif;font-size:16px;line-height:1.6}
.profile-page *{box-sizing:border-box}
:where(.profile-page) :where(h1,h2,p,dl,dd){margin:0}
.profile-page :is(h1,h2){font-family:var(--font-playfair,Georgia),serif;font-weight:600;line-height:1.2}
.profile-page a{color:inherit;text-decoration:none}
.profile-page :is(button,input,textarea){font:inherit;color:inherit}
.profile-container{max-width:1280px;margin:auto;padding:32px 32px 48px}
.profile-back{display:inline-flex;align-items:center;gap:12px;min-height:44px;font-size:14px;font-weight:500;margin-bottom:24px}
.profile-back:hover{text-decoration:underline;text-underline-offset:4px}
.profile-header{display:grid;gap:16px;max-width:880px;margin-bottom:24px}
.profile-header h1{font-size:clamp(40px,4.5vw,56px);letter-spacing:-.025em}
.profile-eyebrow{font-size:14px;font-weight:600;color:#68576F}
.profile-intro{font-size:18px;max-width:740px}
.profile-muted{color:#68576F}
.profile-help{font-size:14px;line-height:1.6;color:#68576F}
.profile-nav{display:flex;gap:8px 24px;flex-wrap:wrap;border-top:1px solid #D8CBDD;border-bottom:1px solid #D8CBDD;padding:8px 0;margin-bottom:32px}
.profile-nav a{display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:500;color:#68576F}
.profile-nav a:hover{color:#371847;text-decoration:underline;text-underline-offset:5px}
.profile-layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:24px;align-items:start}
.profile-fields{display:grid;gap:24px;border:0;padding:0;margin:0;min-width:0}
.profile-section{min-width:0;border:1px solid #D8CBDD;border-radius:12px;background:#fff;padding:28px;scroll-margin-top:112px}
.profile-section-header{display:grid;gap:12px;margin-bottom:24px;max-width:740px}
.profile-section-header>.profile-eyebrow{display:flex;align-items:center;gap:12px}
.profile-section-number{font-size:12px;color:#68576F;border-right:1px solid #D8CBDD;padding-right:12px;letter-spacing:.04em}
.profile-section h2{font-size:28px;letter-spacing:-.015em;max-width:680px}
.profile-section-header>.profile-muted{font-size:14px;line-height:1.6}
.profile-choice-group,.profile-level-group,.profile-continent-group{border:0;padding:0;margin:0;min-width:0}
.profile-choice-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.profile-choice{display:grid;align-content:start;gap:10px;position:relative;min-width:0;padding:16px 12px;border:1px solid #927E9B;border-radius:8px;cursor:pointer;background:#fff}
.profile-choice-title{display:block;font-size:14px;font-weight:600;line-height:1.5}
.profile-choice-description{display:block;font-size:14px;line-height:1.5;color:#68576F}
.profile-page input:is([type=radio],[type=checkbox]){width:18px;height:18px;min-width:18px;margin:0;accent-color:#371847;cursor:pointer}
.profile-choice input{margin-bottom:2px!important}
.profile-page label.is-selected{border-color:#7843CF;background:#F5EFFB}
.profile-page label:has(input:focus-visible){outline:3px solid #7843CF;outline-offset:3px}
.profile-page label:has(input:disabled){cursor:wait;opacity:.7}
.profile-page label:has(input:disabled) input{cursor:wait}
.profile-choice:hover,.profile-level-choice:hover,.profile-continent:hover{border-color:#7843CF}
.profile-unspecified{display:flex;align-items:center;gap:10px;min-height:44px;margin-top:12px;font-size:14px;color:#68576F;cursor:pointer}
.profile-input-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:24px;padding-top:24px;border-top:1px solid #E7DFEB}
.profile-field{display:grid;gap:8px;min-width:0}
.profile-field>label{font-size:14px;font-weight:600}
.profile-input-unit{display:flex;align-items:center;border:1px solid #927E9B;border-radius:8px;background:#fff;min-height:48px;overflow:hidden}
.profile-input-unit:focus-within{outline:3px solid #7843CF;outline-offset:2px}
.profile-input-unit input{width:100%;min-width:0;padding:12px;border:0;background:transparent;outline:none}
.profile-input-unit>span{padding-right:16px;font-size:14px;color:#68576F;flex-shrink:0}
.profile-page input::placeholder,.profile-page textarea::placeholder{color:#76677D;opacity:1}
.profile-field textarea{display:block;resize:vertical;min-height:120px;width:100%;padding:12px 16px;border:1px solid #927E9B;border-radius:8px;background:#fff;font-size:16px;line-height:1.6}
.profile-optional{font-weight:400;color:#68576F}
.profile-level-grid,.profile-region-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.profile-level-group legend,.profile-continent-group legend{padding:0;font-size:16px;font-weight:600;line-height:1.5;margin-bottom:8px}
.profile-level-help{min-height:44px;margin-bottom:16px}
.profile-level-options{display:grid;gap:8px}
.profile-level-choice{display:flex;align-items:flex-start;gap:12px;padding:12px;border:1px solid #927E9B;border-radius:8px;min-height:48px;cursor:pointer}
.profile-level-choice input{margin-top:2px!important}
.profile-level-choice .profile-choice-description{margin-top:4px}
.profile-continent-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:16px}
.profile-continent{display:flex;align-items:center;gap:8px;border:1px solid #927E9B;border-radius:8px;min-height:48px;padding:8px 10px;font-size:14px;line-height:1.4;cursor:pointer;overflow-wrap:anywhere}
.profile-region-note{border-top:1px solid #E7DFEB;margin-top:20px;padding-top:16px}
.profile-summary{position:sticky;top:104px;border:1px solid #D8CBDD;border-radius:12px;padding:24px;background:#F8F2FA;min-width:0}
.profile-summary h2{font-size:26px;margin:12px 0}
.profile-summary dl{margin-top:20px}
.profile-summary dl>div{display:grid;gap:4px;border-bottom:1px solid #E1D6E7;padding:12px 0;font-size:14px}
.profile-summary dl>div:first-child{padding-top:0}
.profile-summary dt{color:#68576F}
.profile-summary dd{font-weight:500;overflow-wrap:anywhere}
.profile-summary-note{margin-top:20px;font-size:14px;line-height:1.6;color:#68576F}
.profile-savebar{border:1px solid #C8B8D0;background:#fff;border-radius:12px;margin-top:24px;padding:16px 20px;box-shadow:0 4px 20px #3718470D}
.profile-savebar-inner{display:flex;align-items:center;justify-content:space-between;gap:24px}
.profile-save-status>p{font-size:14px;font-weight:600;line-height:1.5;margin-bottom:4px}
.profile-actions{display:flex;align-items:center;gap:12px;flex-shrink:0;flex-wrap:wrap}
.profile-button{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:44px;border:1px solid #927E9B;border-radius:8px;background:#fff;padding:12px 16px;font-size:14px!important;font-weight:600!important;line-height:1.4;text-align:center;cursor:pointer}
.profile-button:hover:not(:disabled){background:#F2EAF8}
.profile-page .profile-primary{background:#371847;border-color:#371847;color:#fff}
.profile-page .profile-primary:hover:not(:disabled){background:#512364}
.profile-button:disabled{opacity:.5;cursor:not-allowed}
.profile-save-error{color:#943C39;background:#FCEFEB;border:1px solid #D6A5A1;border-radius:8px;padding:12px 16px;font-size:14px;margin-bottom:16px}
.profile-load-error{display:grid;gap:20px;padding:32px;border:1px dashed #C2AECD;border-radius:12px;background:#FFFFFFBF;max-width:900px}
.profile-load-error h1{font-size:36px}
.profile-load-error>p:not(.profile-eyebrow){max-width:700px;color:#68576F}
.profile-page :is(a,button,input,textarea):focus-visible{outline:3px solid #7843CF;outline-offset:3px}
.profile-page .profile-input-unit input:focus-visible{outline:none}
.profile-page :is(a,button,label){touch-action:manipulation}
.profile-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:1099px){.profile-layout{grid-template-columns:minmax(0,1fr)}.profile-summary{position:static}.profile-summary dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}.profile-summary dl>div:first-child{padding-top:12px}.profile-summary h2{max-width:none}.profile-summary-note{max-width:640px}}
@media(max-width:799px){.profile-choice-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.profile-savebar-inner{align-items:stretch;flex-direction:column;gap:16px}.profile-savebar .profile-actions{justify-content:flex-end}.profile-level-help{min-height:0}}
@media(max-width:599px){.profile-container{padding:24px 20px 32px}.profile-back{margin-bottom:20px}.profile-header h1{font-size:40px}.profile-nav{gap:0 16px;margin-bottom:24px}.profile-section{padding:24px 20px}.profile-section h2{font-size:26px}.profile-input-grid,.profile-level-grid,.profile-region-grid{grid-template-columns:minmax(0,1fr)}.profile-choice-grid{gap:8px}.profile-choice{padding:12px}.profile-continent-options{grid-template-columns:repeat(2,minmax(0,1fr))}.profile-savebar{padding:16px}.profile-savebar .profile-help{display:none}.profile-savebar .profile-actions{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;flex-shrink:1}.profile-savebar .profile-button{padding:12px}.profile-summary{padding:24px 20px}.profile-summary dl{grid-template-columns:minmax(0,1fr)}.profile-load-error{padding:24px}.profile-load-error h1{font-size:30px}.profile-summary h2{font-size:26px}}
@media(prefers-reduced-motion:reduce){.profile-page *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
