type TagIdentity = { id: string; slug: string };

const RETIRED_TRIP_INTENT_TAG_SLUGS = new Set(["depaysant", "sans-visa-ue"]);

/** A retired tag stays editable when an existing search already selected it. */
export function isVisibleTripIntentTag(
  tag: TagIdentity,
  initialTagIds: ReadonlySet<string>,
): boolean {
  return !isRetiredTripIntentTag(tag) || initialTagIds.has(tag.id);
}

export function isRetiredTripIntentTag(tag: TagIdentity): boolean {
  return RETIRED_TRIP_INTENT_TAG_SLUGS.has(tag.slug.toLowerCase());
}

/** Guidance only: never limit or automatically alter the selection. */
export function selectionGuidance(count: number): string | null {
  return count > 6
    ? `${count} envies sélectionnées. Pour des résultats plus ciblés, gardez celles qui comptent le plus pour vous. Toutes les envies sélectionnées sont prises en compte ; leur ordre ne définit pas une priorité.`
    : null;
}

/** Explain likely conflicts without changing or blocking a saved selection. */
export function climateSelectionGuidance(
  tags: ReadonlyArray<Pick<TagIdentity, "slug">>,
): string[] {
  const slugs = new Set(tags.map((tag) => tag.slug.toLowerCase()));
  const messages: string[] = [];

  if (
    slugs.has("froid") &&
    ["chaud-sec", "chaud-humide", "tropical"].some((slug) => slugs.has(slug))
  ) {
    messages.push(
      "Vous avez choisi Froid et un climat chaud. Le moteur évalue ces préférences ensemble, pas comme des alternatives. Si vous acceptez l’un ou l’autre, gardez le climat que vous privilégiez.",
    );
  }

  if (slugs.has("chaud-sec") && slugs.has("chaud-humide")) {
    messages.push(
      "Vous avez choisi Chaud & sec et Chaud & humide. Le moteur évalue ces préférences ensemble, pas comme des alternatives. Vérifiez que cela correspond à votre recherche.",
    );
  }

  return messages;
}
