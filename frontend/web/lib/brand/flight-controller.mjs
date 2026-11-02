/** Three approved wing cycles, then the static mark. No network or animation library. */
export const FLIGHT_DURATION_MS = 2400;

/**
 * @typedef {object} FlightOptions
 * @property {SVGSVGElement} svg
 * @property {(playing: boolean) => void} onPlayingChange
 * @property {() => boolean} reducedMotion
 * @property {() => boolean} isVisible
 */

/** @param {FlightOptions} options */
export function createFlightController({
  svg,
  onPlayingChange,
  reducedMotion,
  isVisible,
}) {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  let disposed = false;

  function stop() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (typeof svg.pauseAnimations === "function") svg.pauseAnimations();
    if (typeof svg.setCurrentTime === "function") svg.setCurrentTime(0);
    onPlayingChange(false);
  }

  function play() {
    if (
      disposed || reducedMotion() || !isVisible() ||
      typeof svg.unpauseAnimations !== "function" ||
      typeof svg.setCurrentTime !== "function"
    ) return;

    stop();
    svg.setCurrentTime(0);
    svg.unpauseAnimations();
    onPlayingChange(true);
    timer = setTimeout(stop, FLIGHT_DURATION_MS);
  }

  function dispose() {
    stop();
    disposed = true;
  }

  return { play, stop, dispose };
}
