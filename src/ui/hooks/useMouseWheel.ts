import { useEffect } from "react";
import { bodyTopRow, contentRowFromMouseRow, hitRegion, parseMouseEvents, sectionAtSidebarRow } from "../mouse";
import type { Section } from "../store";

interface MouseOptions {
  enabled: boolean;
  compact: boolean;
  railWidth: number;
  bodyHeight: number;
  onSidebarClick: (section: Section) => void;
  onContentClick: (row: number) => void;
}

export function useMouse({
  enabled,
  compact,
  railWidth,
  bodyHeight,
  onSidebarClick,
  onContentClick,
}: MouseOptions): void {
  useEffect(() => {
    const { stdout, stdin } = process;

    stdout.write("\x1b[?1000h\x1b[?1006h");

    const handler = (data: Buffer): void => {
      const top = bodyTopRow(compact);

      for (const event of parseMouseEvents(data.toString("utf8"))) {
        if (event.kind === "scroll") {
          const arrow = event.direction === "up" ? "\x1b[A" : "\x1b[B";
          process.nextTick(() => stdin.emit("data", Buffer.from(arrow)));
          continue;
        }

        if (!enabled || event.row < top || event.row >= top + bodyHeight) continue;
        const region = hitRegion(event.col, railWidth);
        if (region === "sidebar") {
          const section = sectionAtSidebarRow(top, event.row);
          if (section) onSidebarClick(section);
          continue;
        }
        if (region !== "content") continue;

        const row = contentRowFromMouseRow(top, event.row);
        if (row !== null) onContentClick(row);
      }
    };

    stdin.prependListener("data", handler);

    return () => {
      stdout.write("\x1b[?1000l\x1b[?1006l");
      stdin.removeListener("data", handler);
    };
  }, [bodyHeight, compact, enabled, onContentClick, onSidebarClick, railWidth]);
}
