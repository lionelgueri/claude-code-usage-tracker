import { test } from "node:test";
import assert from "node:assert/strict";
import { chargerCalculs } from "./helpers.mjs";

const { calculer, nomModele, definirLangue, fmtUsd } = await chargerCalculs();
const now = new Date("2026-12-16T16:30:00");
const jl = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const daily = (base) => Array.from({ length: 70 }, (_, k) => { const d = new Date(now); d.setDate(d.getDate() - (69 - k)); return { date: jl(d), cout: base, tokens: 1e6, modeles: { "claude-opus-5-5": base * 0.9, "claude-haiku-5-5": base * 0.1 } }; });
const session = (o) => Object.assign({ id: "s" + Math.random(), titre: "Session", section: null, dossier: "projet", desktop: true, archivee: false, premiere: "2026-12-01T10:00:00Z", derniere: "2026-12-16T15:00:00Z", tours: 30, reponses: 200, contexteActuel: 200000, fenetre: 1000000, tendance: [], dernierModele: "claude-opus-5-5", sortieMoyenne: 900, units30j: 5e7, unitsJour: 0, unitsSem: 0, unitsSemPrec: 0, reconstructions30j: 0, partReconstruction: 0, partOpus: 1, reponsesParJour: 50, cout30j: 100 }, o);

function scenario(extra = {}) {
  return calculer(Object.assign({
    machines: [{ machine: "PC-A", collecteLe: "2026-12-16T15:00:00Z", statut: "succes" }, { machine: "PC-B", collecteLe: "2026-12-16T09:00:00Z", statut: "succes" }],
    conso: [{ machine: "PC-A", daily: daily(10) }, { machine: "PC-B", daily: daily(30) }],
    sessions: [{ machine: "PC-A", sessions: [session({ titre: "Gouffre", section: "CLIENT", unitsJour: 5e6, unitsSem: 3e7, contexteActuel: 700000, tendance: Array.from({ length: 21 }, (_, i) => 100000 + i * 20000) }), session({ titre: "Courte", sortieMoyenne: 100, unitsSem: 1e6 })] }],
    historique: [], reglages: { forfait: "Ultra", prixUsd: 200, prixLocal: 180, plafondCreditsUsd: 200 },
    releves: [{ releveLe: "2026-12-16T10:00:00Z", quotaSemainePct: 85, depenseMois: 180, limiteMois: 200, devise: "EUR" }],
    maintenant: now,
  }, extra));
}

test("indicateurs : jour, semaine, projection, moyenne des 4 semaines", () => {
  const C = scenario();
  assert.equal(C.kpi.jour, 40);
  assert.equal(Math.round(C.kpi.moyenne4), 280);
  assert.ok(C.kpi.projection > C.kpi.semaine);
});

test("conversion des montants du compte en dollars au taux du forfait", () => {
  const C = scenario();
  assert.equal(Math.round(C.kpi.compte.creditsMoisUsd), 200);
});

test("règles de session : gouffre, contexte lourd, contexte qui gonfle, modèle surdimensionné", () => {
  const regles = scenario().sessionsT.flatMap((s) => s.recos.map((r) => r.regle));
  for (const r of ["gouffre", "contexte-lourd", "contexte-gonfle", "modele"]) assert.ok(regles.includes(r), r);
});

test("alertes du compte : limite hebdomadaire et plafond de crédits", () => {
  const titres = scenario().alertes.map((a) => a.titre);
  assert.ok(titres.includes("Limite hebdomadaire"));
  assert.ok(titres.includes("Plafond de crédits"));
});

test("santé : machine sans collecte récente signalée en orange", () => {
  const b = scenario().sante.find((s) => s.machine === "PC-B");
  assert.equal(b.niveau, "orange");
});

test("noms de modèles lisibles", () => {
  assert.equal(nomModele("claude-opus-5-5"), "Opus 5.5");
  assert.equal(nomModele("claude-sonnet-5-20261001"), "Sonnet 5");
});

test("règle « pauses coûteuses » et contexte absolu au-delà de 400 k", () => {
  const C = scenario({ sessions: [{ machine: "PC-A", sessions: [
    session({ titre: "Pauses", pauses30j: 5, partPause: 0.3, reconstructions30j: 6, partReconstruction: 0.35, unitsSem: 2e6 }),
    session({ titre: "Gros", contexteActuel: 450000, fenetre: 1000000, unitsSem: 1e6 }),
  ] }] });
  const r = (n) => C.sessionsT.find((s) => s.titre === n).recos.map((x) => x.regle);
  assert.ok(r("Pauses").includes("pause"));
  assert.ok(!r("Pauses").includes("reconstruction"), "les reconstructions dues aux pauses ne sont pas comptées deux fois");
  assert.ok(r("Gros").includes("contexte-absolu"));
});

