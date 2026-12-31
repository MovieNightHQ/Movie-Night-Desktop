import { describe, expect, it } from "vitest";
import { getCategoryInfo } from "@/lib/categoryConfig";
import { isTitleReleased } from "@/lib/formatDate";
import { decodeId, encodeId } from "@/lib/hash";
import { compareVersions, isUpdateRequired } from "@/services/configService";
import { formatBytes, formatSpeed } from "@/store/useDownloadStore";

describe("formatDate / isTitleReleased", () => {
  it("returns false for missing or future release dates", () => {
    expect(isTitleReleased(null)).toBe(false);
    expect(isTitleReleased("")).toBe(false);
    expect(isTitleReleased("2099-12-30")).toBe(false);
  });

  it("returns true for past release dates", () => {
    expect(isTitleReleased("2020-01-15")).toBe(true);
  });
});

describe("categoryConfig / getCategoryInfo", () => {
  it("resolves standard categories for movies and tv", () => {
    expect(getCategoryInfo("popular", "movie")).toEqual({
      endpoint: "/movie/popular",
      title: "Popular Movies",
    });
    expect(getCategoryInfo("popular", "tv")).toEqual({
      endpoint: "/tv/popular",
      title: "Popular TV Shows",
    });
  });

  it("resolves numeric genre IDs to readable genre names", () => {
    expect(getCategoryInfo("28", "movie")).toEqual({
      endpoint: "/discover/movie?with_genres=28",
      title: "Action Movies",
    });
    expect(getCategoryInfo("10765", "tv")).toEqual({
      endpoint: "/discover/tv?with_genres=10765",
      title: "Sci-Fi & Fantasy TV Shows",
    });
  });
});

describe("hash / encodeId & decodeId", () => {
  it("round-trips TMDB IDs reliably", () => {
    const encoded = encodeId(438631);
    expect(decodeId(encoded)).toBe("438631");
    expect(decodeId("invalid!")).toBeUndefined();
  });
});

describe("configService / compareVersions & isUpdateRequired", () => {
  it("compares semver strings accurately", () => {
    expect(compareVersions("0.1.0", "0.2.0")).toBe(-1);
    expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
    expect(compareVersions("1.2.0", "1.1.9")).toBe(1);
  });

  it("detects forced and minimum version updates", () => {
    expect(
      isUpdateRequired({
        min: "0.3.0",
        latest: "0.3.0",
        forceUpdate: false,
        downloadUrl: "",
        releaseNotes: "",
      }),
    ).toBe(true);
    expect(
      isUpdateRequired({
        min: "0.2.0",
        latest: "0.2.0",
        forceUpdate: false,
        downloadUrl: "",
        releaseNotes: "",
      }),
    ).toBe(false);
  });
});

describe("useDownloadStore formatters", () => {
  it("formats byte sizes and speeds cleanly", () => {
    expect(formatBytes(0)).toBe("0 MB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatBytes(1.5 * 1024 * 1024 * 1024)).toBe("1.50 GB");
    expect(formatSpeed(0)).toBe("");
    expect(formatSpeed(500 * 1024)).toBe("500 KB/s");
    expect(formatSpeed(2.5 * 1024 * 1024)).toBe("2.5 MB/s");
  });
});
