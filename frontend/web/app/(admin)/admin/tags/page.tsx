import { getAdminTags } from "@/lib/api/admin-server";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateTagForm } from "./_components/create-tag-form";
import { getTagCategoryLabel } from "@/lib/tags/categories";

export default async function AdminTagsPage() {
  const tags = await getAdminTags();

  const groupedTags = tags.reduce<Record<string, typeof tags>>((acc, tag) => {
    acc[tag.category] = acc[tag.category] ?? [];
    acc[tag.category].push(tag);
    return acc;
  }, {});

  return (
    <div className="space-y-10">
      <section>
        <Badge variant="secondary">Taxonomie</Badge>
        <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">Tags</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Référentiel des critères utilisés pour qualifier les destinations et
          alimenter le matching.
        </p>
      </section>

      <CreateTagForm />

      <div className="space-y-8">
        {Object.entries(groupedTags).map(([category, categoryTags]) => (
          <Card key={category}>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle>{getTagCategoryLabel(category)}</CardTitle>
                  <CardDescription>
                    {categoryTags.length} tags dans cette catégorie
                  </CardDescription>
                </div>
                <Badge variant="outline">{categoryTags.length}</Badge>
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {categoryTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="rounded-xl border bg-muted/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{tag.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          /{tag.slug}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {getTagCategoryLabel(tag.category)}
                      </Badge>
                    </div>

                    {tag.description && (
                      <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        {tag.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
