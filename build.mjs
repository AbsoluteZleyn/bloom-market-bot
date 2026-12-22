import { build } from "esbuild";
import { cpSync } from "node:fs";
await build({
  entryPoints: ["app.tsx"],
  bundle: true,
  minify: true,
  outfile: "dist/app.js",
  target: "es2022",
  legalComments: "eof",
});
for (const f of ["media", "index.html", "OFL.txt", "lab.css"])
  cpSync(f, "dist/" + f, { recursive: true });
