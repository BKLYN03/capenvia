"use client";

import { AuthNav } from "@/components/public/auth-nav";
import { BrandLink } from "@/components/public/brand-link";
import { PublicNavLinks } from "@/components/public/public-nav-links";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <BrandLink />

        <PublicNavLinks />

        <div className="hidden lg:block">
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
