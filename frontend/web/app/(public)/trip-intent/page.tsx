import {
  getPublicTags,
  getTripIntent,
  type TripIntentResponse,
} from "@/lib/api/public";
import { TripIntentExperience } from "./_components/trip-intent-experience";

export const metadata = {
  title: "Trouver ma destination",
  description:
    "Décrivez votre voyage idéal : budget, durée, période, style de voyage et envies. CapEnvia vous proposera des destinations adaptées.",
};

type TripIntentPageProps = {
  searchParams: Promise<{
    intentId?: string;
    fromIntent?: string;
  }>;
};

export default async function TripIntentPage({
  searchParams,
}: Readonly<TripIntentPageProps>) {
  const { intentId, fromIntent } = await searchParams;

  const sourceIntentId = intentId ?? fromIntent ?? null;

  const tags = await getPublicTags();

  let initialTripIntent: TripIntentResponse | null = null;

  if (sourceIntentId) {
    try {
      initialTripIntent = await getTripIntent(sourceIntentId);
    } catch {
      initialTripIntent = null;
    }
  }

  return (
    <TripIntentExperience
      key={initialTripIntent?.id ?? "new-trip-intent"}
      tags={tags}
      initialTripIntent={initialTripIntent}
    />
  );
}
