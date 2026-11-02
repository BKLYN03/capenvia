"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AuthNav } from "@/components/public/auth-nav";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const navItems = [
  {
    label: "Destinations",
    href: "/destinations",
    isActive: (pathname: string) =>
      pathname === "/destinations" ||
      pathname.startsWith("/destinations/"),
  },
  {
    label: "Trouver où partir",
    href: "/trip-intent",
    isActive: (pathname: string) =>
      pathname === "/trip-intent" ||
      pathname.startsWith("/trip-intent/") ||
      pathname === "/recommendations" ||
      pathname.startsWith("/recommendations/"),
  },
  {
    label: "Découvrir CapEnvia",
    href: "/capenvia",
    isActive: (pathname: string) =>
      pathname === "/capenvia" ||
      pathname.startsWith("/capenvia/"),
  },
  {
    label: "Guides",
    href: "/guides",
    isActive: (pathname: string) =>
      pathname === "/guides" ||
      pathname.startsWith("/guides/"),
  },
];

export function PublicNavLinks() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };

    desktop.addEventListener("change", closeOnDesktop);

    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, []);

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="hidden items-center gap-2 text-sm lg:flex"
      >
        {navItems.map((item) => {
          const active = item.isActive(pathname);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "inline-flex min-h-11 shrink-0 whitespace-nowrap items-center rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground shadow-sm transition"
                  : "inline-flex min-h-11 shrink-0 whitespace-nowrap items-center rounded-full px-4 py-2 text-muted-foreground transition hover:bg-white/60 hover:text-foreground"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 gap-2 rounded-full bg-white/70 px-3 lg:hidden"
            aria-label={
              menuOpen
                ? "Fermer le menu principal"
                : "Ouvrir le menu principal"
            }
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            Menu
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          sideOffset={12}
          collisionPadding={16}
          aria-label="Menu principal"
          className="capenvia-light-surface max-h-[var(--radix-popover-content-available-height)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-border/70 p-3 motion-reduce:animate-none! motion-reduce:transition-none! lg:hidden"
        >
          <nav
            aria-label="Navigation principale mobile"
            className="grid gap-1"
          >
            {navItems.map((item) => {
              const active = item.isActive(pathname);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={
                    active
                      ? "flex min-h-11 items-center rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      : "flex min-h-11 items-center rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div
            className="mt-2 border-t border-border/70 pt-3"
            onClickCapture={(event) => {
              const target = event.target;

              if (target instanceof Element && target.closest("a")) {
                setMenuOpen(false);
              }
            }}
          >
            <AuthNav />
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
