import { describe, it, expect } from "vitest";
import { selectTab } from "./selectors";
import { makeState, makeView } from "../../../src/test-state";

const stateWithTab = (fileId: string, tab: "REQ" | "RES" | "COO" | "TIM") =>
  makeState({ views: { [fileId]: makeView({ tab }) } });

describe("selectTab", () => {
  it("returns default tab REQ", () => {
    expect(selectTab(makeState(), "f1")).toBe("REQ");
  });

  it.each(["RES", "COO", "TIM"] as const)("returns the %s tab", (tab) => {
    expect(selectTab(stateWithTab("f1", tab), "f1")).toBe(tab);
  });

  it("keeps the tab of each file", () => {
    const state = makeState({
      views: { a: makeView({ tab: "RES" }), b: makeView({ tab: "TIM" }) },
    });
    expect(selectTab(state, "a")).toBe("RES");
    expect(selectTab(state, "b")).toBe("TIM");
  });
});
