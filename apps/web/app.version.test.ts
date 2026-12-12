import { appVersion, formatBuildTime } from "./app.version";

test("formats build time as local YYYYMMDDHHmm", () => {
  expect(formatBuildTime(new Date(2026, 11, 8, 22, 50))).toBe("202612082250");
  expect(formatBuildTime(new Date(2026, 0, 2, 3, 4))).toBe("202601020304");
});

test("app version is <package version>-<short hash> (<build time>)", () => {
  expect(appVersion(new Date(2026, 11, 8, 22, 50))).toMatch(
    /^\d+\.\d+\.\d+-([0-9a-f]{7}|unknown) \(202612082250\)$/,
  );
});
