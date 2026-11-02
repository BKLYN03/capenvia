"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, Plus, Save, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createAdminDestinationImage,
  deleteAdminDestinationImage,
  updateAdminDestinationImage,
  type AdminDestinationImage,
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
import { Textarea } from "@/components/ui/textarea";

type DestinationImageManagerProps = {
  destinationId: string;
  destinationSlug: string;
  images: AdminDestinationImage[];
};

type ImageDraft = {
  imageUrl: string;
  altText: string;
  creditLabel: string;
  creditUrl: string;
  position: string;
  isHero: boolean;
};

function toDraft(image: AdminDestinationImage): ImageDraft {
  return {
    imageUrl: image.imageUrl,
    altText: image.altText ?? "",
    creditLabel: image.creditLabel ?? "",
    creditUrl: image.creditUrl ?? "",
    position: String(image.position ?? 0),
    isHero: Boolean(image.isHero),
  };
}

function toNullableString(value: string) {
  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}

function parsePosition(value: string) {
  const number = Number(value.trim());

  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }

  return Math.round(number);
}

export function DestinationImageManager({
  destinationId,
  destinationSlug,
  images,
}: DestinationImageManagerProps) {
  const router = useRouter();

  const sortedInitialImages = useMemo(() => {
    return [...images].sort((a, b) => a.position - b.position);
  }, [images]);

  const [localImages, setLocalImages] =
    useState<AdminDestinationImage[]>(sortedInitialImages);

  const [drafts, setDrafts] = useState<Record<string, ImageDraft>>(() => {
    return Object.fromEntries(
      sortedInitialImages.map((image) => [image.id, toDraft(image)])
    );
  });

  const [newImageUrl, setNewImageUrl] = useState("");
  const [newAltText, setNewAltText] = useState("");
  const [newPosition, setNewPosition] = useState(
    String(sortedInitialImages.length + 1)
  );
  const [newIsHero, setNewIsHero] = useState(false);

  const [creating, setCreating] = useState(false);
  const [savingImageId, setSavingImageId] = useState<string | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  function updateDraft(imageId: string, patch: Partial<ImageDraft>) {
    setDrafts((current) => ({
      ...current,
      [imageId]: {
        ...current[imageId],
        ...patch,
      },
    }));
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!newImageUrl.trim()) {
      toast.error("Ajoute une URL d’image.", {
        position: "top-center",
      });
      return;
    }

    setCreating(true);

    try {
      const createdImage = await createAdminDestinationImage(destinationId, {
        imageUrl: newImageUrl.trim(),
        altText: toNullableString(newAltText),
        position: parsePosition(newPosition),
        isHero: newIsHero,
      });

      setLocalImages((current) => {
        const nextImages = newIsHero
          ? current.map((image) => ({
              ...image,
              isHero: false,
            }))
          : current;

        return [...nextImages, createdImage].sort(
          (a, b) => a.position - b.position
        );
      });

      setDrafts((current) => ({
        ...current,
        [createdImage.id]: toDraft(createdImage),
      }));

      setNewImageUrl("");
      setNewAltText("");
      setNewPosition(String(localImages.length + 2));
      setNewIsHero(false);

      toast.success("Image ajoutée.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible d’ajouter l’image.", {
        position: "top-center",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleSave(image: AdminDestinationImage) {
    const draft = drafts[image.id];

    if (!draft) {
      return;
    }

    if (!draft.imageUrl.trim()) {
      toast.error("L’URL de l’image est obligatoire.", {
        position: "top-center",
      });
      return;
    }

    setSavingImageId(image.id);

    try {
      const updatedImage = await updateAdminDestinationImage(image.id, {
        imageUrl: draft.imageUrl.trim(),
        altText: draft.altText,
        creditLabel: draft.creditLabel,
        creditUrl: draft.creditUrl,
        position: parsePosition(draft.position),
        isHero: draft.isHero,
      });

      setLocalImages((current) => {
        const nextImages = current.map((item) => {
          if (item.id === updatedImage.id) {
            return updatedImage;
          }

          if (updatedImage.isHero) {
            return {
              ...item,
              isHero: false,
            };
          }

          return item;
        });

        return nextImages.sort((a, b) => a.position - b.position);
      });

      setDrafts((current) => ({
        ...current,
        [updatedImage.id]: toDraft(updatedImage),
      }));

      toast.success("Image mise à jour.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible de modifier l’image.", {
        position: "top-center",
      });
    } finally {
      setSavingImageId(null);
    }
  }

  async function handleDelete(image: AdminDestinationImage) {
    const confirmed = window.confirm(
      "Supprimer cette image de la destination ?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingImageId(image.id);

    try {
      await deleteAdminDestinationImage(image.id);

      setLocalImages((current) =>
        current.filter((item) => item.id !== image.id)
      );

      setDrafts((current) => {
        const nextDrafts = { ...current };
        delete nextDrafts[image.id];
        return nextDrafts;
      });

      toast.success("Image supprimée.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible de supprimer l’image.", {
        position: "top-center",
      });
    } finally {
      setDeletingImageId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle>Images</CardTitle>

            <CardDescription>
              Gérez les images utilisées dans le carousel public de cette
              destination.
            </CardDescription>
          </div>

          <Badge variant="outline">
            {localImages.length} image{localImages.length > 1 ? "s" : ""}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-8">
        <form
          onSubmit={handleCreate}
          className="rounded-xl border bg-muted/20 p-4"
        >
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">Ajouter une image</p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_140px]">
            <label className="space-y-2">
              <Label>URL image</Label>

              <Input
                value={newImageUrl}
                onChange={(event) => setNewImageUrl(event.target.value)}
                placeholder={`https://.../destinations/${destinationSlug}/${destinationSlug}-6.jpg`}
              />
            </label>

            <label className="space-y-2">
              <Label>Position</Label>

              <Input
                value={newPosition}
                onChange={(event) => setNewPosition(event.target.value)}
                inputMode="numeric"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <Label>Alt text</Label>

              <Input
                value={newAltText}
                onChange={(event) => setNewAltText(event.target.value)}
                placeholder="Description courte de l’image"
              />
            </label>

            <label className="flex items-center gap-3 rounded-lg border bg-white p-3 md:col-span-2">
              <input
                type="checkbox"
                checked={newIsHero}
                onChange={(event) => setNewIsHero(event.target.checked)}
              />

              <span className="text-sm font-medium">
                Définir comme image hero
              </span>
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <Button
              type="submit"
              className="rounded-lg"
              disabled={creating}
            >
              <Plus className="mr-2 h-4 w-4" />
              {creating ? "Ajout..." : "Ajouter l’image"}
            </Button>
          </div>
        </form>

        {localImages.length > 0 ? (
            <div className="grid gap-5">
                {localImages.map((image) => {
                const draft = drafts[image.id] ?? toDraft(image);
                const isSaving = savingImageId === image.id;
                const isDeleting = deletingImageId === image.id;

                return (
                    <div
                    key={image.id}
                    className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md"
                    >
                    <div className="grid gap-0 lg:grid-cols-[280px_1fr]">
                        <div className="relative min-h-[220px] bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={draft.imageUrl}
                            alt={draft.altText || image.altText || ""}
                            className="h-full min-h-[220px] w-full object-cover"
                        />

                        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                            <Badge className="bg-black/75 text-white backdrop-blur">
                            Position {draft.position || image.position}
                            </Badge>

                            {(image.isHero || draft.isHero) && (
                            <Badge className="bg-amber-500 text-white shadow-sm">
                                <Star className="mr-1 h-3 w-3" />
                                Hero
                            </Badge>
                            )}
                        </div>
                        </div>

                        <div className="space-y-5 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                            <p className="text-sm font-medium">
                                Image destination
                            </p>

                            <p className="mt-1 max-w-xl truncate text-xs text-muted-foreground">
                                {image.imageUrl}
                            </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-lg"
                                disabled={isSaving}
                                onClick={() => handleSave(image)}
                            >
                                <Save className="mr-2 h-4 w-4" />
                                {isSaving ? "Sauvegarde..." : "Sauvegarder"}
                            </Button>

                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-lg border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                disabled={isDeleting}
                                onClick={() => handleDelete(image)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                {isDeleting ? "Suppression..." : "Supprimer"}
                            </Button>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-[1fr_120px]">
                            <label className="space-y-2">
                            <Label>URL image</Label>

                            <Input
                                value={draft.imageUrl}
                                onChange={(event) =>
                                updateDraft(image.id, {
                                    imageUrl: event.target.value,
                                })
                                }
                                className="font-mono text-xs"
                            />
                            </label>

                            <label className="space-y-2">
                            <Label>Position</Label>

                            <Input
                                value={draft.position}
                                onChange={(event) =>
                                updateDraft(image.id, {
                                    position: event.target.value,
                                })
                                }
                                inputMode="numeric"
                            />
                            </label>

                            <label className="space-y-2 md:col-span-2">
                            <Label>Alt text</Label>

                            <Textarea
                                value={draft.altText}
                                onChange={(event) =>
                                updateDraft(image.id, {
                                    altText: event.target.value,
                                })
                                }
                                rows={3}
                                placeholder="Description courte de l’image pour l’accessibilité."
                            />
                            </label>

                            <label className="space-y-2">
                            <Label>Crédit label</Label>

                            <Input
                                value={draft.creditLabel}
                                onChange={(event) =>
                                updateDraft(image.id, {
                                    creditLabel: event.target.value,
                                })
                                }
                                placeholder="Photographe, source..."
                            />
                            </label>

                            <label className="space-y-2">
                            <Label>Crédit URL</Label>

                            <Input
                                value={draft.creditUrl}
                                onChange={(event) =>
                                updateDraft(image.id, {
                                    creditUrl: event.target.value,
                                })
                                }
                                placeholder="https://..."
                            />
                            </label>
                        </div>

                        <label className="flex items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
                            <div>
                            <p className="text-sm font-medium">Image hero</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Utilisée comme image principale de la destination.
                            </p>
                            </div>

                            <input
                            type="checkbox"
                            checked={draft.isHero}
                            onChange={(event) =>
                                updateDraft(image.id, {
                                isHero: event.target.checked,
                                })
                            }
                            className="h-4 w-4"
                            />
                        </label>
                        </div>
                    </div>
                    </div>
                );
                })}
            </div>
            ) : (
            <div className="rounded-2xl border border-dashed bg-muted/20 p-10 text-center">
                <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />

                <p className="mt-4 text-sm font-medium">
                Aucune image attachée à cette destination.
                </p>

                <p className="mt-2 text-sm text-muted-foreground">
                Ajoute une première image pour alimenter le carousel public.
                </p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
