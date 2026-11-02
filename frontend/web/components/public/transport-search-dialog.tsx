"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getRecommendationSession, getTripIntent } from "@/lib/api/public";
import { DepartureCitySelector } from "@/app/(public)/trip-intent/_components/departure-city-selector";
import {
  buildTransportSearchUrl, isTransportSessionId, loadTransportDeparture, readTransportDeparture,
  ROME2RIO_HOME, TRANSPORT_COUNTRIES, transportCityLabel,
  type TransportDeparture, type TransportDestination,
} from "@/lib/transport-search";

type Props = {
  destination: TransportDestination;
  initialDeparture?: TransportDeparture;
  sessionId?: string | null;
};

export function TransportSearchDialog(props: Readonly<Props>) {
  const [open, setOpen] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" aria-label={`Chercher un transport pour ${props.destination.name}`}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
            width: "100%", minHeight: 44, padding: "10px 14px", border: "1px solid #927E9B",
            borderRadius: 8, background: "#FFFDFB", color: "#371847", font: "inherit", fontSize: 14,
            fontWeight: 600, cursor: "pointer", textAlign: "left" }}>
          Chercher un transport <span aria-hidden="true">→</span>
        </button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="ce-transport-dialog"
        style={{ width: 760, maxWidth: "calc(100vw - 48px)", maxHeight: "90vh", display: "flex",
          flexDirection: "column", gap: 0, padding: 0, overflow: "hidden", background: "#FFFBF6",
          color: "#371847", borderRadius: 20, zIndex: 60 }}
        onOpenAutoFocus={(event) => { event.preventDefault(); title.current?.focus({ preventScroll: true }); }}>
        {open && <TransportSearchForm {...props} titleRef={title}
          key={`${props.destination.id}:${props.sessionId ?? ""}:${props.initialDeparture?.city?.id ?? ""}:${props.initialDeparture?.countryCode ?? ""}`} />}
      </DialogContent>
    </Dialog>
  );
}

