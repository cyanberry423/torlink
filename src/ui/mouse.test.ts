import { describe, expect, it } from "vitest";
import {
  bodyTopRow,
  contentRowFromMouseRow,
  downloadsFirstActiveRow,
  hitRegion,
  itemIndexFromRows,
  parseMouseEvents,
  resultsFirstItemRow,
  resultsSearchLastRow,
  sectionAtSidebarRow,
  seedingFirstItemRow,
} from "./mouse";

describe("parseMouseEvents", () => {
  it("parses SGR scroll and left click events with coordinates", () => {
    expect(parseMouseEvents("\x1b[<64;9;10M\x1b[<0;4;7M\x1b[<65;11;12M")).toEqual([
      { kind: "scroll", direction: "up", col: 9, row: 10 },
      { kind: "left-click", col: 4, row: 7 },
      { kind: "scroll", direction: "down", col: 11, row: 12 },
    ]);
  });

  it("ignores release events and unsupported buttons", () => {
    expect(parseMouseEvents("\x1b[<0;4;7m\x1b[<2;4;7M")).toEqual([]);
  });
});

describe("hitRegion", () => {
  it("accounts for App padding and sidebar margin", () => {
    expect(hitRegion(1, 12)).toBeNull();
    expect(hitRegion(2, 12)).toBe("sidebar");
    expect(hitRegion(13, 12)).toBe("sidebar");
    expect(hitRegion(14, 12)).toBeNull();
    expect(hitRegion(15, 12)).toBe("content");
  });
});

describe("bodyTopRow", () => {
  it("returns the one-indexed first body row for regular and compact layouts", () => {
    expect(bodyTopRow(false)).toBe(6);
    expect(bodyTopRow(true)).toBe(4);
  });
});

describe("sectionAtSidebarRow", () => {
  it("maps sidebar rows to sections and skips the group gap", () => {
    const top = bodyTopRow(false);

    expect(sectionAtSidebarRow(top, top)).toBe("all");
    expect(sectionAtSidebarRow(top, top + 5)).toBe("adult");
    expect(sectionAtSidebarRow(top, top + 6)).toBeNull();
    expect(sectionAtSidebarRow(top, top + 7)).toBe("downloads");
    expect(sectionAtSidebarRow(top, top + 8)).toBe("seeding");
  });
});

describe("contentRowFromMouseRow", () => {
  it("returns zero-based row inside the body", () => {
    expect(contentRowFromMouseRow(4, 4)).toBe(0);
    expect(contentRowFromMouseRow(4, 9)).toBe(5);
    expect(contentRowFromMouseRow(4, 3)).toBeNull();
  });
});

describe("content row offsets", () => {
  it("documents clickable rows for list panels", () => {
    expect(resultsSearchLastRow()).toBe(2);
    expect(resultsFirstItemRow()).toBe(8);
    expect(downloadsFirstActiveRow()).toBe(1);
    expect(seedingFirstItemRow()).toBe(4);
  });
});

describe("itemIndexFromRows", () => {
  it("maps a visible row to the backing item index", () => {
    expect(itemIndexFromRows({ row: 8, firstRow: 8, start: 20, visibleLength: 5 })).toBe(20);
    expect(itemIndexFromRows({ row: 10, firstRow: 8, start: 20, visibleLength: 5 })).toBe(22);
  });

  it("supports multi-row items", () => {
    expect(itemIndexFromRows({ row: 1, firstRow: 1, start: 4, visibleLength: 3, rowsPerItem: 2 })).toBe(4);
    expect(itemIndexFromRows({ row: 2, firstRow: 1, start: 4, visibleLength: 3, rowsPerItem: 2 })).toBe(4);
    expect(itemIndexFromRows({ row: 5, firstRow: 1, start: 4, visibleLength: 3, rowsPerItem: 2 })).toBe(6);
  });

  it("ignores rows outside the visible range", () => {
    expect(itemIndexFromRows({ row: 7, firstRow: 8, start: 20, visibleLength: 5 })).toBeNull();
    expect(itemIndexFromRows({ row: 13, firstRow: 8, start: 20, visibleLength: 5 })).toBeNull();
  });
});
