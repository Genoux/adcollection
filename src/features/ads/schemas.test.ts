import { describe, expect, it } from "vitest";
import { adFilterSchema, hasActiveFilter, parseAdFilter } from "./schemas";

describe("adFilterSchema", () => {
  it("applies defaults for an empty filter", () => {
    const result = adFilterSchema.parse({});

    expect(result).toEqual({
      contentTypes: [],
      industries: [],
      angles: [],
      platforms: [],
      objectives: [],
      niches: [],
      markets: [],
      search: "",
      sort: "newest",
      limit: 24,
    });
  });

  it("parses a comma-separated facet value (URL search params)", () => {
    const result = adFilterSchema.parse({ industries: "beauty,fashion, tech" });
    expect(result.industries).toEqual(["beauty", "fashion", "tech"]);
  });

  it("parses a real array facet value (client calls)", () => {
    const result = adFilterSchema.parse({ angles: ["unboxing", "review"] });
    expect(result.angles).toEqual(["unboxing", "review"]);
  });

  it("rejects an invalid sort value", () => {
    const result = adFilterSchema.safeParse({ sort: "trending" });
    expect(result.success).toBe(false);
  });

  it("coerces a string limit from URL search params", () => {
    const result = adFilterSchema.parse({ limit: "50" });
    expect(result.limit).toBe(50);
  });
});

describe("adFilterSchema cursor", () => {
  it("coerces a numeric cursor from URL search params", () => {
    expect(adFilterSchema.parse({ cursor: "3" }).cursor).toBe(3);
  });

  it("rejects a non-numeric cursor", () => {
    expect(adFilterSchema.safeParse({ cursor: "abc" }).success).toBe(false);
  });

  it("rejects a negative cursor that would become a negative OFFSET", () => {
    expect(adFilterSchema.safeParse({ cursor: "-3" }).success).toBe(false);
  });
});

describe("parseAdFilter", () => {
  it("falls back to defaults instead of throwing on a malformed query string", () => {
    expect(parseAdFilter({ limit: "abc", sort: "trending", cursor: "-3" })).toEqual(
      adFilterSchema.parse({}),
    );
  });

  it("keeps a valid query string", () => {
    expect(parseAdFilter({ sort: "score", limit: "12" })).toMatchObject({
      sort: "score",
      limit: 12,
    });
  });
});

describe("hasActiveFilter", () => {
  it("is false for the default filter", () => {
    expect(hasActiveFilter(parseAdFilter({}))).toBe(false);
  });

  it("ignores pagination params", () => {
    expect(hasActiveFilter(parseAdFilter({ cursor: "24", limit: "12" }))).toBe(false);
  });

  it.each([
    ["a facet", { niches: "cleaning" }],
    ["a search", { search: "hopper" }],
    ["a non-default sort", { sort: "score" }],
  ])("is true for %s", (_, searchParams) => {
    expect(hasActiveFilter(parseAdFilter(searchParams))).toBe(true);
  });
});
