import { fetchResilient, HttpError, USER_AGENT } from "../util/net";
import { buildMagnet } from "./magnet";
import { unescapeEntities } from "./rss";
import { parseSize } from "../util/format";
import type { SearchOptions, Source, SourceId, TorrentResult } from "./types";

const HOSTS = ["torrentgalaxy.to", "torrentgalaxy.mx", "tgx.rs"];

const MAX_DETAILS = 8;

const CAT_MAP = { Movies: "1", TV: "2", XXX: "4" } as const;

const STOP = new Set(["the", "a", "an", "of", "and", "or", "to"]);

interface Row {
  name: string;
  path: string;
  seeders: number;
  leechers: number;
  sizeBytes: number;
}

function parseRows(html: string): Row[] {
  const out: Row[] = [];
  const tableMatch = html.match(/<div[^>]*class="tgxtablerow[^"]*"[^>]*>([\s\S]*?)<\/div>/gi);
  if (!tableMatch) return out;

  for (const row of tableMatch) {
    const linkMatch = row.match(/href="(\/torrent\/[^"]+)"[^>]*title="([^"]+)"/i);
    if (!linkMatch) continue;

    const sizeMatch = row.match(/<font[^>]*class="badge-secondary[^"]*"[^>]*>([\d.]+\s*[KMGT]i?B)<\/font>/i);
    const seedMatch = row.match(/<font[^>]*class="badge-success[^"]*"[^>]*>(\d+)<\/font>/i);
    const leechMatch = row.match(/<font[^>]*class="badge-danger[^"]*"[^>]*>(\d+)<\/font>/i);

    out.push({
      name: unescapeEntities(linkMatch[2]!.trim()),
      path: linkMatch[1]!,
      seeders: Number(seedMatch?.[1] ?? 0),
      leechers: Number(leechMatch?.[1] ?? 0),
      sizeBytes: parseSize(sizeMatch?.[1] ?? "0"),
    });
  }
  return out;
}

async function fetchText(url: string, opts: SearchOptions, retries: number): Promise<string> {
  const res = await fetchResilient(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: opts.signal,
    retries,
  });
  if (!res.ok) throw new HttpError(res.status, `TorrentGalaxy returned ${res.status}`);
  return res.text();
}

async function detailInfo(
  base: string,
  path: string,
  opts: SearchOptions,
): Promise<{ magnet: string; added?: number } | null> {
  try {
    const html = await fetchText(`${base}${path}`, opts, 1);
    const raw = html.match(/magnet:\?xt=urn:btih:[^"'<>\s]+/i)?.[0];
    if (!raw) return null;

    const dateMatch = html.match(/<small[^>]*>(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})<\/small>/i);
    let added: number | undefined;
    if (dateMatch) {
      const ts = new Date(`${dateMatch[1]}T${dateMatch[2]}Z`).getTime() / 1000;
      if (!Number.isNaN(ts)) added = ts;
    }

    return { magnet: unescapeEntities(raw), added };
  } catch {
    return null;
  }
}

async function search(
  query: string,
  cat: "Movies" | "TV" | "XXX",
  source: SourceId,
  opts: SearchOptions = {},
): Promise<TorrentResult[]> {
  const q = query.trim();
  const params = new URLSearchParams({ lang: "en", cat: CAT_MAP[cat] });
  if (q) params.set("search", q);
  const path = `/torrents.php?${params.toString()}`;

  let base = "";
  let html = "";
  let lastError: unknown;
  for (const host of HOSTS) {
    try {
      const candidate = `https://${host}`;
      html = await fetchText(`${candidate}${path}`, opts, 2);
      base = candidate;
      break;
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      lastError = e;
    }
  }
  if (!base) throw lastError instanceof Error ? lastError : new HttpError(0, "TorrentGalaxy unreachable");

  const all = parseRows(html);
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
  const meaningful = tokens.filter((t) => !STOP.has(t));
  const need = meaningful.length ? meaningful : tokens;
  const matched = need.length
    ? all.filter((r) => {
        const n = r.name.toLowerCase();
        return need.every((t) => n.includes(t));
      })
    : all;
  matched.sort((a, b) => b.seeders - a.seeders);
  const rows = matched.slice(0, MAX_DETAILS);
  const settled = await Promise.all(
    rows.map(async (row): Promise<TorrentResult | null> => {
      const detail = await detailInfo(base, row.path, opts);
      const infoHash = detail?.magnet?.match(/urn:btih:([a-zA-Z0-9]+)/i)?.[1]?.toLowerCase();
      if (!detail || !infoHash) return null;
      return {
        infoHash,
        name: row.name,
        sizeBytes: row.sizeBytes,
        seeders: row.seeders,
        leechers: row.leechers,
        source,
        magnet: detail.magnet,
        added: detail.added,
      };
    }),
  );
  return settled.filter((r): r is TorrentResult => r !== null);
}

export const tgxMovies: Source = {
  id: "tgx-movies",
  label: "TorrentGalaxy",
  group: "Movies",
  homepage: "https://torrentgalaxy.to",
  search: (query, opts = {}) => search(query, "Movies", "tgx-movies", opts),
};

export const tgxTv: Source = {
  id: "tgx-tv",
  label: "TorrentGalaxy",
  group: "TV",
  homepage: "https://torrentgalaxy.to",
  search: (query, opts = {}) => search(query, "TV", "tgx-tv", opts),
};

export const tgxAdult: Source = {
  id: "tgx-adult",
  label: "TorrentGalaxy",
  group: "Adult",
  homepage: "https://torrentgalaxy.to",
  search: (query, opts = {}) => search(query, "XXX", "tgx-adult", opts),
};
