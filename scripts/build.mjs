// Assemble l'artefact : la page (src/app.html) + le collecteur (src/collector.cjs) en un seul fichier dist/index.html.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const page = readFileSync("src/app.html", "utf8");
const collector = readFileSync("src/collector.cjs", "utf8");
const ligne = readFileSync("src/ligne-etat.cjs", "utf8");
if (/<\/script/i.test(ligne)) throw new Error("La ligne d'état ne doit pas contenir </script>.");
if (/<\/script/i.test(collector)) throw new Error("Le collecteur ne doit pas contenir </script>.");
if (!page.includes("/*@@COLLECTOR@@*/")) throw new Error("Marqueur du collecteur absent de src/app.html.");
if (!page.includes("/*@@LOCALES@@*/")) throw new Error("Marqueur des langues absent de src/app.html.");

// Langues : locales/<code>.json, clé = texte français d'origine ; les clés commençant par « _ » sont des métadonnées.
const locales = {};
for (const f of readdirSync("locales").filter((x) => x.endsWith(".json")).sort()) {
  const code = f.slice(0, -5);
  const brut = JSON.parse(readFileSync("locales/" + f, "utf8"));
  locales[code] = Object.fromEntries(Object.entries(brut).filter(([k]) => !k.startsWith("_")));
}
const localesJson = JSON.stringify(locales).replace(/</g, "\\u003c");

mkdirSync("dist", { recursive: true });
const html = page.replace("/*@@LOCALES@@*/", () => localesJson).replace("/*@@COLLECTOR@@*/", () => collector).replace("/*@@LIGNE@@*/", () => ligne);
writeFileSync("dist/index.html", html);
copyFileSync("assets/cover.jpg", "dist/thumb.jpg");
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
if (!page.includes(`const VERSION_APP = "${version}";`)) throw new Error("VERSION_APP de src/app.html différente de package.json (" + version + ").");
writeFileSync("dist/version.json", JSON.stringify({ version }) + "\n");

const sum = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
writeFileSync("dist/SHA256SUMS", `${sum("dist/index.html")}  index.html\n${sum("dist/thumb.jpg")}  thumb.jpg\n`);
console.log("dist/index.html", html.length, "octets");
