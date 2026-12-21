import { afterEach, describe, expect, it, vi } from "vitest";
import { installCanvasRecovery } from "./canvasRecovery";

describe("canvas recovery", () => {
  let uninstall: (() => void) | undefined;
  const onResize = vi.fn();

  function addCanvas() {
    const canvas = document.createElement("canvas");
    document.body.append(canvas);
    return canvas;
  }

  afterEach(() => {
    uninstall?.();
    uninstall = undefined;
    window.removeEventListener("resize", onResize);
    onResize.mockClear();
    document.body.replaceChildren();
  });

  it("asks the games to set their canvas up again, once per failure", async () => {
    uninstall = installCanvasRecovery();
    window.addEventListener("resize", onResize);
    const canvases = [addCanvas(), addCanvas()];

    for (const canvas of canvases) canvas.dispatchEvent(new Event("contextrestored"));
    await Promise.resolve();
    expect(onResize).toHaveBeenCalledTimes(1);

    canvases[0].dispatchEvent(new Event("contextrestored"));
    await Promise.resolve();
    expect(onResize).toHaveBeenCalledTimes(2);
  });

  it("does nothing after it is removed", async () => {
    installCanvasRecovery()();
    window.addEventListener("resize", onResize);
    addCanvas().dispatchEvent(new Event("contextrestored"));
    await Promise.resolve();
    expect(onResize).not.toHaveBeenCalled();
  });
});
