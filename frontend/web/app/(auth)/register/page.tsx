"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { register } from "@/lib/api/auth";
import { setAuthToken } from "@/lib/auth/session";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const safeNextUrl = getSafeNextUrl(searchParams.get("next"));

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError(null);

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await register({
        email,
        password,
        displayName: displayName || null,
      });

      setAuthToken(response.token);
      router.push(safeNextUrl ?? "/me");
    } catch {
      const message = "Impossible de créer ce compte.";

      setError(message);
      toast.error(message, { position: "bottom-right" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page auth-register capenvia-light-surface">
      <style>{AUTH_STYLES}</style>

      <section className="auth-form-side" aria-labelledby="auth-form-title">
        <Link href="/" className="auth-back">
          <span aria-hidden="true">←</span>
          Retour à l’accueil
        </Link>

        <div className="auth-form-stage">
          <div className="auth-form-inner">
            <div className="auth-form-header">
              <Image
                src="/brand/eclaireur.svg"
                alt=""
                width={48}
                height={48}
                priority
                className="auth-form-logo"
              />

              <h1 id="auth-form-title">Bienvenue sur CapEnvia.</h1>

              <p>
                Créez votre compte pour sauvegarder vos recherches, vos
                destinations favorites et vos retours de voyage.
              </p>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit}
              aria-busy={isSubmitting}
              aria-describedby={error ? "auth-error" : undefined}
            >
              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="auth-display-name">Nom affiché</label>

                  <span className="auth-optional" id="auth-name-help">
                    Facultatif
                  </span>
                </div>

                <input
                  id="auth-display-name"
                  name="displayName"
                  type="text"
                  autoComplete="nickname"
                  aria-describedby="auth-name-help"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-email">Email</label>

                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="vous@exemple.fr"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">Mot de passe</label>

                <div className="auth-password">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    aria-describedby="auth-password-help"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    aria-controls="auth-password"
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="auth-help" id="auth-password-help">
                  Minimum 8 caractères.
                </p>
              </div>

              <div className="auth-field">
                <label htmlFor="auth-confirm-password">
                  Confirmer le mot de passe
                </label>

                <div className="auth-password">
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    aria-invalid={
                      error === "Les mots de passe ne correspondent pas."
                        ? true
                        : undefined
                    }
                    aria-describedby={
                      error === "Les mots de passe ne correspondent pas."
                        ? "auth-error"
                        : undefined
                    }
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      if (error === "Les mots de passe ne correspondent pas.") {
                        setError(null);
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={
                      showConfirmPassword
                        ? "Masquer la confirmation du mot de passe"
                        : "Afficher la confirmation du mot de passe"
                    }
                    aria-controls="auth-confirm-password"
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-error" id="auth-error" role="alert">
                  <span className="auth-error-mark" aria-hidden="true">
                    !
                  </span>

                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Création..." : "Créer mon compte"}
              </button>
            </form>

            <div className="auth-switch">
              <p>Vous avez déjà un compte ?</p>

              <Link
                href={
                  safeNextUrl
                    ? `/login?next=${encodeURIComponent(safeNextUrl)}`
                    : "/login"
                }
              >
                Se connecter
              </Link>
            </div>
          </div>
        </div>

        <Link href="/trip-intent" className="auth-guest-link">
          Trouver où partir sans compte
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="auth-panel" aria-labelledby="auth-panel-title">
        <Link
          href="/"
          className="auth-panel-brand"
          aria-label="CapEnvia — Accueil"
        >
          <Image
            src="/brand/eclaireur.svg"
            alt=""
            width={44}
            height={44}
            priority
          />

          <div>
            <p className="auth-brand-name">CapEnvia</p>
            <p className="auth-tagline">Vos envies donnent le cap.</p>
          </div>
        </Link>

        <div className="auth-panel-copy">
          <h2 id="auth-panel-title">
            Transformez vos envies de voyage en choix plus clairs.
          </h2>

          <p>
            Retrouvez vos recherches, sauvegardez vos coups de cœur et affinez
            votre profil voyage.
          </p>
        </div>
      </section>
    </main>
  );
}

function getSafeNextUrl(value: string | null): string | null {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001F\u007F]/.test(value)
  ) {
    return null;
  }

  return value;
}

