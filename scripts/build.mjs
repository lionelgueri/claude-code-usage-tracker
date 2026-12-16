// Assemble l'artefact : la page (src/app.html) + le collecteur (src/collector.cjs) en un seul fichier dist/index.html.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";

const page = readFileSync("src/app.html", "utf8");
const collector = readFileSync("src/collector.cjs", "utf8");
if (/<\/script/i.test(collector)) throw new Error("Le collecteur ne doit pas contenir </script>.");
if (!page.includes("/*@@COLLECTOR@@*/")) throw new Error("Marqueur du collecteur absent de src/app.html.");

mkdirSync("dist", { recursive: true });
const html = page.replace("/*@@COLLECTOR@@*/", () => collector);
writeFileSync("dist/index.html", html);
copyFileSync("assets/cover.jpg", "dist/thumb.jpg");

const sum = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
writeFileSync("dist/SHA256SUMS", `${sum("dist/index.html")}  index.html\n${sum("dist/thumb.jpg")}  thumb.jpg\n`);
console.log("dist/index.html", html.length, "octets");
