// When the video driver or Chromium's GPU process fails, the window goes black for a moment and
// every 2D canvas is reset: its picture and its transform are gone. The games set the screen
// scale (devicePixelRatio) only in their "resize" handler, so on a 125–150 % display they came
// back drawn small in the top left corner. A restored canvas therefore counts as a resize.
//
// "contextrestored" does not bubble, but the capture phase still passes through the document.
export function installCanvasRecovery() {
  let scheduled = false;

  function onRestored() {
    // One failure restores all canvases of the page: one "resize" is enough for them.
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      window.dispatchEvent(new Event("resize"));
    });
  }

  document.addEventListener("contextrestored", onRestored, true);
  return () => document.removeEventListener("contextrestored", onRestored, true);
}
