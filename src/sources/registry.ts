import { bittorrented } from "./bittorrented";
import { eztv } from "./eztv";
import { fitgirl } from "./fitgirl";
import { nyaa } from "./nyaa";
import { tpbMovies, tpbTv } from "./piratebay";
import { subsplease } from "./subsplease";
import { sukebei } from "./sukebei";
import { tgxAdult, tgxMovies, tgxTv } from "./torrentgalaxy";
import type { Source, SourceGroup, SourceId } from "./types";
import { x1337Adult, x1337Movies, x1337Tv } from "./x1337";
import { yts } from "./yts";

export const SOURCES: readonly Source[] = [
	fitgirl,
	yts,
	tpbMovies,
	x1337Movies,
	tgxMovies,
	eztv,
	tpbTv,
	x1337Tv,
	tgxTv,
	nyaa,
	subsplease,
	sukebei,
	x1337Adult,
	tgxAdult,
	bittorrented,
];

export const DEFAULT_SOURCE: Source = SOURCES[0]!;

export function getSource(id: SourceId): Source {
	return SOURCES.find((s) => s.id === id) ?? DEFAULT_SOURCE;
}

const GROUP_ORDER: readonly SourceGroup[] = [
	"Games",
	"Movies",
	"TV",
	"Anime",
	"Adult",
];

export function sourcesByGroup(): { group: SourceGroup; sources: Source[] }[] {
	return GROUP_ORDER.map((group) => ({
		group,
		sources: SOURCES.filter((s) => s.groups?.includes(group)),
	})).filter((g) => g.sources.length > 0);
}
