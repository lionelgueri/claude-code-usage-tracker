// Suivi Conso Claude Code — collecteur local (exécuté par l'application installée).
// Lit uniquement des compteurs : tokens, modèles, horodatages, titres et sections des sessions.
// Le texte des conversations n'est jamais extrait ni renvoyé.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const readline = require('readline');
const { execSync } = require('child_process');

const VERSION = '0.6.1';
const CCUSAGE = process.env.SCC_CCUSAGE || 'ccusage@20.1.4';
const SKIP_CCUSAGE = process.env.SCC_SKIP_CCUSAGE === '1';
const HOME = os.homedir();
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude');
const PROJ_DIR = path.join(CLAUDE_DIR, 'projects');
const JOURS_FENETRE = 30;
const W = { in: 1, out: 5, cc: 1.25, cr: 0.1 }; // unités pondérées

const out = { ok: true, version: VERSION, collecteLe: new Date().toISOString(), machine: os.hostname(), platform: process.platform + ' ' + process.arch, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, erreurs: [] };
const err = (etape, e) => out.erreurs.push({ etape, message: String((e && e.message) || e).slice(0, 300) });

// ---------- dates locales ----------
const pad = (n) => String(n).padStart(2, '0');
const jourLocal = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const maintenant = new Date();
const aujourdhui = jourLocal(maintenant);
const debutSemaine = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const lundi = debutSemaine(maintenant);
const lundiPrec = new Date(lundi); lundiPrec.setDate(lundi.getDate() - 7);
const limite30 = maintenant.getTime() - JOURS_FENETRE * 86400000;

// ---------- emplacements de Claude Desktop ----------
function dossierAppClaude() {
  if (process.platform === 'win32') return path.join(process.env.APPDATA || path.join(HOME, 'AppData', 'Roaming'), 'Claude');
  if (process.platform === 'darwin') return path.join(HOME, 'Library', 'Application Support', 'Claude');
  return path.join(process.env.XDG_CONFIG_HOME || path.join(HOME, '.config'), 'Claude');
}

