import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EditDestinationForm } from "./_components/edit-destination-form";
import {
  getAdminDestination,
  getAdminDestinationImages,
  getAdminDestinationTags,
  getAdminTags,
} from "@/lib/api/admin-server";
import { DestinationTagManager } from "./_components/destination-tag-manager";
import { DestinationImageManager } from "./_components/destination-image-manager";

type AdminEditDestinationPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminEditDestinationPage({
  params,
}: AdminEditDestinationPageProps) {
  const { id } = await params;

  const [destination, allTags, assignedTags, images] = await Promise.all([
    getAdminDestination(id),
    getAdminTags(),
    getAdminDestinationTags(id),
    getAdminDestinationImages(id).catch(() => [])
  ]);

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <Badge variant="secondary">Édition</Badge>

          <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">
            Modifier {destination.canonicalName}
          </h2>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Mettez à jour les informations éditoriales et pratiques utilisées
            sur la fiche publique.
          </p>
        </div>

        <Button asChild variant="outline" className="rounded-lg">
          <Link href="/admin/destinations">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Retour
          </Link>
        </Button>
      </section>

      <DestinationTagManager
        destinationId={destination.id}
        allTags={allTags}
        assignedTags={assignedTags}
      />

      <DestinationImageManager
        destinationId={destination.id}
        destinationSlug={destination.slug}
        images={images}
      />

      <EditDestinationForm destination={destination} />
    </div>
  );
}
