import { cpSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "clearmoney-finance-"));
const source = join(work, "src");
const stage = join(work, "package");
mkdirSync(join(source, "formulas"), { recursive: true });
mkdirSync(join(source, "utils"), { recursive: true });
mkdirSync(stage);
for (const name of ["loan", "mortgage", "debt", "growth", "loanPayoff"]) {
  const input = readFileSync(join(root, "lib/formulas", name + ".ts"), "utf8");
  writeFileSync(
    join(source, "formulas", name + ".ts"),
    input.replaceAll("@/lib/utils/yearMonth", "../utils/yearMonth"),
  );
}
cpSync(join(root, "lib/utils/yearMonth.ts"), join(source, "utils/yearMonth.ts"));
writeFileSync(
  join(source, "index.ts"),
  [
    'export * from "./formulas/loan";',
    'export * from "./formulas/mortgage";',
    'export * from "./formulas/debt";',
    'export * from "./formulas/growth";',
    'export * from "./formulas/loanPayoff";',
  ].join("\n"),
);
for (const name of ["package.json", "README.md"]) {
  cpSync(join(root, "packages/finance", name), join(stage, name));
}
cpSync(join(root, "LICENSE"), join(stage, "LICENSE"));
execFileSync(
  process.execPath,
  [
    join(root, "node_modules/typescript/bin/tsc"),
    "--strict",
    "--skipLibCheck",
    "--target",
    "ES2022",
    "--module",
    "commonjs",
    "--declaration",
    "--rootDir",
    source,
    "--outDir",
    join(stage, "dist"),
    join(source, "index.ts"),
  ],
  { cwd: work, stdio: "inherit" },
);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const packed = JSON.parse(
  execFileSync(npm, ["pack", "--json", "--ignore-scripts"], { cwd: stage, encoding: "utf8" }),
);
const tarball = resolve(stage, packed[0].filename);
const consumer = join(work, "consumer");
mkdirSync(consumer);
writeFileSync(join(consumer, "package.json"), '{"private":true}');
execFileSync(
  npm,
  ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", tarball],
  { cwd: consumer, stdio: "inherit" },
);
cpSync(join(root, "packages/finance/smoke.cjs"), join(consumer, "smoke.cjs"));
execFileSync(process.execPath, [join(consumer, "smoke.cjs")], { stdio: "inherit" });
console.log("Verified package tarball:", tarball);
