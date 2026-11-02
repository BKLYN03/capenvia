type MapState = Readonly<{
  open: boolean;
  selectedId: string | null;
}>;

type StoragePort = Pick<Storage, "getItem" | "setItem">;

const EMPTY: MapState = Object.freeze({
  open: false,
  selectedId: null,
});

function decode(raw: string | null): MapState {
  try {
    const value = JSON.parse(raw ?? "null");

    if (
      value?.version === 1 &&
      typeof value.open === "boolean" &&
      (value.selectedId === null ||
        typeof value.selectedId === "string")
    ) {
      return {
        open: value.open,
        selectedId: value.selectedId,
      };
    }
  } catch {
    // Une valeur invalide ne bloque pas les résultats.
  }

  return EMPTY;
}

export function createRecommendationMapStore(
  sessionId?: string,
  storage: () => StoragePort = () => window.sessionStorage,
) {
  const key = sessionId
    ? `capenvia:recommendation-map:v1:${encodeURIComponent(sessionId)}`
    : null;

  const listeners = new Set<() => void>();

  let snapshot = EMPTY;
  let previousRaw: string | null | undefined;
  let memoryOnly = !key;

  function getSnapshot(): MapState {
    if (!memoryOnly && key) {
      try {
        const raw = storage().getItem(key);

        if (raw !== previousRaw) {
          previousRaw = raw;
          snapshot = decode(raw);
        }
      } catch {
        memoryOnly = true;
      }
    }

    return snapshot;
  }

  function update(patch: Partial<MapState>) {
    const current = getSnapshot();

    snapshot = {
      open: patch.open ?? current.open,
      selectedId:
        patch.selectedId === undefined
          ? current.selectedId
          : patch.selectedId,
    };

    // Liste fermée : jamais de position, distance, permission ou caméra.
    previousRaw = JSON.stringify({
      version: 1,
      open: snapshot.open,
      selectedId: snapshot.selectedId,
    });

    if (!memoryOnly && key) {
      try {
        storage().setItem(key, previousRaw);
      } catch {
        memoryOnly = true;
      }
    }

    listeners.forEach((listener) => listener());
  }

  return {
    getSnapshot,
    getServerSnapshot: () => EMPTY,

    subscribe(listener: () => void) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    update,
  };
}
