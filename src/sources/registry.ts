import { eztv } from "./eztv";
import { fitgirl } from "./fitgirl";
import { nyaa } from "./nyaa";
import { sukebei } from "./sukebei";
import { subsplease } from "./subsplease";
import { solid } from "./solidtorrents";
import { tpbMovies, tpbTv } from "./piratebay";
import { x1337Movies, x1337Tv, x1337Adult } from "./x1337";
import { tgxMovies, tgxTv, tgxAdult } from "./torrentgalaxy";
import { yts } from "./yts";
import type { Source, SourceGroup, SourceId } from "./types";

export const SOURCES: readonly Source[] = [
  fitgirl,
  yts,
  tpbMovies,
  x1337Movies,
  tgxMovies,
  eztv,
  solid,
  tpbTv,
  x1337Tv,
  tgxTv,
  nyaa,
  subsplease,
  sukebei,
  x1337Adult,
  tgxAdult,
];

export const DEFAULT_SOURCE: Source = SOURCES[0]!;

export function getSource(id: SourceId): Source {
  return SOURCES.find((s) => s.id === id) ?? DEFAULT_SOURCE;
}

const GROUP_ORDER: readonly SourceGroup[] = ["Games", "Movies", "TV", "Anime", "Adult"];

export function sourcesByGroup(): { group: SourceGroup; sources: Source[] }[] {
  return GROUP_ORDER.map((group) => ({
    group,
    sources: SOURCES.filter((s) => s.group === group),
  })).filter((g) => g.sources.length > 0);
}