// ---------- ccusage ----------
let syntaxe = null;
function ccusage(args) {
  const env = Object.assign({}, process.env, { CCUSAGE_TELEMETRY_DISABLED: '1', DO_NOT_TRACK: '1', LOG_LEVEL: '0', NO_COLOR: '1' });
  const essais = syntaxe ? [syntaxe] : ['claude ', ''];
  let derniere;
  for (const pre of essais) {
    try {
      const txt = execSync(`npx -y ${CCUSAGE} ${pre}${args}`, { env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
      const i = txt.search(/[\[{]/);
      if (i < 0) throw new Error('Sortie sans JSON');
      const json = JSON.parse(txt.slice(i));
      syntaxe = pre;
      return json;
    } catch (e) { derniere = e; }
  }
  throw derniere;
}
// Prix : ccusage télécharge la grille de prix publique à jour (aucune donnée envoyée).
// Sa grille intégrée (--offline) ignore les modèles sortis après sa publication : elle ne sert qu'en secours.
let prixHorsLigne = false;
function ccusagePrix(args) {
  if (!prixHorsLigne) { try { return ccusage(args); } catch (e) { prixHorsLigne = true; } }
  return ccusage(args + ' --offline');
}
const tableau = (json, cles) => { if (Array.isArray(json)) return json; for (const k of cles) if (Array.isArray(json && json[k])) return json[k]; for (const v of Object.values(json || {})) if (Array.isArray(v)) return v; return []; };
const nb = (o, cles) => { for (const k of cles) if (typeof (o && o[k]) === 'number') return o[k]; return 0; };

function collecteCcusage() {
  const res = { daily: [], blocActif: null, coutsSessions: {} };
  if (SKIP_CCUSAGE) return res;
  try {
    const j = ccusagePrix('daily --json --breakdown --mode calculate');
    const sansPrix = new Set();
    res.daily = tableau(j, ['daily', 'data']).map((r) => {
      const models = {};
      for (const m of r.modelBreakdowns || r.breakdown || []) {
        const n = m.modelName || m.model; if (!n) continue;
        const c = nb(m, ['cost', 'totalCost', 'costUSD']);
        const tk = nb(m, ['inputTokens']) + nb(m, ['outputTokens']) + nb(m, ['cacheCreationTokens']) + nb(m, ['cacheReadTokens']);
        if (c === 0 && tk > 100000 && !/synthetic/.test(n) && String(r.date || '').slice(0, 10) >= jourLocal(new Date(limite30))) sansPrix.add(n);
        models[n] = Math.round(c * 100) / 100;
      }
      return { date: String(r.date || r.period || '').slice(0, 10), cout: Math.round(nb(r, ['totalCost', 'costUSD', 'cost']) * 100) / 100, tokens: nb(r, ['totalTokens', 'tokens']), modeles: models };
    }).filter((r) => r.date);
    if (sansPrix.size) err('prix', 'Prix inconnu pour ' + [...sansPrix].join(', ') + ' : coût compté à 0. Vérifie que ce PC a accès à Internet.');
  } catch (e) { err('ccusage daily', e); }
  try {
    const j = ccusagePrix('blocks --active --json --mode calculate');
    const b = tableau(j, ['blocks', 'data'])[0];
    if (b) {
      const proj = b.projection || {};
      res.blocActif = { debut: b.startTime || null, fin: b.endTime || null, cout: Math.round(nb(b, ['costUSD', 'totalCost', 'cost']) * 100) / 100, coutHeure: Math.round(nb(b.burnRate || {}, ['costPerHour']) * 100) / 100, projection: Math.round(nb(proj, ['totalCost', 'costUSD']) * 100) / 100 };
    }
  } catch (e) { err('ccusage blocks', e); }
  try {
    const j = ccusagePrix('session --json --mode calculate');
    for (const s of tableau(j, ['sessions', 'data'])) {
      const id = String(s.sessionId || s.id || '').split(/[\\/]/).pop();
      if (id) res.coutsSessions[id] = Math.round(nb(s, ['totalCost', 'costUSD', 'cost']) * 100) / 100;
    }
  } catch (e) { err('ccusage session', e); }
  return res;
}

// ---------- métadonnées Desktop : titres et sections ----------
function lireJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } }
function metaDesktop() {
  const parCli = {};
  const base = path.join(dossierAppClaude(), 'claude-code-sessions');
  const parcourir = (dir, prof) => {
    let entrees = [];
    try { entrees = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entrees) {
      const p = path.join(dir, e.name);
      if (e.isDirectory() && prof < 4) parcourir(p, prof + 1);
      else if (e.isFile() && /^local_.*\.json$/.test(e.name)) {
        const j = lireJson(p);
        const cli = j && (j.cliSessionId || j.sessionId);
        if (cli) parCli[cli] = { local: e.name.replace(/\.json$/, ''), titre: j.title || j.name || null, archivee: !!(j.isArchived || j.archived || j.archivedAt) };
      }
    }
  };
  parcourir(base, 0);
  // Sections : format interne non documenté, lu avec prudence.
  const sectionDe = {};
  let nbSections = 0;
  try {
    const cfg = lireJson(path.join(dossierAppClaude(), 'claude_desktop_config.json')) || {};
    const scopes = (((cfg.preferences || {}).epitaxyPrefs || {})['dframe-group-scopes']) || {};
    const noms = {};
    const ramasser = (o, prof) => {
      if (!o || typeof o !== 'object' || prof > 6) return;
      if (Array.isArray(o)) { o.forEach((x) => ramasser(x, prof + 1)); return; }
      const n = o.name || o.title || o.label;
      if (o.id != null && typeof n === 'string') noms[String(o.id)] = n;
      for (const [k, v] of Object.entries(o)) if (k !== 'assignments') ramasser(v, prof + 1);
    };
    ramasser(scopes, 0);
    const vus = new Set();
    for (const s of Object.values(scopes)) {
      for (const [k, v] of Object.entries((s && s.assignments) || {})) {
        if (!k.startsWith('code:')) continue;
        const brut = v && typeof v === 'object' ? (v.name || v.title || v.id || v.sectionId) : v;
        const nom = noms[String(brut)] || (typeof brut === 'string' ? brut : null);
        if (nom) { sectionDe[k.slice(5)] = nom; vus.add(nom); }
      }
    }
    nbSections = vus.size;
  } catch (e) { err('sections', e); }
  return { parCli, sectionDe, nbSections };
}

// ---------- journaux JSONL : compteurs uniquement ----------
function fenetreDe(modele, maxCtx) {
  if (maxCtx > 200000) return 1000000;
  return /opus-5|sonnet-5|fable|mythos|\[1m\]/i.test(modele || '') ? 1000000 : 200000;
}
let versionCC = null;
const famille = (m) => (/opus/i.test(m) ? 'opus' : /sonnet/i.test(m) ? 'sonnet' : /haiku/i.test(m) ? 'haiku' : /fable|mythos/i.test(m) ? 'fable' : 'autre');
function plusRecente(a, b) {
  if (!b) return true;
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); }
  return false;
}
// Réglages de Claude Code utiles au suivi : seulement ces clés, jamais le reste du fichier (qui peut contenir des secrets).
function lireConfigClaude() {
  let st = {};
  try { st = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'settings.json'), 'utf8')); } catch { return null; }
  const env = st.env || {};
  const val = (v) => (v === undefined ? null : v);
  return {
    promptCacheTtl: val(st.promptCacheTtl), autoCompactWindow: val(st.autoCompactWindow), idleCompaction: val(st.idleCompaction),
    crossSessionInbound: val(st.crossSessionInbound), MAX_MCP_OUTPUT_TOKENS: val(env.MAX_MCP_OUTPUT_TOKENS), BASH_MAX_OUTPUT_LENGTH: val(env.BASH_MAX_OUTPUT_LENGTH),
    nbPlugins: Object.values(st.enabledPlugins || {}).filter(Boolean).length, modele: typeof st.model === 'string' ? st.model : null,
  };
}