function TransportSearchForm({ destination, initialDeparture, sessionId, titleRef }: Readonly<Props & {
  titleRef: RefObject<HTMLHeadingElement | null>;
}>) {
  const initial = readTransportDeparture({ departureCountryCode: initialDeparture?.countryCode, departureCity: initialDeparture?.city });
  const canLoad = initialDeparture === undefined && isTransportSessionId(sessionId);
  const [countryCode, setCountryCode] = useState(initial.countryCode);
  const [city, setCity] = useState(initial.city);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "manual" | "unavailable">(
    canLoad ? "loading" : sessionId && initialDeparture === undefined ? "unavailable" : "ready",
  );
  const [attempt, setAttempt] = useState(0);
  const version = useRef(0);
  const countryId = useId();
  const noticeId = useId();

  useEffect(() => {
    if (!canLoad || !sessionId) return;
    const ticket = ++version.current;
    let live = true;
    const current = () => live && version.current === ticket;
    const timer = window.setTimeout(() => {
      if (current()) { version.current++; setStatus("unavailable"); }
    }, 10_000);
    loadTransportDeparture(sessionId, destination.id, {
      session: getRecommendationSession, intent: getTripIntent,
    }, current).then((departure) => {
      if (!current()) return;
      setCountryCode(departure.countryCode); setCity(departure.city); setStatus("ready");
    }).catch(() => { if (current()) setStatus("unavailable"); })
      .finally(() => window.clearTimeout(timer));
    return () => { live = false; window.clearTimeout(timer); };
  }, [canLoad, sessionId, destination.id, attempt]);

  const url = !pending && status !== "loading" ? buildTransportSearchUrl({ countryCode, city }, destination) : null;
  const missing = !countryCode ? "Choisissez un pays de départ."
    : !city || pending ? "Sélectionnez une ville dans les suggestions pour préparer le lien."
      : !url ? "Le lien direct ne peut pas être préparé avec ces lieux. Saisissez-les sur Rome2Rio." : "";
  function manual() {
    version.current++; setCountryCode(""); setCity(null); setPending(false); setStatus("manual");
  }
  return (
    <>
      <style>{STYLES}</style>
      <header className="ct-header">
        <div><p className="ct-eyebrow">Préparer le trajet</p>
          <DialogTitle ref={titleRef} tabIndex={-1} className="ct-title">Rejoindre {destination.name}</DialogTitle>
        </div>
        <DialogClose asChild><button type="button" className="ct-close" aria-label="Fermer la recherche de transport">×</button></DialogClose>
        <DialogDescription className="ct-description">Choisissez votre départ, puis consultez les options sur Rome2Rio.</DialogDescription>
      </header>
      <div className="ct-body">
        <p className="ct-notice">Ces choix servent uniquement à préparer le lien. Votre projet enregistré et ses scores ne changent pas.</p>
        {status === "loading" && <div role="status" className="ct-status">
          <p>Récupération de votre départ prévu…</p>
          <button type="button" className="ct-text-button" onClick={manual}>Choisir le départ moi-même</button>
        </div>}
        {status === "unavailable" && <div role="status" className="ct-status">
          <p>Le départ n’a pas pu être récupéré. Choisissez-le ici ; vos résultats restent disponibles.</p>
          {canLoad && <button type="button" className="ct-text-button" onClick={() => {
            version.current++; setCountryCode(""); setCity(null); setPending(false); setStatus("loading"); setAttempt((n) => n + 1);
          }}>Réessayer de récupérer mon départ</button>}
        </div>}
        <div className="ct-fields">
          <div className="ct-country"><label htmlFor={countryId}>Pays de départ</label>
            <select id={countryId} value={countryCode} disabled={status === "loading"} onChange={(event) => {
              setCountryCode(event.target.value); setCity(null); setPending(false);
            }}>
              <option value="">Choisir un pays</option>
              {Object.entries(TRANSPORT_COUNTRIES).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </div>
          <div className="ct-picker">
            {countryCode ? <DepartureCitySelector key={countryCode} countryCode={countryCode} value={city}
              onChange={setCity} onDraftChange={setPending} disabled={status === "loading"} transportOnly />
              : <p className="ct-muted">Choisissez d’abord le pays pour rechercher une ville.</p>}
          </div>
        </div>
        <div className="ct-route">
          <p><strong>Départ prévu</strong><span>{transportCityLabel(city) || "Ville à sélectionner"}</span></p>
          <span aria-hidden="true">→</span>
          <p><strong>Destination</strong><span>{[destination.name, destination.countryName].filter(Boolean).join(", ")}</span></p>
        </div>
        <section className="ct-dates"><h3>Dates et conditions à préciser sur Rome2Rio</h3>
          <p>Aucune date, aucun aéroport ni mode de transport n’est choisi automatiquement par CapEnvia.</p>
          <p>Les options du service tiers restent à vérifier : disponibilité, correspondances, horaires et tarifs. Le transport aller-retour reste exclu des budgets sur place affichés.</p>
        </section>
        <p id={noticeId} className="ct-muted">Le lien contient les noms des lieux, sans identifiant de votre recherche ni position GPS.
          Rome2Rio est un service tiers, avec ses propres conditions et cookies. Aucun résultat de transport n’est vérifié par CapEnvia.</p>
        {status !== "loading" && missing && <p role="status" className="ct-muted">{missing}</p>}
      </div>
      <footer className="ct-footer">
        <DialogClose asChild><button type="button" className="ct-button">Fermer</button></DialogClose>
        {url ? <a className="ct-button ct-primary" href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" aria-describedby={noticeId}>
          Voir les options sur Rome2Rio <span aria-hidden="true">↗</span><span className="ct-sr"> (nouvel onglet)</span>
        </a> : city && !pending && status !== "loading" ? <a className="ct-button" href={ROME2RIO_HOME}
          target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" aria-describedby={noticeId}>
          Ouvrir Rome2Rio sans préremplissage <span className="ct-sr"> (nouvel onglet)</span>
        </a> : <button type="button" className="ct-button ct-primary" disabled>Voir les options sur Rome2Rio</button>}
      </footer>
    </>
  );
}

const STYLES = `
.ce-transport-dialog{font-family:var(--font-inter,Arial,sans-serif);font-size:14px;line-height:1.55}
.ce-transport-dialog *{box-sizing:border-box}.ce-transport-dialog p,.ce-transport-dialog h3{margin:0}
.ce-transport-dialog button,.ce-transport-dialog select,.ce-transport-dialog input{font:inherit}
.ct-header{display:grid;grid-template-columns:1fr auto;gap:10px 20px;padding:24px 28px;border-bottom:1px solid #E5DBE9;flex-shrink:0}
.ct-eyebrow,.ct-muted{color:#68576F}.ct-eyebrow{font-weight:600;margin-bottom:6px!important}
.ct-title{font-family:var(--font-playfair,Georgia,serif)!important;margin:0!important;font-size:30px!important;line-height:1.2!important;font-weight:600!important}
.ct-description{grid-column:1/-1;color:#68576F!important;font-size:14px!important;line-height:1.5!important}
.ct-close{width:44px;height:44px;border:1px solid #CDBFD4;border-radius:50%;background:white;font-size:24px!important;cursor:pointer}
.ct-body{display:grid;gap:20px;min-height:0;overflow:auto;overscroll-behavior:contain;padding:24px 28px}
.ct-notice,.ct-status{padding:12px 16px;background:#F3ECF8;border-radius:10px}.ct-status{display:grid;gap:8px}
.ct-fields{display:grid;grid-template-columns:180px minmax(0,1fr);gap:20px;align-items:start;min-height:150px}
.ct-country{display:grid;gap:8px}.ct-country label{font-weight:500}.ct-country select{height:44px;width:100%;border:1px solid #927E9B;border-radius:12px;padding:0 10px;background:white}
.ct-picker{min-width:0}.ct-picker>div{margin-top:0;max-width:none}
.ct-route{display:flex;align-items:center;gap:20px;padding:16px;border:1px solid #E5DBE9;border-radius:12px;background:white}
.ct-route>p{flex:1;min-width:0;display:grid;gap:4px;overflow-wrap:anywhere}.ct-route strong{font-size:12px;color:#68576F}
.ct-dates{display:grid;gap:8px}.ct-dates h3{font-size:16px;font-weight:600}
.ct-footer{display:flex;gap:12px;justify-content:flex-end;padding:16px 28px;border-top:1px solid #E5DBE9;flex-shrink:0}
.ct-button{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:10px;border:1px solid #927E9B;border-radius:8px;padding:10px 16px;background:white;color:#371847;text-decoration:none;font-weight:600;cursor:pointer}
.ct-primary{background:#371847;color:white;border-color:#371847}.ct-button:disabled{opacity:.5;cursor:not-allowed}
.ct-text-button{justify-self:start;padding:0;border:0;background:transparent;text-decoration:underline;cursor:pointer;color:#371847}
.ce-transport-dialog :focus-visible{outline:2px solid #7843CF;outline-offset:3px}
.ct-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:640px){.ct-fields{grid-template-columns:1fr}.ct-header,.ct-body{padding:20px}.ct-footer{padding:16px;flex-wrap:wrap}.ct-route{flex-wrap:wrap}}
`;
