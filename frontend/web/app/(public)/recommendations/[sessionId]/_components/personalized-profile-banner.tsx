"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { getMyProfile, type UserProfile } from "@/lib/api/me";
import { getAuthToken } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

type PersonalizedProfileBannerProps = {
  enabled: boolean;
};

export function PersonalizedProfileBanner({
  enabled,
}: PersonalizedProfileBannerProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      if (!enabled) {
        setIsLoading(false);
        return;
      }

      const token = getAuthToken();

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const loadedProfile = await getMyProfile(token);
        setProfile(loadedProfile);
      } catch {
        setProfile(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [enabled]);

  if (isLoading || !profile) {
    return null;
  }

  return (
    <div className="mb-8 rounded-[2rem] border border-white/70 bg-white/75 p-5 shadow-sm backdrop-blur-md">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-white">
            <Sparkles className="h-5 w-5" />
          </div>

          <div>
            <p className="font-medium">
              Suggestions personnalisées avec votre profil voyage
            </p>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {formatTravelerType(profile.primaryPersona)} ·{" "}
              {formatBudgetLevel(profile.budgetLevel)} ·{" "}
              {formatSafetySensitivity(profile.safetySensitivity)}
              {profile.preferredContinents &&
              profile.preferredContinents.length > 0
                ? ` · ${profile.preferredContinents.join(", ")}`
                : ""}
            </p>

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Votre profil sert uniquement à ajuster la sélection et à mieux refléter
              vos préférences. Vous pouvez le modifier à tout moment.
            </p>
          </div>
        </div>

        <Button
          asChild
          variant="outline"
          className="rounded-xl bg-white/70 md:shrink-0"
        >
          <Link href="/me/profile">Modifier mon profil</Link>
        </Button>
      </div>
    </div>
  );
}

function formatTravelerType(value: string | null) {
  if (!value) {
    return "Voyage";
  }

  const labels: Record<string, string> = {
    solo: "Voyage solo",
    couple: "Voyage en couple",
    family: "Voyage en famille",
    friends: "Voyage entre amis",
  };

  return labels[value] ?? value;
}

function formatBudgetLevel(value: string | null) {
  if (!value) {
    return "Budget à préciser";
  }

  const labels: Record<string, string> = {
    low: "Budget doux",
    medium: "Budget modéré",
    high: "Budget confort",
    premium: "Budget premium",
  };

  return labels[value] ?? value;
}

function formatSafetySensitivity(value: string | null) {
  if (!value) {
    return "Sécurité à préciser";
  }

  const labels: Record<string, string> = {
    low: "Sécurité peu prioritaire",
    medium: "Sécurité importante",
    high: "Sécurité très importante",
  };

  return labels[value] ?? value;
}
