import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

// Journaux Claude Code synthétiques, avec du texte « secret » qui ne doit jamais ressortir.
function fixtures() {
  const home = mkdtempSync(join(tmpdir(), "ccut-home-"));
  const proj = join(home, ".claude", "projects", "C--work-demo");
  // Emplacement du dossier de Claude Desktop selon le système, comme dans le collecteur.
  const app = process.platform === "win32" ? join(home, "AppData", "Roaming", "Claude")
    : process.platform === "darwin" ? join(home, "Library", "Application Support", "Claude")
    : join(home, ".config", "Claude");
  mkdirSync(proj, { recursive: true });
  mkdirSync(join(app, "claude-code-sessions", "acc", "org"), { recursive: true });
  const now = Date.now(), lignes = [];
  let ctx = 50000;
  for (let t = 0; t < 25; t++) {
    lignes.push(JSON.stringify({ type: "user", cwd: "/work/demo", timestamp: new Date(now - 3600e3 + t * 60e3).toISOString(), message: { role: "user", content: "TEXTE-SECRET " + t } }));
    for (let r = 0; r < 3; r++) {
      ctx += 4000;
      const id = "m" + t + "_" + r;
      const l = JSON.stringify({ type: "assistant", version: t < 20 ? "2.1.250" : "2.1.300", requestId: "q" + id, timestamp: new Date(now - 3600e3 + t * 60e3 + r * 1000).toISOString(), message: { id, model: t >= 10 && t < 12 ? "claude-sonnet-5-5" : "claude-opus-5-5", content: [{ type: "text", text: "REPONSE-SECRETE" }], usage: { input_tokens: 10, output_tokens: 150, cache_creation_input_tokens: 3000, cache_read_input_tokens: ctx - 3000 } } });
      lignes.push(l, l); // doublon volontaire
    }
  }
  writeFileSync(join(proj, "abcd-1234.jsonl"), lignes.join("\n"));
  writeFileSync(join(home, ".claude", "settings.json"), JSON.stringify({ autoCompactWindow: 400000, env: { ANTHROPIC_API_KEY: "SECRET-CLE", BASH_MAX_OUTPUT_LENGTH: "20000" }, enabledPlugins: { a: true, b: true, c: false } }));
  writeFileSync(join(app, "claude-code-sessions", "acc", "org", "local_x.json"), JSON.stringify({ cliSessionId: "abcd-1234", title: "Démo" }));
  writeFileSync(join(app, "claude_desktop_config.json"), JSON.stringify({ preferences: { epitaxyPrefs: { "dframe-group-scopes": { s: { sections: [{ id: "a", name: "SECTION A" }], assignments: { "code:local_x": "a" } } } } } }));
  return home;
}

test("le collecteur ne renvoie que des compteurs, dédoublonnés, avec titre et section", () => {
  const home = fixtures();
  const out = execFileSync(process.execPath, ["src/collector.cjs"], { env: { ...process.env, HOME: home, USERPROFILE: home, APPDATA: join(home, "AppData", "Roaming"), XDG_CONFIG_HOME: join(home, ".config"), CLAUDE_CONFIG_DIR: "", SCC_SKIP_CCUSAGE: "1" }, encoding: "utf8" });
  assert.ok(!/SECRET/.test(out), "aucun texte de conversation dans la sortie");
  const o = JSON.parse(out.match(/@@SCC@@([\s\S]*)@@FIN@@/)[1]);
  const s = o.sessions[0];
  assert.equal(s.reponses, 75);
  assert.equal(s.tours, 25);
  assert.equal(s.titre, "Démo");
  assert.equal(s.section, "SECTION A");
  assert.equal(s.dossier, "demo");
  assert.equal(s.ctxDepart, 54010, "contexte de la première réponse");
  assert.equal(s.pauses30j, 0, "aucune pause de 5 minutes dans ces journaux");
  assert.equal(s.changementsModele30j, 2, "Opus puis Sonnet, puis retour à Opus");
  assert.equal(o.versionClaudeCode, "2.1.300");
  assert.deepEqual([o.configClaude.autoCompactWindow, o.configClaude.BASH_MAX_OUTPUT_LENGTH, o.configClaude.nbPlugins, o.configClaude.promptCacheTtl], [400000, "20000", 2, null]);
});
