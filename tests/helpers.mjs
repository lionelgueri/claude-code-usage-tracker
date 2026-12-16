import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// Extrait le bloc de calcul (entre @@CALC-START et @@CALC-END) de la page pour le tester sans navigateur.
export async function chargerCalculs() {
  const page = readFileSync("src/app.html", "utf8");
  const bloc = page.split("// @@CALC-START")[1].split("// @@CALC-END")[0];
  const f = join(mkdtempSync(join(tmpdir(), "ccut-")), "calc.mjs");
  writeFileSync(f, bloc + "\nexport { calculer, reglagesComplets, nomModele, DEFAUTS, definirLangue, t, fmtUsd };\n");
  return import(pathToFileURL(f).href);
}
