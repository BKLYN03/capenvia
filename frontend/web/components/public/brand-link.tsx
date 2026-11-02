"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getMe } from "@/lib/api/auth";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";

export function BrandLink() {
  const [href, setHref] = useState("/");

  useEffect(() => {
    async function resolveHref() {
      const token = getAuthToken();

      if (!token) {
        setHref("/");
        return;
      }

      try {
        await getMe(token);
        // setHref("/me");
        // setHref("/destinations");
        setHref("/");
      } catch {
        clearAuthToken();
        setHref("/");
      }
    }

    resolveHref();
  }, []);

  return (
    <Link
      href={href}
      aria-label="CapEnvia, accueil"
      className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <Image
        src="/brand/eclaireur.svg"
        alt=""
        aria-hidden="true"
        width={40}
        height={40}
        priority
        className="h-10 w-10 shrink-0 object-contain"
      />
      <div className="min-w-0">
        <p className="font-display text-xl font-semibold leading-none">CapEnvia</p>
        <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
          Vos envies donnent le cap.
        </p>
      </div>
    </Link>
  );
}
