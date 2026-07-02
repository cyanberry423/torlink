export type CliCommand =
  | { kind: "version" }
  | { kind: "help" }
  | { kind: "run"; initialMagnet?: string; initialTorrent?: string; hideLogo?: boolean }
  | { kind: "invalid"; arg: string };

export function parseCliArgs(argv: string[]): CliCommand {
  const args = argv.filter((a) => a.trim() !== "");
  const hideLogo = args.includes("--no-logo");
  const rest = args.filter((a) => a !== "--no-logo");
  if (rest.length === 0) return hideLogo ? { kind: "run", hideLogo } : { kind: "run" };
  const run = <T extends Omit<Extract<CliCommand, { kind: "run" }>, "kind">>(extra: T) =>
    hideLogo ? ({ kind: "run", hideLogo, ...extra } as const) : ({ kind: "run", ...extra } as const);
  const a = rest[0]!;
  if (a === "--version" || a === "-v") return { kind: "version" };
  if (a === "--help" || a === "-h") return { kind: "help" };
  if (/^magnet:\?/i.test(a)) return run({ initialMagnet: a });
  if (/\.torrent$/i.test(a)) return run({ initialTorrent: a });
  return { kind: "invalid", arg: a };
}

export const HELP_TEXT = `torlink, terminal-native torrent search

usage
  torlnk                      open the search TUI
  torlnk "magnet:?xt=..."     start a download on launch
  torlnk path/to/file.torrent open a .torrent file on launch
  torlnk --no-logo            hide the TORLINK logo
  torlnk --version            print the version

once open: type to search every source at once, enter to run, arrows to move,
d to download, ? for keys
tip: quote magnet links (they contain & characters)
`;
