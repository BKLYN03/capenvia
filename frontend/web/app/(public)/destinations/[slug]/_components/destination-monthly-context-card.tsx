import { CloudSun, Droplets, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PublicMonthlyContext } from "@/lib/api/public";
import { cn } from "@/lib/utils";

type DestinationMonthlyContextCardProps = {
  destinationName: string;
  context: PublicMonthlyContext[];
};

const MONTH_LABELS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Juin",
  "Juil",
  "Août",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];

function formatTemperature(value: number | null) {
  if (value === null) {
    return "-";
  }

  return `${Math.round(value)}°C`;
}

function formatPrecipitation(value: number | null) {
  if (value === null) {
    return "-";
  }

  return `${Math.round(value)} mm`;
}

function formatCrowdLevel(level: string | null) {
  return (
    {
      low: "Faible",
      medium: "Modérée",
      high: "Forte",
    }[level ?? ""] ?? "-"
  );
}

function formatSafetyLevel(level: string | null) {
  return (
    {
      safe: "Sûr",
      caution: "Vigilance",
      avoid: "À éviter",
    }[level ?? ""] ?? "-"
  );
}

function crowdTone(level: string | null) {
  if (level === "low") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700";
  }

  if (level === "high") {
    return "border-amber-500/20 bg-amber-500/10 text-amber-700";
  }

  return "border-sky-500/20 bg-sky-500/10 text-sky-700";
}

function safetyTone(level: string | null) {
  if (level === "safe") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700";
  }

  if (level === "avoid") {
    return "border-rose-500/20 bg-rose-500/10 text-rose-700";
  }

  return "border-amber-500/20 bg-amber-500/10 text-amber-700";
}

function pickSummaryMonth(context: PublicMonthlyContext[]) {
  const currentMonth = new Date().getMonth() + 1;

  return (
    context.find((item) => item.month === currentMonth) ??
    context.find((item) => item.month === 10) ??
    context[0]
  );
}

function buildSummary(destinationName: string, context: PublicMonthlyContext[]) {
  const monthContext = pickSummaryMonth(context);

  if (!monthContext) {
    return null;
  }

  const monthLabel = MONTH_LABELS[monthContext.month - 1]?.toLowerCase();
  const temperature = formatTemperature(monthContext.climateAvgTempC);
  const crowd = formatCrowdLevel(monthContext.crowdLevel).toLowerCase();
  const safety = formatSafetyLevel(monthContext.safetyLevel).toLowerCase();

  return `En ${monthLabel}, ${destinationName} affiche environ ${temperature}, une affluence ${crowd} et un niveau de sécurité ${safety}.`;
}

export function DestinationMonthlyContextCard({
  destinationName,
  context,
}: DestinationMonthlyContextCardProps) {
  if (context.length === 0) {
    return null;
  }

  const sortedContext = [...context].sort((a, b) => a.month - b.month);
  const summary = buildSummary(destinationName, sortedContext);

  return (
    <Card className="mt-12 border-white/70 bg-white/90 shadow-sm backdrop-blur-md">
      <CardHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle className="font-display text-3xl">
              Le contexte mois par mois
            </CardTitle>

            <div className="mt-3 max-w-3xl space-y-2 text-sm leading-6 text-muted-foreground">
              {summary && <p>{summary}</p>}

              <p>
                Ces données servent à comparer les périodes de voyage. Elles restent
                indicatives et doivent être vérifiées avant un départ, surtout pour la
                météo, la sécurité ou les conditions locales.
              </p>
            </div>
          </div>

          <Badge variant="secondary" className="w-fit">
            Contexte indicatif
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sortedContext.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border bg-white/70 p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">
                  {MONTH_LABELS[item.month - 1] ?? `Mois ${item.month}`}
                </p>

                <div className="flex items-center gap-1 text-sm font-medium">
                  <CloudSun className="h-4 w-4 text-amber-500" />
                  {formatTemperature(item.climateAvgTempC)}
                </div>
              </div>

              <div className="mt-4 grid gap-2 text-sm">
                <div className="flex items-center justify-between gap-3 text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-sky-500" />
                    Pluie
                  </span>
                  <span className="font-medium text-foreground">
                    {formatPrecipitation(item.climatePrecipitationMm)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    Affluence
                  </span>

                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-medium",
                      crowdTone(item.crowdLevel)
                    )}
                  >
                    {formatCrowdLevel(item.crowdLevel)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    Sécurité
                  </span>

                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-medium",
                      safetyTone(item.safetyLevel)
                    )}
                  >
                    {formatSafetyLevel(item.safetyLevel)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
