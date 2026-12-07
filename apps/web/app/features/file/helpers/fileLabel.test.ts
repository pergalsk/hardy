import { describe, expect, it } from "vitest";
import { uniqueFileLabel } from "./fileLabel";

describe("uniqueFileLabel", () => {
  it("keeps a name that is not used", () => {
    expect(uniqueFileLabel("a.har", [])).toBe("a.har");
    expect(uniqueFileLabel("a.har", ["b.har"])).toBe("a.har");
  });

  it("adds a number before the extension", () => {
    expect(uniqueFileLabel("a.har", ["a.har"])).toBe("a (1).har");
    expect(uniqueFileLabel("a.har", ["a.har", "a (1).har"])).toBe("a (2).har");
  });

  it("fills the first free number", () => {
    expect(uniqueFileLabel("a.har", ["a.har", "a (2).har"])).toBe("a (1).har");
  });

  it("uses the last dot as the extension start", () => {
    expect(uniqueFileLabel("a.b.har", ["a.b.har"])).toBe("a.b (1).har");
  });

  it("appends the number to a name without extension", () => {
    expect(uniqueFileLabel("data", ["data"])).toBe("data (1)");
    expect(uniqueFileLabel(".har", [".har"])).toBe(".har (1)");
  });
});
