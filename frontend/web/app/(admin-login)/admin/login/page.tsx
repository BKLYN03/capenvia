"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { adminLogin } from "@/lib/api/admin-auth";
import { Button } from "@/components/ui/button";

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await adminLogin({
        username,
        password,
      });

      await fetch("/api/admin/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: response.token,
        }),
      });

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Identifiants admin incorrects.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden bg-black p-10 text-white lg:flex lg:flex-col">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
            CapEnvia
          </p>

          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">
            Admin
          </h1>

          <p className="mt-4 max-w-sm text-sm leading-6 text-white/55">
            Accès réservé à la gestion des données, destinations, tags et avis
            voyageurs.
          </p>
        </div>

        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm font-medium">Sécurité</p>

          <p className="mt-2 text-sm leading-6 text-white/55">
            Les comptes admin sont séparés des comptes voyageurs.
          </p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-black text-white">
              <Lock className="h-5 w-5" />
            </div>

            <h2 className="font-display text-4xl font-semibold tracking-tight">
              Connexion admin
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Connectez-vous avec votre identifiant administrateur.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Username</span>

              <input
                type="text"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-lg border bg-white px-4 py-3 text-sm outline-none transition focus:border-foreground/30 focus:ring-4 focus:ring-primary/10"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Mot de passe</span>

              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border bg-white px-4 py-3 text-sm outline-none transition focus:border-foreground/30 focus:ring-4 focus:ring-primary/10"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="h-12 w-full rounded-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
