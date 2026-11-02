"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type RecommendationDetailsDialogProps = {
  destinationName: string;
  countryName: string;
  score: number;
  scoreLabel: string;
  destinationHref: string;
  children: ReactNode;
};

export function RecommendationDetailsDialog({
  destinationName,
  countryName,
  score,
  scoreLabel,
  destinationHref,
  children,
}: Readonly<RecommendationDetailsDialogProps>) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="ce-result-details-trigger"
          aria-label={`Pourquoi cette destination ? ${destinationName}`}
        >
          Pourquoi cette destination ?
          <span aria-hidden="true">↗</span>
        </button>
      </DialogTrigger>

      <DialogContent
        className="ce-match-dialog"
        showCloseButton={false}
        style={{
          width: 960,
          maxWidth: "calc(100vw - 64px)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          gap: 0,
          padding: 0,
          overflow: "hidden",
          background: "#FFFBF6",
          color: "#371847",
          borderRadius: 20,
          zIndex: 60,
        }}
        onOpenAutoFocus={(event) => {
          // Long, structured content: start at its heading, not the footer.
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
        }}
      >
        <style>{DETAILS_STYLES}</style>
        <header className="ce-match-header">
          <div className="ce-match-heading">
            <p className="ce-match-eyebrow">Comprendre ce match</p>
            <DialogTitle ref={titleRef} tabIndex={-1} className="ce-match-title">
              {destinationName}
            </DialogTitle>
            <p className="ce-match-country">{countryName}</p>
          </div>
          <div className="ce-match-score" aria-label={`Score comparatif : ${score} sur 100. ${scoreLabel}`}>
            <p><strong>{score}</strong><span>/100</span></p>
            <p>{scoreLabel}</p>
          </div>
          <DialogClose asChild>
            <button type="button" className="ce-match-close" aria-label="Fermer le détail">
              <span aria-hidden="true">×</span>
            </button>
          </DialogClose>
          <DialogDescription className="ce-match-description">
            Tous les éléments disponibles pour comprendre cette destination dans votre sélection.
          </DialogDescription>
        </header>

        <div className="ce-match-body" tabIndex={0} role="region" aria-label="Détails du match">
          {children}
        </div>

        <footer className="ce-match-footer">
          <DialogClose asChild>
            <button type="button" className="ce-match-button">Fermer</button>
          </DialogClose>
          <DialogClose asChild>
            <Link href={destinationHref} className="ce-match-button ce-match-explore">
              Explorer {destinationName}<span aria-hidden="true">→</span>
            </Link>
          </DialogClose>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

// Portal content sits outside .ce-results: keep its presentation self-contained.
const DETAILS_STYLES = `
.ce-match-dialog{font:16px/1.5 var(--font-inter,Arial),sans-serif;border:1px solid #CDBFD4;box-shadow:0 24px 80px #37184730}
.ce-match-dialog *{box-sizing:border-box}
.ce-match-dialog :is(h2,h3,h4,p){margin:0}
.ce-match-dialog button{font:inherit;color:inherit;cursor:pointer}
.ce-match-dialog a{color:inherit;text-decoration:none}
.ce-match-header{flex-shrink:0;display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:8px 20px;padding:24px 28px 20px;border-bottom:1px solid #E5DBE9;background:#FFF8EF}
.ce-match-eyebrow{font-size:13px;font-weight:600;color:#68576F}
.ce-match-title{font-family:var(--font-playfair,Georgia),serif!important;font-size:34px!important;font-weight:600!important;line-height:1.15!important;overflow-wrap:anywhere;margin:4px 0!important;outline:none}
.ce-match-country{font-size:14px;color:#68576F}
.ce-match-score{text-align:right;align-self:center;font-size:14px;color:#68576F}
.ce-match-score strong{font-size:32px;color:#371847;letter-spacing:-.03em}
.ce-match-score span{color:#371847;margin-left:2px}
.ce-match-close{width:44px;height:44px;display:grid;place-items:center;border:1px solid #CDBFD4;border-radius:50%;background:#FFFEFF;color:#371847}
.ce-match-close span{font-size:28px;line-height:1}
.ce-match-description{grid-column:1/-1;font-size:14px!important;color:#68576F!important;line-height:1.5!important;max-width:700px}
.ce-match-body{min-height:0;flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;display:grid;gap:20px;padding:24px 28px;scrollbar-gutter:stable}
.ce-match-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}
.ce-match-panel{min-width:0;padding:20px;border:1px solid #E5DBE9;border-radius:12px;background:#FFFEFF;overflow-wrap:anywhere}
.ce-match-reserves{border-color:#F4D4AB;background:#FFF4E6;color:#663916}
.ce-match-context{display:grid;gap:8px}
.ce-match-context>div{display:grid;gap:6px;margin-top:6px}
.ce-match-dialog .ce-label{font-size:16px;font-weight:600;margin-bottom:10px!important;line-height:1.4}
.ce-match-dialog .ce-small{font-size:14px;line-height:1.55}
.ce-match-dialog .ce-muted{color:#68576F}
.ce-match-dialog .ce-reasons{list-style:disc;padding-left:18px;margin:12px 0 0;font-size:14px;line-height:1.6}
.ce-match-dialog .ce-reasons li+li{margin-top:8px}
.ce-match-dialog .ce-tags{display:flex;flex-wrap:wrap;gap:6px}
.ce-match-dialog .ce-tag{display:inline-flex;align-items:center;background:#EEE4F9;border:1px solid transparent;border-radius:999px;padding:3px 10px;font-size:14px;line-height:1.4}
.ce-match-dialog .ce-tag-outline{background:transparent;border-color:#CABBD2}
.ce-match-dialog .ce-metrics{margin:0 0 12px;font-size:14px}
.ce-match-dialog .ce-metrics>div{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:10px 0;border-bottom:1px solid #E8E0EC}
.ce-match-dialog .ce-metrics dd{margin:0;white-space:nowrap;font-weight:600}
.ce-match-indicators>section:only-child{grid-column:1/-1}
.ce-match-dialog .ce-embedded-actions :is(button,a){min-height:40px;height:auto;font-size:14px;white-space:normal}
.ce-match-footer{flex-shrink:0;display:flex;align-items:center;justify-content:flex-end;gap:12px;padding:16px 28px;border-top:1px solid #E5DBE9;background:#FFFBF6}
.ce-match-button{display:inline-flex;align-items:center;justify-content:center;gap:20px;min-height:44px;padding:10px 18px;border:1px solid #927E9B;border-radius:8px;background:#FFFEFF;font-size:14px!important;font-weight:600!important;text-align:center}
.ce-match-dialog .ce-match-explore{background:#371847;color:#fff;border-color:#371847}
.ce-match-close:hover,.ce-match-button:hover{background:#F0E8F7}
.ce-match-dialog .ce-match-explore:hover{background:#512364}
.ce-match-dialog :is(a,button,[tabindex="0"]):focus-visible{outline:3px solid #7843CF;outline-offset:3px}
`;