test("coût fixe élevé : alerte et action quand le démarrage médian dépasse le seuil", () => {
  const C = scenario({ sessions: [{ machine: "PC-A", sessions: [1, 2, 3].map((i) => session({ titre: "S" + i, ctxDepart: 95000, unitsSem: 1e6 })) }] });
  assert.ok(C.alertes.some((a) => a.cle === "cout-fixe"));
  assert.equal(C.kpi.coutFixe, 95000);
  const a = C.alertes.find((x) => x.cle === "cout-fixe");
  assert.ok(a.texte.includes("S1") && a.texte.includes("PC-A"), "l'alerte nomme les sessions concernées");
  assert.ok(C.sessionsT.find((s) => s.titre === "S1").recos.some((x) => x.regle === "demarrage"), "chaque session lourde a sa propre recommandation");
});

test("alertes générales : elles citent les sessions qui pèsent le plus", () => {
  const C = scenario({});
  const q = C.alertes.find((x) => x.cle === "quota");
  assert.ok(q && q.texte.includes("Gouffre"), q && q.texte);
});

test("anglais : textes traduits et montants au format américain", async () => {
  const { readFileSync } = await import("node:fs");
  const en = JSON.parse(readFileSync("locales/en.json", "utf8"));
  definirLangue("auto", { en }, "en-GB");
  try {
    const C = scenario();
    assert.ok(C.alertes.some((a) => a.titre === "Weekly limit"));
    assert.equal(fmtUsd(1234.5, 0), "$1,235");
    assert.ok(C.sessionsT.some((s) => s.recos.some((r) => r.message.startsWith("Context at"))));
  } finally { definirLangue("fr", { en }, "fr"); }
});

test("chaque texte passé à t() a sa traduction anglaise", async () => {
  const { readFileSync } = await import("node:fs");
  const en = JSON.parse(readFileSync("locales/en.json", "utf8"));
  const page = readFileSync("src/app.html", "utf8");
  const manquants = [...page.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse('"' + m[1] + '"')).filter((k) => !(k in en));
  assert.deepEqual([...new Set(manquants)], []);
});

test("santé : un PC sans collecte depuis la veille reste orange la nuit et au petit matin", () => {
  const matin = new Date("2026-12-17T06:50:00");
  const C = scenario({ maintenant: matin, machines: [{ machine: "PC-A", collecteLe: "2026-12-16T16:51:00", statut: "succes" }, { machine: "PC-B", collecteLe: "2026-12-16T21:50:00", statut: "succes" }] });
  assert.equal(C.sante.find((x) => x.machine === "PC-A").niveau, "orange");
  assert.equal(C.sante.find((x) => x.machine === "PC-B").niveau, "ok", "la dernière collecte de la veille au soir est normale");
});

test("compte : un relevé partiel n'efface pas les crédits du relevé précédent", () => {
  const C = scenario({ releves: [
    { releveLe: "2026-12-16T10:00:00Z", quotaSemainePct: 10, depenseMois: 147.67, limiteMois: 200, devise: "EUR" },
    { releveLe: "2026-12-16T15:00:00Z", quotaSemainePct: 11, depenseMois: null, limiteMois: null, devise: null },
  ] });
  assert.equal(C.kpi.compte.quotaPct, 11);
  assert.ok(C.kpi.compte.creditsMoisUsd > 150, String(C.kpi.compte.creditsMoisUsd));
});

test("changements de modèle : recommandation nommée, avec la mention opusplan si Opus et Sonnet alternent", () => {
  const C = scenario({ sessions: [{ machine: "PC-A", sessions: [session({ titre: "Alterne", changementsModele30j: 6, partChangement: 0.2, opusSonnet: true }), session({ titre: "Stable", changementsModele30j: 1 })] }] });
  const r = C.sessionsT.find((s) => s.titre === "Alterne").recos.find((x) => x.regle === "modele-change");
  assert.ok(r && r.message.includes("opusplan"), r && r.message);
  assert.ok(!C.sessionsT.find((s) => s.titre === "Stable").recos.some((x) => x.regle === "modele-change"));
});
