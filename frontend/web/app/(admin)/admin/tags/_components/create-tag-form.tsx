"use client";

import { FormEvent, useState } from "react";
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

const DEFAULT_CATEGORIES = [
  "activity",
  "ambiance",
  "audience",
  "climate",
  "constraint",
  "rhythm",
];

export function CreateTagForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("activity");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/tags`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          category,
          description: description.trim() || null,
          slug: slug.trim() || null,
        }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("Un tag avec ce nom ou ce slug existe déjà.");
        }

        if (response.status === 400) {
          throw new Error("Le formulaire contient une donnée invalide.");
        }

        throw new Error(`Erreur API ${response.status}`);
      }

      const createdTag = await response.json();

      setSuccessMessage(`Tag "${createdTag.name}" créé avec succès.`);
      setName("");
      setCategory("activity");
      setDescription("");
      setSlug("");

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
        <CardTitle>Nouveau tag</CardTitle>
        <CardDescription>
          Ajoute un critère de qualification pour enrichir les destinations.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tag-name">Nom</Label>
              <Input
                id="tag-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex: Architecture"
                required
                maxLength={100}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag-category">Catégorie</Label>
              <select
                id="tag-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {DEFAULT_CATEGORIES.map((categoryOption) => (
                  <option key={categoryOption} value={categoryOption}>
                    {categoryOption}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag-slug">Slug optionnel</Label>
            <Input
              id="tag-slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="Laisse vide pour génération automatique"
              maxLength={120}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag-description">Description</Label>
            <Textarea
              id="tag-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Décris précisément ce que ce tag signifie."
              rows={4}
            />
          </div>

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

          <Button type="submit" disabled={isSubmitting || !name.trim()}>
            {isSubmitting ? "Création..." : "Créer le tag"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