async function analyserSession(fichier) {
  const s = { premiere: null, derniere: null, tours: 0, reponses: 0, contexteActuel: 0, maxCtx: 0, tendance: [], dernierModele: null, sommeSortie: 0, units30j: 0, unitsJour: 0, unitsSem: 0, unitsSemPrec: 0, cacheRead30j: 0, cacheCreate30j: 0, unitsReconstruction30j: 0, reconstructions30j: 0, unitsPause30j: 0, pauses30j: 0, ctxDepart: 0, parModele: {}, dossier: null, changementsModele30j: 0, unitsChangement30j: 0, paires: {} };
  let modelePrec = null;
  let dernierMs = 0;
  const vus = new Set();
  let ctxTour = 0;
  const rl = readline.createInterface({ input: fs.createReadStream(fichier, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const ligne of rl) {
    if (!ligne || (ligne.indexOf('"usage"') < 0 && ligne.indexOf('"type":"user"') < 0)) continue;
    let o; try { o = JSON.parse(ligne); } catch { continue; }
    if (!s.dossier && o.cwd) s.dossier = String(o.cwd).split(/[\\/]/).filter(Boolean).pop() || null;
    if (o.type === 'user' && !o.isMeta && !o.isSidechain) {
      const c = o.message && o.message.content;
      const outil = Array.isArray(c) && c.some((x) => x && x.type === 'tool_result');
      if (!outil) { s.tours++; if (ctxTour) s.tendance.push(ctxTour); }
      continue;
    }
    const m = o.message;
    const u = m && m.usage;
    if (o.type !== 'assistant' || !u) continue;
    const cle = (m.id || '') + ':' + (o.requestId || '');
    if (m.id && vus.has(cle)) continue;
    vus.add(cle);
    const t = new Date(o.timestamp || 0);
    if (isNaN(t)) continue;
    const inp = u.input_tokens || 0, outp = u.output_tokens || 0, cc = u.cache_creation_input_tokens || 0, cr = u.cache_read_input_tokens || 0;
    const ctx = inp + cc + cr;
    const unites = inp * W.in + outp * W.out + cc * W.cc + cr * W.cr;
    s.reponses++;
    s.sommeSortie += outp;
    s.contexteActuel = ctx; ctxTour = ctx;
    if (ctx > s.maxCtx) s.maxCtx = ctx;
    if (m.model && m.model !== '<synthetic>') s.dernierModele = m.model;
    if (o.version && plusRecente(o.version, versionCC)) versionCC = o.version;
    const iso = t.toISOString();
    if (!s.premiere || iso < s.premiere) s.premiere = iso;
    if (!s.derniere || iso > s.derniere) s.derniere = iso;
    const ms = t.getTime();
    if (!s.ctxDepart) s.ctxDepart = ctx;
    const apresPause = dernierMs && ms - dernierMs >= 5 * 60000;
    dernierMs = Math.max(dernierMs, ms);
    if (ms >= limite30) {
      s.units30j += unites; s.cacheRead30j += cr; s.cacheCreate30j += cc;
      if (cc >= 20000 && cc >= 0.5 * ctx) {
        s.reconstructions30j++; s.unitsReconstruction30j += cc * W.cc;
        // Reconstruction après une pause de 5 minutes ou plus : le cache avait expiré.
        if (apresPause) { s.pauses30j++; s.unitsPause30j += cc * W.cc; }
      }
      // Changement de modèle dans la conversation principale : tout le contexte est recalculé.
      if (!o.isSidechain && m.model && m.model !== '<synthetic>') {
        if (modelePrec && m.model !== modelePrec) { s.changementsModele30j++; s.unitsChangement30j += cc * W.cc; const k = [famille(modelePrec), famille(m.model)].sort().join('+'); s.paires[k] = (s.paires[k] || 0) + 1; }
        modelePrec = m.model;
      }
      const mod = m.model || 'inconnu';
      s.parModele[mod] = (s.parModele[mod] || 0) + unites;
    }
    if (jourLocal(t) === aujourdhui) s.unitsJour += unites;
    if (ms >= lundi.getTime()) s.unitsSem += unites;
    else if (ms >= lundiPrec.getTime()) s.unitsSemPrec += unites;
  }
  if (ctxTour) s.tendance.push(ctxTour);
  s.tendance = s.tendance.slice(-21);
  return s;
}

async function collecteSessions(meta, couts) {
  const liste = [];
  let dossiers = [];
  try { dossiers = fs.readdirSync(PROJ_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()); } catch (e) { err('journaux', e); return liste; }
  out.nbDossiersProjets = dossiers.length;
  for (const d of dossiers) {
    const dir = path.join(PROJ_DIR, d.name);
    let fichiers = [];
    try { fichiers = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')); } catch { continue; }
    for (const f of fichiers) {
      const p = path.join(dir, f);
      let st; try { st = fs.statSync(p); } catch { continue; }
      if (st.mtimeMs < limite30) continue;
      const id = f.replace(/\.jsonl$/, '');
      try {
        const s = await analyserSession(p);
        if (!s.reponses) continue;
        const md = meta.parCli[id] || null;
        const total = Object.values(s.parModele).reduce((a, b) => a + b, 0) || 1;
        const opus = Object.entries(s.parModele).filter(([k]) => /opus|fable|mythos/i.test(k)).reduce((a, [, v]) => a + v, 0);
        const joursActifs = Math.max(1, (new Date(s.derniere) - new Date(s.premiere)) / 86400000);
        liste.push({
          id, titre: md ? md.titre : null, section: md ? (meta.sectionDe[md.local] || null) : null, dossier: s.dossier || d.name,
          desktop: !!md, archivee: md ? md.archivee : false, premiere: s.premiere, derniere: s.derniere, tours: s.tours, reponses: s.reponses,
          contexteActuel: s.contexteActuel, fenetre: fenetreDe(s.dernierModele, s.maxCtx), tendance: s.tendance, dernierModele: s.dernierModele,
          sortieMoyenne: Math.round(s.sommeSortie / s.reponses), units30j: Math.round(s.units30j), unitsJour: Math.round(s.unitsJour), unitsSem: Math.round(s.unitsSem), unitsSemPrec: Math.round(s.unitsSemPrec),
          cacheRead30j: s.cacheRead30j, cacheCreate30j: s.cacheCreate30j, reconstructions30j: s.reconstructions30j,
          partReconstruction: Math.round((s.unitsReconstruction30j / total) * 100) / 100,
          changementsModele30j: s.changementsModele30j, partChangement: Math.round((s.unitsChangement30j / total) * 100) / 100,
          opusSonnet: (s.paires['opus+sonnet'] || 0) >= Math.max(2, s.changementsModele30j * 0.6),
          pauses30j: s.pauses30j, partPause: Math.round((s.unitsPause30j / total) * 100) / 100, ctxDepart: s.ctxDepart,
          partOpus: Math.round((opus / total) * 100) / 100,
          modeles: Object.fromEntries(Object.entries(s.parModele).map(([k, v]) => [k, Math.round(v / total * 100) / 100])),
          reponsesParJour: Math.round(s.reponses / Math.min(joursActifs, JOURS_FENETRE) * 10) / 10,
          cout30j: couts[id] != null ? couts[id] : null,
        });
      } catch (e) { err('session ' + id.slice(0, 8), e); }
    }
  }
  // Coût estimé quand ccusage n'a pas donné celui de la session : au prorata des unités.
  const connus = liste.filter((s) => s.cout30j != null && s.units30j > 0);
  const ratio = connus.length ? connus.reduce((a, s) => a + s.cout30j, 0) / connus.reduce((a, s) => a + s.units30j, 0) : null;
  for (const s of liste) if (s.cout30j == null) { s.coutEstime = true; s.cout30j = ratio != null ? Math.round(s.units30j * ratio * 100) / 100 : null; }
  liste.sort((a, b) => b.units30j - a.units30j);
  return liste.slice(0, 80);
}

(async () => {
  try {
    const cc = collecteCcusage();
    out.daily = cc.daily.slice(-120);
    out.blocActif = cc.blocActif;
    out.ccusage = CCUSAGE + (syntaxe != null ? (syntaxe ? ' (sous-commande claude)' : '') : '');
    const meta = metaDesktop();
    out.nbSections = meta.nbSections;
    out.nbSessionsDesktop = Object.keys(meta.parCli).length;
    out.sessions = await collecteSessions(meta, cc.coutsSessions);
    out.versionClaudeCode = versionCC;
    out.configClaude = lireConfigClaude();
    if (!out.daily.length && !SKIP_CCUSAGE) out.ok = false;
  } catch (e) { out.ok = false; err('collecte', e); }
  process.stdout.write('@@SCC@@' + JSON.stringify(out) + '@@FIN@@');
})();
