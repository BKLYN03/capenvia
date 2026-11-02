"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Bookmark, Check, LogIn } from "lucide-react";
import {
  deleteWishlistItem,
  getMyWishlist,
  saveWishlistItem,
} from "@/lib/api/me";
import { getAuthToken } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

type SaveDestinationButtonProps = {
  destinationId: string;
  destinationName: string;
};

export function SaveDestinationButton({
  destinationId,
  destinationName,
}: SaveDestinationButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isSaved, setIsSaved] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function checkSavedState() {
      const token = getAuthToken();

      if (!token) {
        setHasToken(false);
        setIsChecking(false);
        return;
      }

      setHasToken(true);

      try {
        const wishlist = await getMyWishlist(token);
        setIsSaved(
          wishlist.some((item) => item.destinationId === destinationId)
        );
      } catch {
        setIsSaved(false);
      } finally {
        setIsChecking(false);
      }
    }

    checkSavedState();
  }, [destinationId]);

  async function handleClick() {
    const token = getAuthToken();

    if (!token) {
      const queryString = searchParams.toString();
      const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;

      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSaved) {
        await deleteWishlistItem(token, destinationId);
        setIsSaved(false);
      } else {
        await saveWishlistItem(token, {
          destinationId,
          note: `À garder pour un futur voyage à ${destinationName}`,
        });
        setIsSaved(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Button
      type="button"
      variant={isSaved ? "default" : "outline"}
      size="lg"
      onClick={handleClick}
      disabled={isChecking || isSubmitting}
      className={
        isSaved
          ? "w-full rounded-xl bg-black text-white hover:bg-black/90 disabled:bg-black/70 disabled:text-white"
          : "w-full rounded-xl border-black/10 bg-white/80 text-foreground hover:bg-white"
      }
    >
      {isSaved ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          Sauvegardée
        </>
      ) : hasToken ? (
        <>
          <Bookmark className="mr-2 h-4 w-4" />
          Sauvegarder
        </>
      ) : (
        <>
          <LogIn className="mr-2 h-4 w-4" />
          Se connecter pour sauvegarder
        </>
      )}
    </Button>
  );
}
