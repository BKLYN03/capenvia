import { getAdminDestinations } from "@/lib/api/admin-server";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateDestinationForm } from "./_components/create-destination-form";
import { DestinationAdminActions } from "./_components/destination-admin-actions";

export default async function AdminDestinationsPage() {
  const destinations = await getAdminDestinations();

  return (
    <div className="space-y-10">
      <section>
        <Badge variant="secondary">Catalogue</Badge>

        <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">
          Destinations
        </h2>

        <p className="mt-3 max-w-2xl text-muted-foreground">
          Gestion des fiches destinations, de leur statut de publication et de
          leurs données éditoriales.
        </p>
      </section>

      <CreateDestinationForm />

      <Card>
        <CardHeader>
          <CardTitle>Destinations</CardTitle>

          <CardDescription>
            {destinations.length} destination(s) dans le catalogue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Destination</TableHead>
                <TableHead>Pays</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Sécurité</TableHead>
                <TableHead>Qualité</TableHead>
                <TableHead>Publication</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {destinations.map((destination) => (
                <TableRow key={destination.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">
                        {destination.canonicalName}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        /{destination.slug}
                      </p>

                      {destination.shortTagline && (
                        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                          {destination.shortTagline}
                        </p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>{destination.countryName ?? "-"}</TableCell>

                  <TableCell>
                    {destination.averageDailyCost
                      ? `${destination.averageDailyCost} ${
                          destination.currencyCode ?? ""
                        }/jour`
                      : destination.budgetLevel ?? "-"}
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">
                      {destination.safetyLevel ?? "-"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">
                      {destination.dataQualityScore !== null
                        ? `${destination.dataQualityScore}/100`
                        : "-"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={destination.published ? "default" : "secondary"}
                    >
                      {destination.published ? "Publié" : "Brouillon"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <DestinationAdminActions destination={destination} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {destinations.length === 0 && (
            <div className="py-10 text-center text-muted-foreground">
              Aucune destination pour l’instant.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
