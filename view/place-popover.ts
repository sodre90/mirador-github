export interface Rect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Placement {
  left: number;
  top: number;
  maxHeight: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Places a fixed-position popover beside its anchor, inside its pane when it fits and always inside the viewport. */
export function placePopover({
  anchor,
  panel,
  viewport,
  bounds,
  align = "left",
  gap = 4,
  margin = 8,
}: {
  anchor: Rect;
  panel: Size;
  viewport: Size;
  /** Horizontal bounds of the scroll pane the anchor lives in, e.g. the detail pane; defaults to the viewport. */
  bounds?: { left: number; right: number };
  align?: "left" | "right";
  gap?: number;
  margin?: number;
}): Placement {
  const viewMin = margin;
  const viewMax = Math.max(margin, viewport.width - margin);
  const paneMin = Math.max(viewMin, (bounds?.left ?? 0) + margin);
  const paneMax = Math.min(viewMax, (bounds?.right ?? viewport.width) - margin);
  const fits = (x: number, min: number, max: number) => x >= min && x + panel.width <= max;

  const preferred = align === "left" ? anchor.left : anchor.right - panel.width;
  const flipped = align === "left" ? anchor.right - panel.width : anchor.left;

  let left: number;
  if (fits(preferred, paneMin, paneMax)) left = preferred;
  else if (fits(flipped, paneMin, paneMax)) left = flipped;
  else if (panel.width <= paneMax - paneMin) left = clamp(preferred, paneMin, paneMax - panel.width);
  else left = clamp(preferred, viewMin, Math.max(viewMin, viewMax - panel.width));

  const spaceBelow = viewport.height - anchor.bottom - gap - margin;
  const spaceAbove = anchor.top - gap - margin;
  const openBelow = panel.height <= spaceBelow || spaceBelow >= spaceAbove;
  const maxHeight = Math.max(80, openBelow ? spaceBelow : spaceAbove);
  const top = openBelow ? anchor.bottom + gap : Math.max(margin, anchor.top - gap - Math.min(panel.height, maxHeight));

  return { left: Math.round(left), top: Math.round(top), maxHeight: Math.round(maxHeight) };
}