const AUTH_STYLES = `
.auth-page {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 100vh;
  min-height: 100svh;
  background: #fff8f2;
  color: #371847;
  font-family: var(--font-inter, Arial), sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color-scheme: light;
}

.auth-page * {
  box-sizing: border-box;
}

:where(.auth-page) :where(h1, h2, p) {
  margin: 0;
}

.auth-page :is(h1, h2) {
  font-family: var(--font-playfair, Georgia), serif;
  font-weight: 600;
  letter-spacing: -0.025em;
}

.auth-page a {
  color: inherit;
  text-decoration: none;
}

.auth-page :is(input, button) {
  font: inherit;
  color: inherit;
}

.auth-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
  min-height: 100svh;
  padding: 40px;
  background:
    radial-gradient(circle at 25% 20%, #ffffff73, transparent 32%),
    radial-gradient(circle at 80% 70%, #ffffff38, transparent 28%),
    radial-gradient(ellipse at 8% 12%, #ffb76b24, transparent 48%),
    radial-gradient(ellipse at 90% 18%, #7843cf14, transparent 48%),
    radial-gradient(ellipse at 52% 90%, #f06e691a, transparent 54%),
    #fff8f2;
}

.auth-panel-brand {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 12px;
  min-height: 52px;
}

.auth-panel-brand img {
  display: block;
  width: 44px;
  height: 44px;
  object-fit: contain;
  flex-shrink: 0;
}

.auth-brand-name {
  font-family: var(--font-playfair, Georgia), serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.025em;
}

.auth-tagline {
  margin-top: 4px;
  font-size: 14px;
  color: #68576f;
}

.auth-panel-copy {
  margin-top: auto;
  padding-top: 64px;
  max-width: 576px;
}

.auth-panel-copy h2 {
  font-size: 48px;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.auth-panel-copy > p {
  max-width: 448px;
  margin-top: 24px;
  font-size: 16px;
  line-height: 1.75;
  color: #68576f;
}

.auth-form-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
  min-height: 100svh;
  padding: 16px 32px;
}

.auth-back {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 10px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 500;
}

.auth-back:hover,
.auth-switch a:hover,
.auth-guest-link:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}

.auth-form-stage {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-block: 12px;
}

.auth-form-inner {
  width: 100%;
  max-width: 384px;
  min-width: 0;
}

.auth-form-header {
  margin-bottom: 24px;
}

.auth-form-logo {
  display: block;
  width: 48px;
  height: 48px;
  object-fit: contain;
  margin-bottom: 16px;
}

.auth-form-header h1 {
  font-size: 30px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.auth-form-header p {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #68576f;
}

.auth-form {
  display: grid;
  gap: 14px;
}

.auth-field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.auth-label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.auth-field label {
  display: block;
  font-size: 14px;
  font-weight: 500;
}

.auth-optional,
.auth-help {
  font-size: 14px;
  color: #68576f;
}

.auth-field input {
  display: block;
  width: 100%;
  min-width: 0;
  height: 48px;
  border: 1px solid #927e9b;
  border-radius: 12px;
  background: #fff;
  color: #371847;
  padding: 10px 14px;
  outline: none;
  font-size: 16px;
  line-height: 1.5;
}

.auth-field input::placeholder {
  color: #75667c;
  opacity: 1;
}

.auth-field input:focus {
  border-color: #7843cf;
  outline: 3px solid #7843cf24;
  outline-offset: 1px;
}

.auth-password {
  position: relative;
}

.auth-password input {
  padding-right: 52px;
}

.auth-password-toggle {
  position: absolute;
  right: 2px;
  top: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  color: #68576f;
}

.auth-password-toggle:hover {
  background: #f4edf7;
  color: #371847;
}

.auth-password-toggle svg {
  width: 20px;
  height: 20px;
}

.auth-error {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: #fff2f1;
  color: #a03333;
  border: 1px solid #ce9b9b;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.auth-error-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  margin-top: 2px;
}

.auth-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 48px;
  border: 1px solid #371847;
  border-radius: 12px;
  padding: 12px 16px;
  background: #371847 !important;
  color: #fff !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  line-height: 1.5;
  cursor: pointer;
  margin-top: 4px;
}

.auth-submit:hover:not(:disabled) {
  background: #512364 !important;
  border-color: #512364;
}

.auth-submit:disabled {
  cursor: wait;
  opacity: 0.75;
}

.auth-switch {
  margin-top: 16px;
  font-size: 14px;
  color: #68576f;
  text-align: center;
}

.auth-switch a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  margin-top: 0;
  font-weight: 500;
  color: #371847;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.auth-guest-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  gap: 10px;
  min-height: 44px;
  font-size: 14px;
  text-align: center;
  color: #68576f !important;
}

.auth-page :is(a, button):focus-visible {
  outline: 3px solid #7843cf;
  outline-offset: 4px;
}

.auth-page :is(a, button) {
  touch-action: manipulation;
}

@media (min-width: 1024px) and (max-width: 1199px) {
  .auth-panel {
    padding: 32px;
  }

  .auth-panel-copy h2 {
    font-size: 42px;
  }

  .auth-form-side {
    padding-inline: 32px;
  }
}

@media (max-width: 1023px) {
  .auth-page {
    grid-template-columns: minmax(0, 1fr);
  }

  .auth-panel {
    display: none;
  }

  .auth-form-side {
    padding: 16px 24px;
    min-height: 100vh;
    min-height: 100svh;
  }

  .auth-form-stage {
    padding-block: 12px;
  }

  .auth-form-header {
    text-align: center;
  }

  .auth-form-logo {
    margin-inline: auto;
  }
}

@media (max-width: 399px) {
  .auth-form-side {
    padding: 16px 20px;
  }

  .auth-form-header h1 {
    font-size: 28px;
  }
}

@media (min-width: 1024px) and (max-height: 800px) {
  .auth-form-side {
    padding: 12px 32px;
  }

  .auth-form-stage {
    padding-block: 8px;
  }

  .auth-form-logo {
    width: 40px;
    height: 40px;
    margin-bottom: 12px;
  }

  .auth-form-header {
    margin-bottom: 16px;
  }

  .auth-form-header h1 {
    font-size: 28px;
  }

  .auth-form-header p {
    line-height: 1.5;
  }

  .auth-form {
    gap: 12px;
  }

  .auth-field input {
    height: 44px;
    padding: 9px 14px;
  }

  .auth-password input {
    padding-right: 52px;
  }

  .auth-password-toggle {
    top: 0;
  }

  .auth-submit {
    min-height: 44px;
    padding: 10px 14px;
    margin-top: 0;
  }

  .auth-switch {
    display: flex;
    align-items: baseline;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0 8px;
    margin-top: 12px;
  }
}

@media (min-width: 1024px) and (max-height: 700px) {
  .auth-form-side {
    padding-block: 8px;
  }

  .auth-form-stage {
    padding-block: 4px;
  }

  .auth-form-logo {
    width: 36px;
    height: 36px;
    margin-bottom: 8px;
  }

  .auth-form-header {
    margin-bottom: 12px;
  }

  .auth-form {
    gap: 8px;
  }

  .auth-switch {
    margin-top: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .auth-page * {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`;
