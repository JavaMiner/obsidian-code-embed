const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const bundle = pathToFileURL(resolve("dist/main.js")).href;
const source = pathToFileURL(resolve("src")).href + "/";

module.exports = {
  outputDir: "coverage",
  entryFilter: (entry) => entry.url === bundle || entry.url.startsWith(source),
  sourceFilter: (path) => path.startsWith("src/") && path.endsWith(".ts"),
  reports: ["lcovonly", "console-details", "v8"],
};
