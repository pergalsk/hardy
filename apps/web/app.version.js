const { execSync } = require("node:child_process");
const { version } = require("./package.json");

const pad = (n) => String(n).padStart(2, "0");

/** Local time as YYYYMMDDHHmm. */
function formatBuildTime(date) {
  return (
    date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    pad(date.getHours()) +
    pad(date.getMinutes())
  );
}

function shortCommitHash() {
  try {
    return execSync("git rev-parse --short=7 HEAD").toString().trim();
  } catch {
    return "unknown";
  }
}

/** App version like `1.0.0-ae8159d (202612082250)`, computed at build / dev start. */
function appVersion(date = new Date()) {
  return `${version}-${shortCommitHash()} (${formatBuildTime(date)})`;
}

module.exports = { appVersion, formatBuildTime };
