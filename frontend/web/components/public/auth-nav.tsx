"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { getMe, type AuthUser } from "@/lib/api/auth";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

export function AuthNav() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const token = getAuthToken();

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const me = await getMe(token);
        setUser(me);
      } catch {
        clearAuthToken();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, []);

  if (isLoading) {
    return (
      <div className="h-11 w-24 rounded-full bg-black/5" />
    );
  }

  if (!user) {
    return (
      <Button asChild size="sm" className="h-11 rounded-full">
        <Link href="/login">Se connecter</Link>
      </Button>
    );
  }

  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className="min-h-11 rounded-full bg-white/70"
    >
      <Link href="/me">
        <UserRound className="mr-2 h-4 w-4" />
        Mon espace
      </Link>
    </Button>
  );
}
