import { test } from "node:test";
import assert from "node:assert/strict";
import { chargerCalculs } from "./helpers.mjs";

const { calculer, nomModele } = await chargerCalculs();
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
