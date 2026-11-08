"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { requestPasswordReset, resetPassword } from "@/lib/api/auth";

type PasswordRecoveryPageProps = {
  mode: "forgot" | "reset";
};

export default function PasswordRecoveryPage({ mode }: PasswordRecoveryPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [linkMissing, setLinkMissing] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError(null);
    if (mode === "reset" && password !== confirmPassword) {
      // setError("Les mots de passe ne correspondent pas.");
      toast.error("Les mots de passe ne correspondent pas.", { position: "top-right" });
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "forgot") {
        await requestPasswordReset(email);
        setRequestSent(true);
      } else {
        const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
        if (!token) {
          setLinkMissing(true);
          return;
        }
        await resetPassword(token, password);
        setPasswordChanged(true);
      }
    } catch (submitError) {
      toast.error(
        submitError instanceof Error
          ? submitError.message
          : "Une erreur est survenue. Veuillez réessayer.",
        { position: "top-right" }
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const isForgotMode = mode === "forgot";
  const showInvalidLink = !isForgotMode && linkMissing;

  return (
    <main className="auth-page auth-recovery capenvia-light-surface">
      <style>{RECOVERY_STYLES}</style>

      <section className="auth-panel" aria-labelledby="auth-panel-title">
        <Link href="/" className="auth-panel-brand" aria-label="CapEnvia — Accueil">
          <Image src="/brand/eclaireur.svg" alt="" width={44} height={44} priority />

          <div>
            <p className="auth-brand-name">CapEnvia</p>
            <p className="auth-tagline">Vos envies donnent le cap.</p>
          </div>
        </Link>

        <div className="auth-panel-copy">
          <h2 id="auth-panel-title">On retrouve le cap ensemble.</h2>
          <p>
            Quelques instants suffisent pour retrouver l’accès à vos recherches,
            destinations favorites et projets de voyage.
          </p>
        </div>
      </section>

      <section className="auth-form-side" aria-labelledby="recovery-title">
        <Link href="/login" className="auth-back">
          <span aria-hidden="true">←</span> Retour à la connexion
        </Link>

        <div className="auth-form-stage">
          <div className="auth-form-inner recovery-form-inner">
            <div className="auth-form-header">
              <Image
                src="/brand/eclaireur.svg"
                alt=""
                width={64}
                height={64}
                priority
                className="auth-form-logo"
              />

              {isForgotMode ? (
                requestSent ? (
                  <>
                    <span className="recovery-icon" aria-hidden="true">✉</span>
                    <h1 id="recovery-title">Vérifiez votre boîte mail.</h1>
                    <p>
                      Si un compte CapEnvia est associé à cette adresse, un lien de
                      réinitialisation va vous être envoyé. Pensez à vérifier vos
                      courriers indésirables.
                    </p>
                    <Link className="auth-submit recovery-success-button" href="/login">
                      Retour à la connexion
                    </Link>
                  </>
                ) : (
                  <>
                    <h1 id="recovery-title">Mot de passe oublié ?</h1>
                    <p>
                      Indiquez l’adresse e-mail de votre compte. Nous vous enverrons
                      un lien pour en choisir un nouveau.
                    </p>
                  </>
                )
              ) : passwordChanged ? (
                <>
                  <span className="recovery-icon" aria-hidden="true">✓</span>
                  <h1 id="recovery-title">Votre mot de passe est modifié.</h1>
                  <p>
                    Vous pouvez maintenant vous connecter avec votre nouveau mot de
                    passe.
                  </p>
                  <Link className="auth-submit recovery-success-button" href="/login">
                    Se connecter
                  </Link>
                </>
              ) : showInvalidLink ? (
                <>
                  <h1 id="recovery-title">Ce lien ne semble pas complet.</h1>
                  <p>
                    Demandez un nouveau lien de réinitialisation pour continuer.
                  </p>
                  <Link className="auth-submit recovery-success-button" href="/forgot-password">
                    Demander un nouveau lien
                  </Link>
                </>
              ) : (
                <>
                  <h1 id="recovery-title">Choisissez un nouveau mot de passe.</h1>
                  <p>
                    Utilisez au moins 8 caractères. Votre lien ne pourra servir qu’une
                    fois.
                  </p>
                </>
              )}
            </div>

            {isForgotMode ? (
              requestSent ? null : (
                <form className="auth-form recovery-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
                  <div className="auth-field">
                    <label htmlFor="recovery-email">Adresse e-mail</label>
                    <input
                      id="recovery-email"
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

                  {error && (
                    <div className="auth-error" id="recovery-error" role="alert">
                      <span className="auth-error-mark" aria-hidden="true">!</span>
                      <p>{error}</p>
                    </div>
                  )}

                  <button className="auth-submit" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Envoi en cours…" : "Recevoir un lien"}
                  </button>
                </form>
              )
            ) : passwordChanged || showInvalidLink ? null : (
              <form className="auth-form recovery-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
                <div className="auth-field">
                  <label htmlFor="recovery-password">Nouveau mot de passe</label>
                  <input
                    id="recovery-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="recovery-confirm-password">Confirmer le mot de passe</label>
                  <input
                    id="recovery-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                </div>

                {error && (
                  <div className="auth-error" id="recovery-error" role="alert">
                    <span className="auth-error-mark" aria-hidden="true">!</span>
                    <p>{error}</p>
                  </div>
                )}

                <button className="auth-submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Modification en cours…" : "Enregistrer le mot de passe"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

const RECOVERY_STYLES = `
.auth-page {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 100vh;
  min-height: 100svh;
  background: #FFF8F2;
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
  letter-spacing: -.025em;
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
    radial-gradient(circle at 25% 20%, #FFFFFF73, transparent 32%),
    radial-gradient(circle at 80% 70%, #FFFFFF38, transparent 28%),
    radial-gradient(ellipse at 8% 12%, #FFB76B24, transparent 48%),
    radial-gradient(ellipse at 90% 18%, #7843CF14, transparent 48%),
    radial-gradient(ellipse at 52% 90%, #F06E691A, transparent 54%),
    #FFF8F2;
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
  letter-spacing: -.025em;
}

.auth-tagline {
  margin-top: 4px;
  font-size: 14px;
  color: #68576F;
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
  color: #68576F;
}

.auth-form-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
  min-height: 100svh;
  padding: 24px 40px;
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
  padding-block: 24px;
}

.auth-form-inner {
  width: 100%;
  max-width: 384px;
  min-width: 0;
}

.auth-form-header {
  margin-bottom: 32px;
}

.auth-form-logo {
  display: block;
  width: 64px;
  height: 64px;
  object-fit: contain;
  margin-bottom: 24px;
}

.auth-form-header h1 {
  font-size: 30px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.auth-form-header p {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.7;
  color: #68576F;
}

.auth-form {
  display: grid;
  gap: 20px;
}

.auth-field {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.auth-field label {
  display: block;
  font-size: 14px;
  font-weight: 500;
}

.auth-field input {
  display: block;
  width: 100%;
  min-width: 0;
  height: 52px;
  border: 1px solid #927E9B;
  border-radius: 12px;
  background: #FFF;
  color: #371847;
  padding: 12px 16px;
  outline: none;
  font-size: 16px;
  line-height: 1.5;
}

.auth-field input::placeholder {
  color: #75667C;
  opacity: 1;
}

.auth-field input:focus {
  border-color: #7843CF;
  outline: 3px solid #7843CF24;
  outline-offset: 1px;
}

.recovery-form {
  gap: 18px;
}

.recovery-icon {
  display: grid;
  width: 52px;
  height: 52px;
  margin-bottom: 22px;
  place-items: center;
  border-radius: 50%;
  background: #F3EAFD;
  color: #7843CF;
  font-size: 25px;
}

.auth-error {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: #FFF2F1;
  color: #A03333;
  border: 1px solid #CE9B9B;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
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
  color: #FFF !important;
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
  opacity: .75;
}

.recovery-success-button {
  margin-top: 22px;
  text-align: center;
}

.auth-page :is(a, button):focus-visible {
  outline: 3px solid #7843CF;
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
    padding: 24px;
    min-height: 100vh;
    min-height: 100svh;
  }

  .auth-form-stage {
    padding-block: 24px;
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
    padding: 20px;
  }

  .auth-form-header h1 {
    font-size: 28px;
  }

  .auth-form-header {
    margin-bottom: 28px;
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
