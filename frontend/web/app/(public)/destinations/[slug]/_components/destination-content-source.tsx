type Props = {
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedOn?: string | null;
};

function safeSourceUrl(value: string | null | undefined): string | null {
  if (!value || /\s/u.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function verifiedDateLabel(value: string | null | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

export function DestinationContentSource({
  sourceName,
  sourceUrl,
  verifiedOn,
}: Readonly<Props>) {
  const safeUrl = safeSourceUrl(sourceUrl);
  const dateLabel = verifiedDateLabel(verifiedOn);

  if (!sourceName?.trim() || !safeUrl || !dateLabel || !verifiedOn) {
    return null;
  }

  return (
    <p className="dd-small dd-muted">
      Source :{" "}
      <a href={safeUrl} target="_blank" rel="noopener noreferrer">
        {sourceName.trim()}
        <span aria-hidden="true"> ↗</span>
      </a>
      {" · vérifiée le "}
      <time dateTime={verifiedOn}>{dateLabel}</time>
    </p>
  );
}
