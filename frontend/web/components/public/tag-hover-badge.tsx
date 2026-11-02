"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Badge } from "@/components/ui/badge";
import { PublicDestinationTag } from "@/lib/api/public";


function formatCategory(category?: string | null) {
  if (!category) {
    return null;
  }

  return (
    {
      ambiance: "Ambiance",
      activity: "Activité",
      climate: "Climat",
      rhythm: "Rythme",
      audience: "Profil voyageur",
      constraint: "Contrainte pratique",
    }[category] ?? category
  );
}

export function TagHoverBadge(tag: PublicDestinationTag) {
  const categoryLabel = formatCategory(tag.category);

  return (
    <HoverCard openDelay={120} closeDelay={80}>
      <HoverCardTrigger asChild>
        <span className="inline-flex cursor-help">
          <Badge
            variant="secondary"
            className="transition hover:bg-primary/15"
          >
            {tag.name}
          </Badge>
        </span>
      </HoverCardTrigger>

      <HoverCardContent side="top" align="center" className="w-72">
        <div className="space-y-2">
          <p className="text-sm font-semibold">{tag.name}</p>

          {tag.description ? (
            <p className="text-sm leading-6 text-muted-foreground">
              {tag.description}
            </p>
          ) : (
            <p className="text-sm leading-6 text-muted-foreground">
              Ce tag aide CapEnvia à qualifier le style, le contexte ou le
              type de voyage associé à cette destination.
            </p>
          )}

          {categoryLabel && (
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground/70">
              {categoryLabel}
            </p>
          )}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
