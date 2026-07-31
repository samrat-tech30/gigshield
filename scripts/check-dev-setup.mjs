import { existsSync, readFileSync } from "node:fs";
import process from "node:process";

const fail = (message) => {
  console.error(`\nSetup error: ${message}\n`);
  process.exit(1);
};

const nodeMajor = Number(process.versions.node.split(".")[0]);

if (nodeMajor < 20) {
  fail(
    `Node ${process.versions.node} is too old. Install Node 20 or newer, then run npm install again.`
  );
}

if (!existsSync("package.json")) {
  fail("Run npm commands from the project folder that contains package.json.");
}

if (!existsSync("app/page.js") || !existsSync("app/layout.js")) {
  fail(
    "The app folder is missing. Download or clone the full GitHub repo, not only package.json."
  );
}

if (!existsSync("node_modules/next/package.json")) {
  fail("Dependencies are missing. Run npm install before npm run dev.");
}

const nextPackage = JSON.parse(
  readFileSync("node_modules/next/package.json", "utf8")
);
const nextMajor = Number(String(nextPackage.version).split(".")[0]);

if (nextMajor < 13) {
  fail(
    `Installed Next.js ${nextPackage.version} is too old for this App Router project. Delete node_modules and package-lock.json, then run npm install again.`
  );
}
