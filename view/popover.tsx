import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { placePopover, type Placement } from "./place-popover.ts";

function containingPane(element: HTMLElement): { left: number; right: number } | undefined {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (/(auto|scroll)/.test(`${overflowX} ${overflowY}`)) {
      const box = parent.getBoundingClientRect();
      return { left: box.left, right: box.right };
    }
  }
  return undefined;
}

/** A button that opens a panel beside it, kept inside its pane and the frame, closed by a click outside it or Escape. */
export function Popover({
  label,
  name,
  className = "",
  hint,
  children,
  align = "left",
}: {
  label: ReactNode;
  /** The button's accessible name, for a label that is only a symbol. */
  name?: string;
  className?: string;
  hint?: string;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const root = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open) return setPlacement(null);
    const place = () => {
      const rootEl = root.current;
      const panelEl = panel.current;
      if (!rootEl || !panelEl) return;
      const anchor = (rootEl.closest(".split-button") ?? rootEl).getBoundingClientRect();
      const panelHeight = panelEl.scrollHeight + (panelEl.offsetHeight - panelEl.clientHeight);
      const next = placePopover({
        anchor,
        panel: { width: panelEl.offsetWidth, height: panelHeight },
        viewport: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
        bounds: containingPane(rootEl),
        align,
      });
      setPlacement((was) => (was && was.left === next.left && was.top === next.top && was.maxHeight === next.maxHeight ? was : next));
    };
    place();
    const observer = new ResizeObserver(place);
    if (panel.current) observer.observe(panel.current);
    addEventListener("resize", place);
    addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      removeEventListener("resize", place);
      removeEventListener("scroll", place, true);
    };
  }, [open, align]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
    };
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape, true);
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape, true);
    };
  }, [open]);
  return (
    <span className="popover-root" ref={root}>
      <button type="button" className={`${className} ${open ? "open" : ""}`} aria-label={name} aria-expanded={open} data-hint={open ? undefined : hint} onClick={() => setOpen((was) => !was)}>
        {label}
      </button>
      {open && (
        <div
          className="popover"
          ref={panel}
          style={placement ? { left: placement.left, top: placement.top, maxHeight: placement.maxHeight } : { left: 0, top: 0, visibility: "hidden" }}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </span>
  );
}

/** A list in a popover to pick from, with a filter box once it is long. */
export function PickList<Value extends string>({
  options,
  chosen,
  multiple,
  onChange,
  filterLabel,
  render,
}: {
  options: { value: Value; text: string }[];
  chosen: Value[];
  multiple: boolean;
  onChange(chosen: Value[]): void;
  filterLabel?: string;
  render?: (value: Value) => ReactNode;
}) {
  const [filter, setFilter] = useState("");
  const shown = options.filter(({ text }) => text.toLowerCase().includes(filter.trim().toLowerCase()));
  const toggle = (value: Value) => {
    if (!multiple) return onChange(chosen.includes(value) ? [] : [value]);
    onChange(chosen.includes(value) ? chosen.filter((each) => each !== value) : [...chosen, value]);
  };
  return (
    <div className="pick-list" role="listbox" aria-multiselectable={multiple}>
      {options.length > 7 && <input className="pick-filter" autoFocus placeholder={filterLabel ?? "Filter"} aria-label={filterLabel ?? "Filter"} value={filter} onChange={(event) => setFilter(event.target.value)} />}
      {shown.map(({ value, text }) => (
        <button type="button" role="option" aria-selected={chosen.includes(value)} key={value} className={chosen.includes(value) ? "picked" : ""} onClick={() => toggle(value)}>
          <span className="pick-mark">{chosen.includes(value) ? "✓" : ""}</span>
          {render ? render(value) : text}
        </button>
      ))}
      {shown.length === 0 && <p className="muted pick-none">Nothing matches.</p>}
    </div>
  );
}
