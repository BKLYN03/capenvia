"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { getDepartureCities, type DepartureCity } from "@/lib/api/public";

type Props = {
  countryCode: string;
  value: DepartureCity | null;
  onChange: (city: DepartureCity | null) => void;
  onDraftChange: (pending: boolean) => void;
  disabled?: boolean;
  transportOnly?: boolean;
};

export function DepartureCitySelector({ countryCode, value, onChange, onDraftChange, disabled = false, transportOnly = false }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  const request = useRef<AbortController | null>(null);
  const [query, setQuery] = useState(value?.name ?? "");
  const [items, setItems] = useState<DepartureCity[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<"idle" | "waiting" | "loading" | "ready" | "error">("idle");
  const [retry, setRetry] = useState(0);
  const selectedId = value?.id;

  useEffect(() => {
    const ticket = ++version.current;
    if (!open || disabled || selectedId !== undefined || query.trim().length < 2) return;
    let live = true;
    const controller = new AbortController();
    request.current = controller;
    const timer = window.setTimeout(async () => {
      if (!live || version.current !== ticket) return;
      setStatus("loading");
      try {
        const cities = await getDepartureCities(countryCode, query.trim(), controller.signal);
        if (!live || controller.signal.aborted || version.current !== ticket) return;
        setItems(cities);
        setActive(-1);
        setStatus("ready");
      } catch {
        if (!live || controller.signal.aborted || version.current !== ticket) return;
        setItems([]);
        setStatus("error");
      }
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [countryCode, query, open, selectedId, disabled, retry]);

  function cancel() {
    version.current++;
    request.current?.abort();
  }

  function close() {
    cancel();
    setOpen(false);
    setItems([]);
    setActive(-1);
    setStatus("idle");
  }

  function choose(city: DepartureCity) {
    close();
    setQuery(city.name);
    onChange(city);
    onDraftChange(false);
  }

  function clear() {
    close();
    setQuery("");
    onChange(null);
    onDraftChange(false);
    input.current?.focus();
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (open) event.preventDefault();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (items.length) setActive((current) => event.key === "ArrowDown"
        ? (current + 1) % items.length
        : (current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (open && active >= 0 && items[active]) choose(items[active]);
    }
  }

  const expanded = open && !disabled && !value && items.length > 0;
  let message = transportOnly
    ? "Saisissez au moins deux caractères, puis sélectionnez la ville nécessaire à cette recherche de transport."
    : "Facultatif : saisissez au moins deux caractères, puis choisissez une suggestion.";
  if (value) message = `Ville sélectionnée : ${value.name}${value.regionName ? ` · ${value.regionName}` : ""}.`;
  else if (query.trim()) {
    if (!open) message = transportOnly ? "Cette saisie n’est pas sélectionnée. Choisissez une suggestion." : "Cette saisie n’est pas sélectionnée. Choisissez une suggestion ou continuez sans ville.";
    else if (query.trim().length < 2) message = "Saisissez au moins deux caractères.";
    else if (status === "waiting" || status === "loading") message = "Recherche des villes…";
    else if (status === "error") message = transportOnly ? "La recherche est indisponible. Réessayez ou changez de pays." : "La recherche est indisponible. Réessayez ou continuez avec le pays uniquement.";
    else if (status === "ready") message = items.length
      ? `${items.length} suggestion(s). Utilisez les flèches puis Entrée, ou cliquez sur une ville.`
      : transportOnly ? "Aucune ville proposée dans le pays sélectionné. Essayez une autre orthographe." : "Aucune ville proposée dans le pays sélectionné. Essayez une autre orthographe ou continuez sans ville.";
  }

  return (
    <div className="mt-5 max-w-md space-y-2" onBlur={(event) => {
      if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <label htmlFor={id} className="block text-sm font-medium">Ville de départ <span className="font-normal text-muted-foreground">{transportOnly ? "· nécessaire pour le transport" : "· facultatif"}</span></label>
      <div className="relative">
        <input
          ref={input} id={id} type="text" role="combobox" autoComplete="off"
          maxLength={80} disabled={disabled} value={query}
          aria-autocomplete="list" aria-expanded={expanded}
          aria-controls={expanded ? `${id}-list` : undefined}
          aria-activedescendant={expanded && active >= 0 ? `${id}-option-${active}` : undefined}
          aria-describedby={`${id}-status ${id}-note`}
          placeholder="Rechercher une ville dans ce pays"
          className="h-11 w-full rounded-xl border border-input bg-white px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
          onFocus={() => {
            if (!value) {
              setOpen(true);
              if (query.trim().length >= 2) setStatus("waiting");
            }
          }}
          onChange={(event) => {
            cancel();
            const text = event.target.value;
            setQuery(text);
            setItems([]);
            setActive(-1);
            setOpen(true);
            setStatus(text.trim().length >= 2 ? "waiting" : "idle");
            onChange(null);
            onDraftChange(text.trim().length > 0);
          }}
          onKeyDown={keyDown}
        />
        {expanded && (
          <div id={`${id}-list`} role="listbox" aria-label="Villes proposées" className="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg">
            {items.map((city, index) => (
              <button
                key={city.id} id={`${id}-option-${index}`} type="button" role="option"
                tabIndex={-1} aria-selected={active === index}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${active === index ? "bg-secondary" : "hover:bg-secondary/60"}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)} onClick={() => choose(city)}
              >
                <span className="block font-medium">{city.name}</span>
                <span className="block text-xs text-muted-foreground">{city.regionName ?? city.countryCode}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p id={`${id}-status`} role="status" aria-live="polite" className="text-sm leading-5 text-muted-foreground">{message}</p>
      <div className="flex flex-wrap gap-3">
        {status === "error" && open && (
          <button type="button" disabled={disabled} className="text-sm underline underline-offset-4" onClick={() => { setStatus("waiting"); setRetry((n) => n + 1); }}>Réessayer la recherche</button>
        )}
        {(value || query.trim()) && (
          <button type="button" disabled={disabled} className="text-sm underline underline-offset-4" onClick={clear}>{value ? "Retirer la ville" : transportOnly ? "Effacer la saisie" : "Continuer avec le pays uniquement"}</button>
        )}
      </div>
      <p id={`${id}-note`} className="text-xs leading-5 text-muted-foreground">{transportOnly ? "Le départ choisi ici prépare uniquement le lien de transport. Votre projet enregistré n’est pas modifié et votre position actuelle n’est pas utilisée." : "La ville sélectionnée sera conservée avec votre recherche. Elle ne calcule pas encore les transports et n’est pas déduite de votre position actuelle."}</p>
      <p className="text-xs leading-5 text-muted-foreground">Données <a className="underline" href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> · <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Certaines petites communes ne figurent pas dans ce référentiel.</p>
    </div>
  );
}
