import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Compass,
  Info,
  Sparkles,
  Tags,
} from "lucide-react";
import { getPublicTags, type PublicDestinationTag } from "@/lib/api/public";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const TAG_CATEGORY_LABELS: Record<string, string> = {
  activity: "Activités",
  ambiance: "Ambiances",
  climate: "Climat",
  rhythm: "Rythme",
  audience: "Profil voyageur",
  constraint: "Contraintes",
};

const TAG_CATEGORY_DESCRIPTIONS: Record<string, string> = {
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
    "Des critères pratiques qui peuvent aider CapEnvia à éviter des destinations moins adaptées.",
};

const CATEGORY_ORDER = [
  "activity",
  "ambiance",
  "rhythm",
  "audience",
  "climate",
  "constraint",
];

const EXAMPLE_COMBINATIONS = [
  {
    title: "Week-end urbain",
    description:
      "Pour quelques jours dans une ville facile à explorer, avec des visites et de bonnes adresses.",
    tags: ["Culture", "Gastronomie", "City break"],
  },
  {
    title: "Voyage entre amis",
    description:
      "Pour privilégier l’énergie, les sorties et les souvenirs partagés.",
    tags: ["Nightlife", "Gastronomie", "City break"],
  },
  {
    title: "Voyage nature",
    description:
      "Pour chercher des paysages, de l’air, des randonnées ou de grands espaces.",
    tags: ["Nature", "Randonnée", "Photographie"],
  },
  {
    title: "Premier voyage rassurant",
    description: "Pour garder une expérience simple, lisible et confortable.",
    tags: ["Culture", "City break", "Gastronomie"],
  },
];

function groupTagsByCategory(tags: PublicDestinationTag[]) {
  return tags.reduce<Record<string, PublicDestinationTag[]>>((acc, tag) => {
    acc[tag.category] = acc[tag.category] ?? [];
    acc[tag.category].push(tag);
    return acc;
  }, {});
}

function sortCategoryKeys(keys: string[]) {
  return [...keys].sort((first, second) => {
    const firstIndex = CATEGORY_ORDER.indexOf(first);
    const secondIndex = CATEGORY_ORDER.indexOf(second);

    if (firstIndex === -1 && secondIndex === -1) {
      return first.localeCompare(second);
    }

    if (firstIndex === -1) {
      return 1;
    }

    if (secondIndex === -1) {
      return -1;
    }

    return firstIndex - secondIndex;
  });
}

export const metadata = {
  title: "[Guide] Les tags",
  description:
    "Comprendre les tags CapEnvia et leur rôle dans les recommandations de voyage.",
};

