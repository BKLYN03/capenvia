import type { ReactNode } from "react";
import Image from "next/image";

export type GuideTopic =
  | "index"
  | "tags"
  | "score-de-match"
  | "budget"
  | "periode-et-duree"
  | "preuves-voyageurs"
  | "shortlist-et-comparateur"
  | "limites";

export function GuideIllustration({
  topic,
  priority = false,
  compact = false,
}: {
  topic: GuideTopic;
  priority?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "guide-illustration guide-illustration-compact"
          : "guide-illustration"
      }
      aria-hidden="true"
    >
      <Image
        src={`/images/guides/${topic}.webp`}
        alt=""
        width={498}
        height={498}
        sizes={
          compact
            ? "(min-width: 640px) 152px, 100px"
            : "(min-width: 1024px) 400px, (min-width: 640px) 320px, 260px"
        }
        priority={priority}
      />
    </div>
  );
}

export function GuideLayout({ children }: { children: ReactNode }) {
  return (
    <main className="capenvia-guide">
      <style>{guideStyles}</style>
      {children}
    </main>
  );
}

// Scoped to the guides: no changes to the public layout, global CSS or other pages.
const guideStyles = `
.capenvia-guide { min-height:100vh; color:#371847; font:16px/1.6 var(--font-inter,Arial),sans-serif; overflow-wrap:anywhere; }
.capenvia-guide *, .capenvia-guide *::before, .capenvia-guide *::after { box-sizing:border-box; }
.capenvia-guide .guide-container { width:100%; max-width:1200px; margin-inline:auto; padding:32px 24px 64px; }
.capenvia-guide h1,.capenvia-guide h2,.capenvia-guide h3 { font-family:var(--font-playfair,Georgia),serif; font-weight:600; letter-spacing:-.025em; }
.capenvia-guide h1 { margin:0; font-size:clamp(36px,4.2vw,54px); line-height:1.12; text-wrap:balance; }
.capenvia-guide h2 { font-size:clamp(26px,2.5vw,32px); line-height:1.2; text-wrap:balance; }
.capenvia-guide h3 { font-size:24px; line-height:1.25; }
.capenvia-guide p, .capenvia-guide li { font-size:16px; line-height:1.65; }
.capenvia-guide .text-muted-foreground { color:#68576F; }
.capenvia-guide [class~="text-xs"] { font-size:14px; }
.capenvia-guide [class~="rounded-[2rem]"] { border-radius:16px; }
.capenvia-guide [class~="border-white/70"] { border-color:#DDD0E0; }
.capenvia-guide [class~="bg-white/75"] { background:#FFFFFF; backdrop-filter:none; box-shadow:none; }
.capenvia-guide [class~="bg-white/70"] { background:#FFFFFF; }
.capenvia-guide .bg-black { background:#371847; }
.capenvia-guide .text-black { color:#371847; }
.capenvia-guide [class~="text-white/60"], .capenvia-guide [class~="text-white/70"] { color:#F3EAF6; }
.capenvia-guide [class~="bg-black"] p { color:#F3EAF6; }
.capenvia-guide [class~="bg-black"] h2, .capenvia-guide [class~="bg-black"] h3 { color:#FFFFFF; }
.capenvia-guide [data-slot="badge"] { height:auto; min-height:26px; max-width:100%; padding:4px 10px; font-size:14px; line-height:1.4; white-space:normal; overflow-wrap:anywhere; }
.capenvia-guide [data-slot="button"] { min-height:44px; height:auto; padding:11px 16px; gap:8px; font-size:14px; line-height:1.45; white-space:normal; text-align:center; }
.capenvia-guide a:focus-visible { outline:3px solid #7843CF; outline-offset:4px; }
.capenvia-guide svg { flex-shrink:0; }
.capenvia-guide .guide-hero { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(0,1fr); align-items:center; gap:40px; margin-bottom:32px; }
.capenvia-guide .guide-hero-copy { min-width:0; }
.capenvia-guide .guide-hero-copy > p { max-width:65ch; }
.capenvia-guide .guide-hero-copy > [data-slot="badge"] { display:inline-flex; margin-bottom:16px; }
.capenvia-guide .guide-hero-copy > h1 { margin-top:0; }
.capenvia-guide .guide-hero-copy > div:last-child { flex-wrap:wrap; }
.capenvia-guide .guide-illustration { width:100%; max-width:400px; margin-inline:auto; overflow:hidden; border-radius:16px; }
.capenvia-guide .guide-illustration img { display:block; width:100%; height:auto; aspect-ratio:1; object-fit:contain; }
.capenvia-guide .guide-key-point { display:grid; grid-template-columns:44px minmax(0,1fr) minmax(220px,.68fr); align-items:start; gap:20px; margin:0 0 40px; padding:24px; border:1px solid #DDD0E0; border-radius:16px; background:#FFFFFF; }
.capenvia-guide .guide-key-point-simple { grid-template-columns:44px minmax(0,1fr); }
.capenvia-guide .guide-key-point-icon { display:flex; align-items:center; justify-content:center; width:44px; height:44px; border-radius:12px; color:#371847; background:#EEE4F9; }
.capenvia-guide .guide-key-point-body h2 { margin:0; font-size:26px; }
.capenvia-guide .guide-key-point-body p { margin:12px 0 0; }
.capenvia-guide .guide-key-point-example { padding:16px 20px; border-radius:12px; background:#F5EFF8; color:#371847; }
.capenvia-guide .guide-key-point-example > p { margin:0; }
.capenvia-guide .guide-key-point-example > p:first-child { color:#68576F; font-size:14px; }
.capenvia-guide .guide-key-point-example > p:nth-child(2) { margin-top:8px; font-family:var(--font-playfair,Georgia),serif; font-size:26px; font-weight:600; line-height:1.2; }
.capenvia-guide .guide-key-point-example > p:last-child { margin-top:8px; font-size:14px; color:#68576F; }
.capenvia-guide .guide-directory { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:20px; }
.capenvia-guide .guide-directory > a { display:block; min-width:0; color:inherit; text-decoration:none; border-radius:16px; }
.capenvia-guide .guide-directory-card { display:grid; grid-template-columns:minmax(0,1fr) 152px; align-items:center; gap:20px; height:100%; padding:24px; border:1px solid #DDD0E0; border-radius:16px; background:#FFFFFF; transition:border-color 160ms ease,box-shadow 160ms ease; }
.capenvia-guide .guide-directory > a:hover .guide-directory-card { border-color:#927E9B; box-shadow:0 4px 12px #3718470A; }
.capenvia-guide .guide-directory-copy { display:flex; flex-direction:column; min-width:0; height:100%; }
.capenvia-guide .guide-directory-label { display:flex; align-items:center; gap:8px; color:#68576F; font-size:14px; }
.capenvia-guide .guide-directory-label svg { width:18px; height:18px; }
.capenvia-guide .guide-directory-card h2 { margin:12px 0 0; font-size:26px; }
.capenvia-guide .guide-directory-card p { margin:12px 0 0; color:#68576F; }
.capenvia-guide .guide-directory-action { display:inline-flex; align-items:center; gap:10px; margin-top:auto; padding-top:20px; font-size:14px; font-weight:600; }
.capenvia-guide .guide-directory-action svg { width:16px; height:16px; }
.capenvia-guide .guide-illustration-compact { width:152px; border-radius:12px; }
.capenvia-guide .guide-directory > a:last-child:nth-child(odd) { grid-column:1/-1; }
.capenvia-guide .guide-directory > a:last-child:nth-child(odd) .guide-directory-card { grid-template-columns:minmax(0,1fr) 152px; }
.capenvia-guide .guide-directory > a:last-child:nth-child(odd) p { max-width:65ch; }
.capenvia-guide .guide-cta { margin-top:40px; padding:32px; display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:32px; border-radius:16px; background:#371847; color:#FFFFFF; }
.capenvia-guide .guide-cta h2 { margin:12px 0 0; max-width:760px; }
.capenvia-guide .guide-cta p { margin:16px 0 0; color:#F3EAF6; max-width:70ch; }
.capenvia-guide .guide-cta .guide-cta-eyebrow { margin:0; font-size:14px; }
.capenvia-guide .guide-cta a { display:inline-flex; align-items:center; justify-content:center; gap:10px; min-height:48px; padding:12px 20px; border:1px solid #FFFFFF; border-radius:10px; background:#FFFFFF; color:#371847; font-size:14px; line-height:1.5; font-weight:600; text-align:center; text-decoration:none; }
.capenvia-guide .guide-cta a:hover { background:#EEE4F9; }
.capenvia-guide .guide-cta a svg { width:18px; height:18px; }
@media (min-width:1024px) { .capenvia-guide .guide-container { padding-inline:32px; } }
@media (max-width:1023px) {
 .capenvia-guide .guide-hero { grid-template-columns:minmax(0,1.3fr) minmax(0,1fr); gap:24px; }
 .capenvia-guide .guide-key-point { grid-template-columns:44px minmax(0,1fr); }
 .capenvia-guide .guide-key-point-example { grid-column:2; }
 .capenvia-guide .guide-directory-card { grid-template-columns:minmax(0,1fr) 100px; gap:16px; padding:20px; }
 .capenvia-guide .guide-illustration-compact { width:100px; }
 .capenvia-guide .guide-cta { grid-template-columns:1fr; gap:24px; }
 .capenvia-guide .guide-cta > a { justify-self:start; }
}
@media (max-width:767px) {
 .capenvia-guide .guide-container { padding:24px 20px 48px; }
 .capenvia-guide .guide-hero { grid-template-columns:minmax(0,1fr); gap:24px; margin-bottom:24px; }
 .capenvia-guide .guide-hero > .guide-illustration { max-width:260px; }
 .capenvia-guide .guide-key-point { padding:20px; gap:16px; margin-bottom:32px; }
 .capenvia-guide .guide-key-point-body h2 { font-size:24px; }
 .capenvia-guide .guide-key-point-example { grid-column:1/-1; }
 .capenvia-guide .guide-directory { grid-template-columns:minmax(0,1fr); gap:16px; }
 .capenvia-guide .guide-directory > a:last-child:nth-child(odd) { grid-column:auto; }
 .capenvia-guide .guide-directory > a:last-child:nth-child(odd) .guide-directory-card { grid-template-columns:minmax(0,1fr) 100px; }
 .capenvia-guide .guide-directory-card h2 { font-size:24px; }
 .capenvia-guide .guide-directory-card p { grid-column:1/-1; }
 .capenvia-guide .guide-cta { padding:24px; }
 .capenvia-guide .guide-cta > a { justify-self:stretch; }
 .capenvia-guide [class~="p-8"] { padding:24px; }
}
@media (max-width:420px) {
 .capenvia-guide .guide-directory-card { grid-template-columns:minmax(0,1fr) 84px!important; gap:12px; padding:20px; }
 .capenvia-guide .guide-directory-card .guide-illustration-compact { width:84px; }
 .capenvia-guide .guide-directory-card h2 { font-size:23px; overflow-wrap:anywhere; }
}
@media (prefers-reduced-motion:reduce) { .capenvia-guide *, .capenvia-guide *::before, .capenvia-guide *::after { scroll-behavior:auto!important; transition:none!important; animation:none!important; } }
`;
