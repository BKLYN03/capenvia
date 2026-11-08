export const TAG_CATEGORY_LABELS: Record<string, string> = {
  activity: "Activités",
  ambiance: "Ambiances",
  climate: "Climat",
  rhythm: "Style de séjour",
  audience: "Profil voyageur",
  constraint: "Contraintes pratiques",
  mobility: "Mobilité et transports",
  accessibility: "Accessibilité",
  health: "Santé pratique",
};

export const TAG_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  activity:
    "Ce que vous aimeriez faire sur place : visiter, manger, sortir, marcher, profiter de la plage ou découvrir une ville.",
  ambiance:
    "L’atmosphère que vous recherchez : calme, vivante, dépaysante, romantique, urbaine ou plus contemplative.",
  climate:
    "Les préférences liées à la météo ou au type d’environnement que vous avez en tête.",
  rhythm:
    "La façon dont vous imaginez le voyage : séjour court, rythme intense, repos, aventure ou découverte plus lente.",
  audience:
    "Des tags qui indiquent qu’une destination peut mieux correspondre à certains types de voyageurs.",
  constraint:
    "Des critères pratiques qui peuvent faciliter ou compliquer le séjour : formalités, décalage horaire ou connectivité.",
  mobility:
    "Les façons de rejoindre la destination et de s’y déplacer : transports collectifs, vélo, train ou voiture.",
  accessibility:
    "Des repères sur l’accessibilité des lieux et des parcours ; les besoins peuvent varier selon les personnes.",
  health:
    "Des repères sanitaires et d’accès aux soins ; vérifiez les recommandations officielles avant le départ.",
};

export const TAG_CATEGORY_OPTIONS = Object.entries(TAG_CATEGORY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const TAG_CATEGORY_ORDER = Object.keys(TAG_CATEGORY_LABELS);
const TAG_CATEGORY_RANK = new Map(
  TAG_CATEGORY_ORDER.map((category, index) => [category, index]),
);

export function getTagCategoryLabel(category?: string | null) {
  return category ? TAG_CATEGORY_LABELS[category] ?? category : null;
}

export function sortTagCategoryKeys(categories: string[]) {
  return [...categories].sort((first, second) => {
    const firstRank = TAG_CATEGORY_RANK.get(first) ?? Number.MAX_SAFE_INTEGER;
    const secondRank = TAG_CATEGORY_RANK.get(second) ?? Number.MAX_SAFE_INTEGER;

    return firstRank - secondRank || first.localeCompare(second);
  });
}
