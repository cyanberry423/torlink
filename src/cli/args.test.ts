import { describe, it, expect } from "vitest";
import { parseCliArgs } from "./args";

describe("parseCliArgs", () => {
  it("defaults to run with no args", () => {
    expect(parseCliArgs([])).toEqual({ kind: "run" });
  });
  it("parses version and help flags", () => {
    expect(parseCliArgs(["--version"])).toEqual({ kind: "version" });
    expect(parseCliArgs(["-v"])).toEqual({ kind: "version" });
    expect(parseCliArgs(["--help"])).toEqual({ kind: "help" });
    expect(parseCliArgs(["-h"])).toEqual({ kind: "help" });
  });
  it("launches a magnet", () => {
    expect(parseCliArgs(["magnet:?xt=urn:btih:abc"])).toEqual({
      kind: "run",
      initialMagnet: "magnet:?xt=urn:btih:abc",
    });
  });
  it("launches a .torrent file", () => {
    expect(parseCliArgs(["./Foo.torrent"])).toEqual({
      kind: "run",
      initialTorrent: "./Foo.torrent",
    });
  });
  it("parses the no-logo flag", () => {
    expect(parseCliArgs(["--no-logo"])).toEqual({ kind: "run", hideLogo: true });
  });
  it("combines no-logo with launch targets", () => {
    expect(parseCliArgs(["--no-logo", "magnet:?xt=urn:btih:abc"])).toEqual({
      kind: "run",
      hideLogo: true,
      initialMagnet: "magnet:?xt=urn:btih:abc",
    });
    expect(parseCliArgs(["--no-logo", "./Foo.torrent"])).toEqual({
      kind: "run",
      hideLogo: true,
      initialTorrent: "./Foo.torrent",
    });
  });
  it("rejects unknown arguments", () => {
    expect(parseCliArgs(["--nope"])).toEqual({ kind: "invalid", arg: "--nope" });
  });
});
