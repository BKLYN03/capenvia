"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, RefreshCw, Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  recalculateAdminDestinationQuality,
  updateAdminDestination,
  type AdminDestination,
} from "@/lib/api/admin";
import { Button } from "@/components/ui/button";

type DestinationAdminActionsProps = {
  destination: AdminDestination;
};

export function DestinationAdminActions({
  destination,
}: DestinationAdminActionsProps) {
  const router = useRouter();

  async function handleTogglePublished() {
    try {
      await updateAdminDestination(destination.id, {
        published: !destination.published,
      });

      toast.success(
        destination.published
          ? "Destination dépubliée."
          : "Destination publiée.",
        {
          position: "top-center",
        }
      );

      router.refresh();
    } catch {
      toast.error("Impossible de modifier la publication.", {
        position: "top-center",
      });
    }
  }

  async function handleRecalculateQuality() {
    try {
      await recalculateAdminDestinationQuality(destination.id);

      toast.success("Score qualité recalculé.", {
        position: "top-center",
      });

      router.refresh();
    } catch {
      toast.error("Impossible de recalculer la qualité.", {
        position: "top-center",
      });
    }
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button asChild size="sm" variant="outline" className="rounded-lg">
        <Link href={`/destinations/${destination.slug}`} target="_blank">
          <Eye className="mr-2 h-4 w-4" />
          Voir
        </Link>
      </Button>

      <Button asChild size="sm" variant="outline" className="rounded-lg">
        <Link href={`/admin/destinations/${destination.id}/edit`}>
          <Pencil className="mr-2 h-4 w-4" />
          Modifier
        </Link>
      </Button>

      <Button
        type="button"
        size="sm"
        variant="outline"
        className="rounded-lg"
        onClick={handleRecalculateQuality}
      >
        <RefreshCw className="mr-2 h-4 w-4" />
        Qualité
      </Button>

      <Button
        type="button"
        size="sm"
        className="rounded-lg"
        onClick={handleTogglePublished}
      >
        {destination.published ? "Dépublier" : "Publier"}
      </Button>
    </div>
  );
}