export default async function TagsGuidePage() {
  const tags = await getPublicTags();
  const groupedTags = groupTagsByCategory(tags);
  const categoryKeys = sortCategoryKeys(Object.keys(groupedTags));

  return (
    <GuideLayout>
      <section className="guide-container">
        <div className="mb-8 flex flex-wrap gap-3">
          <Button asChild variant="ghost">
            <Link href="/guides">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Tous les guides
            </Link>
          </Button>

          <Button asChild variant="ghost">
            <Link href="/">Retour à l’accueil</Link>
          </Button>
        </div>

        <div className="guide-hero">
          <div className="guide-hero-copy">
            <Badge variant="secondary" className="mb-5">
              Guide des tags
            </Badge>

            <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre les envies de voyage.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Les tags sont les envies que vous choisissez dans CapEnvia :
              culture, gastronomie, nature, city break, plage, aventure, et
              d’autres encore.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Ils aident l’application à comprendre le type de voyage que vous
              recherchez. Plus vos choix sont clairs, plus les recommandations
              peuvent être pertinentes.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Trouver ma destination
                  <Sparkles className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl bg-white/70"
              >
                <Link href="/destinations">
                  Voir les destinations
                  <Compass className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <GuideIllustration topic="tags" priority />
        </div>
        <aside className="guide-key-point guide-key-point-simple">
          <div className="guide-key-point-icon">
            <Tags className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Les tags ne sont pas des filtres stricts.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Choisir un tag ne veut pas dire que CapEnvia affichera seulement
              des destinations qui correspondent exactement à ce mot. Les tags
              orientent les recommandations, mais l’application regarde aussi le
              budget, la durée, la période, la sécurité et les avis voyageurs.
            </p>
          </div>
        </aside>

        <section className="grid gap-5 md:grid-cols-3">
          <InfoCard
            title="À quoi servent-ils ?"
            description="Ils permettent de dire à CapEnvia ce que vous voulez vivre : une ambiance, une activité, un rythme ou un type d’expérience."
          />

          <InfoCard
            title="Comment les choisir ?"
            description="Choisissez quelques tags qui décrivent vraiment votre envie du moment. Deux à cinq tags suffisent souvent."
          />

          <InfoCard
            title="Ce qu’il vaut mieux éviter"
            description="Tout cocher rend la recherche moins précise. Un seul tag peut être trop vague. Le mieux est de choisir une combinaison claire."
          />
        </section>

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Exemples simples</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Quelques combinaisons pour vous repérer.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Vous pouvez utiliser ces exemples comme point de départ, puis les
              adapter à votre propre voyage.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {EXAMPLE_COMBINATIONS.map((example) => (
              <div
                key={example.title}
                className="rounded-2xl border bg-white/70 p-5"
              >
                <p className="font-medium">{example.title}</p>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {example.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {example.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-emerald-500/20 bg-emerald-500/10 p-6">
          <div className="flex gap-4">
            <BadgeCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />

            <div>
              <h2 className="font-display text-3xl font-semibold">
                La bonne méthode
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-emerald-950/80">
                Imaginez un vrai voyage. Demandez-vous ce qui compte vraiment :
                manger, visiter, se reposer, sortir, marcher, partir au soleil,
                éviter les imprévus, ou découvrir une grande ville. Choisissez
                ensuite les tags qui résument le mieux cette envie.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 space-y-5">
          <div className="max-w-3xl">
            <Badge variant="secondary">Tous les tags</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Les tags disponibles dans CapEnvia.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Ils sont regroupés par catégorie pour faciliter la lecture. Vous
              n’avez pas besoin de tout retenir : cette liste sert surtout à
              comprendre ce que vous voyez dans le formulaire.
            </p>
          </div>

          {categoryKeys.map((category) => {
            const categoryTags = [...groupedTags[category]].sort(
              (first, second) => first.name.localeCompare(second.name),
            );

            return (
              <section
                key={category}
                className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md"
              >
                <div>
                  <p className="text-sm text-muted-foreground">
                    {categoryTags.length} tag
                    {categoryTags.length > 1 ? "s" : ""}
                  </p>

                  <h3 className="font-display text-3xl font-semibold">
                    {TAG_CATEGORY_LABELS[category] ?? category}
                  </h3>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {TAG_CATEGORY_DESCRIPTIONS[category] ??
                      "Ces tags précisent une dimension de votre recherche."}
                  </p>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {categoryTags.map((tag) => (
                    <article
                      key={tag.id}
                      className="rounded-2xl border bg-white/70 p-4"
                    >
                      <p className="font-medium">{tag.name}</p>

                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {tag.description?.trim()
                          ? tag.description
                          : "Ce tag aide CapEnvia à mieux comprendre votre envie de voyage."}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </section>

        <GuideCta
          eyebrow="Prêt à tester ?"
          title="Choisissez quelques envies, puis laissez CapEnvia comparer."
          description="Le plus important est de choisir des tags qui décrivent votre voyage réel. CapEnvia les croise ensuite avec les destinations disponibles."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}

type InfoCardProps = {
  title: string;
  description: string;
};

function InfoCard({ title, description }: Readonly<InfoCardProps>) {
  return (
    <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-foreground shadow-sm">
        <Info className="h-4 w-4" />
      </div>

      <h2 className="mt-5 font-display text-2xl font-semibold">{title}</h2>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
