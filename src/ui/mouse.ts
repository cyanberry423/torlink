import { CATEGORIES, type Section } from "./store";
import { LOGO_LINES } from "./logo";

export type MouseEvent =
  | { kind: "scroll"; direction: "up" | "down"; col: number; row: number }
  | { kind: "left-click"; col: number; row: number };

const LIBRARY: Section[] = ["downloads", "seeding"];
const SECTIONS: Section[] = [...CATEGORIES.map((c) => c.key), ...LIBRARY];
const APP_PADDING_LEFT = 1;
const SIDEBAR_MARGIN_RIGHT = 1;

export type HitRegion = "sidebar" | "content";

export function parseMouseEvents(input: string): MouseEvent[] {
  const events: MouseEvent[] = [];
  const re = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(input)) !== null) {
    const [, rawButton, rawCol, rawRow, state] = match;
    const button = Number(rawButton);
    const col = Number(rawCol);
    const row = Number(rawRow);

    if (state !== "M") continue;
    if (button === 64 || button === 65) {
      events.push({ kind: "scroll", direction: button === 64 ? "up" : "down", col, row });
    } else if (button === 0) {
      events.push({ kind: "left-click", col, row });
    }
  }

  return events;
}

export function bodyTopRow(compact: boolean): number {
  return LOGO_LINES.length + (compact ? 1 : 3);
}

export function hitRegion(col: number, railWidth: number): HitRegion | null {
  const sidebarStart = APP_PADDING_LEFT + 1;
  const sidebarEnd = APP_PADDING_LEFT + railWidth;
  const contentStart = sidebarEnd + SIDEBAR_MARGIN_RIGHT + 1;

  if (col >= sidebarStart && col <= sidebarEnd) return "sidebar";
  if (col >= contentStart) return "content";
  return null;
}

export function sectionAtSidebarRow(top: number, row: number): Section | null {
  const offset = row - top;
  if (offset < 0) return null;
  if (offset < CATEGORIES.length) return SECTIONS[offset] ?? null;

  const libraryOffset = offset - CATEGORIES.length - 1;
  if (libraryOffset < 0 || libraryOffset >= LIBRARY.length) return null;
  return LIBRARY[libraryOffset] ?? null;
}

export function contentRowFromMouseRow(top: number, row: number): number | null {
  const offset = row - top;
  return offset < 0 ? null : offset;
}

export function itemIndexFromRows({
  row,
  firstRow,
  start,
  visibleLength,
  rowsPerItem = 1,
}: {
  row: number;
  firstRow: number;
  start: number;
  visibleLength: number;
  rowsPerItem?: number;
}): number | null {
  const offset = row - firstRow;
  if (offset < 0) return null;

  const visibleIndex = Math.floor(offset / rowsPerItem);
  return visibleIndex < visibleLength ? start + visibleIndex : null;
}

export function resultsSearchLastRow(): number {
  return 2;
}

export function resultsFirstItemRow(): number {
  return 8;
}

export function downloadsFirstActiveRow(): number {
  return 1;
}

export function seedingFirstItemRow(): number {
  return 4;
}
