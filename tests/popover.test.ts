import { describe, expect, test } from "bun:test";
import { placePopover } from "../view/place-popover.ts";

describe("popover placement", () => {
  const viewport = { width: 650, height: 800 };
  const detailPane = { left: 280, right: 650 };

  test("aligns with the anchor's left edge when it fits in its pane", () => {
    const at = placePopover({
      anchor: { left: 298, right: 422, top: 200, bottom: 228 },
      panel: { width: 300, height: 220 },
      viewport,
      bounds: detailPane,
      align: "left",
    });
    expect(at).toEqual({ left: 298, top: 232, maxHeight: 560 });
  });

  test("nudges inside its pane rather than crossing into the list when neither side fits flush", () => {
    const at = placePopover({
      anchor: { left: 298, right: 422, top: 200, bottom: 228 },
      panel: { width: 340, height: 220 },
      viewport: { width: 640, height: 800 },
      bounds: { left: 280, right: 640 },
      align: "left",
    });
    expect(at.left).toBe(292);
    expect(at.left).toBeGreaterThanOrEqual(280);
    expect(at.left + 340).toBeLessThanOrEqual(632);
  });

  test("flips a right-aligned menu rightward when its button sits near the pane's left edge", () => {
    const at = placePopover({
      anchor: { left: 370, right: 400, top: 240, bottom: 268 },
      panel: { width: 200, height: 150 },
      viewport,
      bounds: detailPane,
      align: "right",
    });
    expect(at.left).toBe(370);
  });

  test("flips a filter menu at the frame's right edge so its right edge stays inside", () => {
    const at = placePopover({
      anchor: { left: 580, right: 638, top: 90, bottom: 116 },
      panel: { width: 200, height: 180 },
      viewport,
      align: "left",
    });
    expect(at.left).toBe(438);
  });

  test("keeps a popover inside the viewport even when its pane is narrower than the popover", () => {
    const at = placePopover({
      anchor: { left: 360, right: 440, top: 200, bottom: 228 },
      panel: { width: 340, height: 220 },
      viewport: { width: 650, height: 800 },
      bounds: { left: 340, right: 650 },
      align: "left",
    });
    expect(at.left).toBeGreaterThanOrEqual(8);
    expect(at.left + 340).toBeLessThanOrEqual(642);
  });

  test("opens above the anchor when there is more room above than below", () => {
    const at = placePopover({
      anchor: { left: 298, right: 422, top: 680, bottom: 708 },
      panel: { width: 300, height: 220 },
      viewport,
      bounds: detailPane,
      align: "left",
    });
    expect(at.top).toBe(680 - 4 - 220);
    expect(at.top).toBeGreaterThanOrEqual(8);
  });
});
