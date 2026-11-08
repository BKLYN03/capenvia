"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  assignAdminDestinationTag,
  removeAdminDestinationTag,
  type AdminTag,
  type DestinationTag,
} from "@/lib/api/admin";
import { Badge } from "@/components/ui/badge";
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
import { getTagCategoryLabel } from "@/lib/tags/categories";

type DestinationTagManagerProps = {
  destinationId: string;
  allTags: AdminTag[];
  assignedTags: DestinationTag[];
};

const SOURCES = ["manual", "seed", "ai", "import"];

function parseScoreOrNull(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const number = Number(trimmed.replace(",", "."));

  return Number.isFinite(number) ? number : null;
}

export function DestinationTagManager({
  destinationId,
  allTags,
  assignedTags,
}: DestinationTagManagerProps) {
  const router = useRouter();

  const [tagId, setTagId] = useState(allTags[0]?.id ?? "");
  const [source, setSource] = useState("manual");
  const [confidence, setConfidence] = useState("90");
  const [weight, setWeight] = useState("50");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  const groupedTags = useMemo(() => {
    return allTags.reduce<Record<string, AdminTag[]>>((acc, tag) => {
      acc[tag.category] = acc[tag.category] ?? [];
      acc[tag.category].push(tag);

      return acc;
    }, {});
  }, [allTags]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!tagId) {
      toast.error("Sélectionne un tag.", {
        position: "top-center",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await assignAdminDestinationTag(destinationId, {
        tagId,
        source,
        confidence: parseScoreOrNull(confidence),
        weight: parseScoreOrNull(weight),
      });

      toast.success("Tag ajouté à la destination.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible d’ajouter ce tag.", {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemove(tag: DestinationTag) {
    const key = `${tag.tagId}:${tag.source}`;

    setRemovingKey(key);

    try {
      await removeAdminDestinationTag(
        destinationId,
        tag.tagId,
        tag.source
      );

      toast.success("Tag retiré de la destination.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible de retirer ce tag.", {
        position: "top-center",
      });
    } finally {
      setRemovingKey(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tags</CardTitle>
        <CardDescription>
          Gérez les critères utilisés pour qualifier cette destination dans le
          matching.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-medium">Tags assignés</p>

          {assignedTags.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {assignedTags.map((tag) => {
                const key = `${tag.tagId}:${tag.source}`;
                const isRemoving = removingKey === key;

                return (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-4 rounded-xl border bg-muted/20 p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{tag.tagName}</p>

                        <Badge variant="outline">{tag.tagCategory}</Badge>

                        <Badge variant="secondary">{tag.source}</Badge>
                      </div>

                      <p className="mt-2 text-xs text-muted-foreground">
                        Confidence : {tag.confidence ?? "-"} · Weight :{" "}
                        {tag.weight ?? "-"}
                      </p>
                    </div>

                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-9 w-9 rounded-lg"
                      disabled={isRemoving}
                      onClick={() => handleRemove(tag)}
                      aria-label={`Retirer ${tag.tagName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
              Aucun tag assigné pour cette destination.
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border bg-white/60 p-4"
        >
          <p className="mb-4 text-sm font-medium">Ajouter un tag</p>

          <div className="grid gap-4 md:grid-cols-4">
            <label className="space-y-2 md:col-span-2">
              <Label>Tag</Label>

              <select
                value={tagId}
                onChange={(event) => setTagId(event.target.value)}
                className="h-10 w-full rounded-md border bg-white px-3 text-sm"
              >
                {Object.entries(groupedTags).map(([category, tags]) => (
                  <optgroup
                    key={category}
                    label={getTagCategoryLabel(category) ?? category}
                  >
                    {tags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <Label>Source</Label>

              <select
                value={source}
                onChange={(event) => setSource(event.target.value)}
                className="h-10 w-full rounded-md border bg-white px-3 text-sm"
              >
                {SOURCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <Label>Confidence</Label>

              <Input
                value={confidence}
                onChange={(event) => setConfidence(event.target.value)}
                inputMode="decimal"
                placeholder="0-100"
              />
            </label>

            <label className="space-y-2">
              <Label>Weight</Label>

              <Input
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                inputMode="decimal"
                placeholder="0-100"
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <Button
              type="submit"
              className="rounded-lg"
              disabled={isSubmitting || !tagId}
            >
              <Plus className="mr-2 h-4 w-4" />
              {isSubmitting ? "Ajout..." : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
