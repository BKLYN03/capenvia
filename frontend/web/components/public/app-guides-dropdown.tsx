"use client";

import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  Clock,
  ListChecks,
  MessageCircleHeart,
  ShieldAlert,
  Tags,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppGuidesDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="rounded-xl bg-white/70">
          Explorer les guides
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuItem asChild>
          <Link href="/guides/tags" className="cursor-pointer">
            <Tags className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Tags</span>
              <span className="text-xs text-muted-foreground">
                Comprendre les envies utilisées dans le matching
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem asChild>
          <Link href="/guides/score-de-match" className="cursor-pointer">
            <BarChart3 className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Score de match</span>
              <span className="text-xs text-muted-foreground">
                Lire les scores et les raisons
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem asChild>
          <Link href="/guides/budget" className="cursor-pointer">
            <Wallet className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Budget sur place</span>
              <span className="text-xs text-muted-foreground">
                Lire les estimations et les niveaux de budget
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem asChild>
          <Link href="/guides/periode-et-duree" className="cursor-pointer">
            <Clock className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Période et durée</span>
              <span className="text-xs text-muted-foreground">
                Comprendre leur effet sur les recommandations
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem asChild>
          <Link href="/guides/preuves-voyageurs" className="cursor-pointer">
            <MessageCircleHeart className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Preuves voyageurs</span>
              <span className="text-xs text-muted-foreground">
                Lire les signaux issus des avis
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem asChild>
          <Link href="/guides/shortlist-et-comparateur" className="cursor-pointer">
            <ListChecks className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Shortlist et comparateur</span>
              <span className="text-xs text-muted-foreground">
                Décider entre plusieurs destinations
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/guides/limites" className="cursor-pointer">
            <ShieldAlert className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Limites de l’application</span>
              <span className="text-xs text-muted-foreground">
                Comprendre ce que CapEnvia ne remplace pas
              </span>
            </div>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/guides" className="cursor-pointer">
            <BookOpen className="mr-2 h-4 w-4" />
            <div className="flex flex-col">
              <span>Tous les guides</span>
            </div>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
