#!/usr/bin/env node
// Suivi Conso Claude Code : ligne d'état de Claude Code.
// Claude Code lance ce programme après chaque réponse et lui passe, sur l'entrée standard, un paquet JSON documenté
// (https://code.claude.com/docs/en/statusline). Ce programme en recopie uniquement les limites du forfait
// (rate_limits.five_hour et rate_limits.seven_day : pourcentage utilisé et heure de réinitialisation)
// dans ~/.claude/suivi-conso/limites.json. Il n'envoie rien sur internet et ne lit rien d'autre.
// Si une autre ligne d'état existait avant, elle est appelée ensuite et son affichage est conservé.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

const DOSSIER = path.join(os.homedir(), '.claude', 'suivi-conso');
const FICHIER = path.join(DOSSIER, 'limites.json');
const PRECEDENTE = path.join(DOSSIER, 'precedente.json');

let brut = '';
try { brut = fs.readFileSync(0, 'utf8'); } catch {}
let entree = {};
try { entree = JSON.parse(brut || '{}'); } catch {}

const iso = (s) => (typeof s === 'number' && s > 0 ? new Date(s * 1000).toISOString() : null);
const fenetre = (f) => (f && typeof f.used_percentage === 'number' ? { pct: Math.round(f.used_percentage * 10) / 10, reset: iso(f.resets_at) } : null);

let ancien = {};
try { ancien = JSON.parse(fs.readFileSync(FICHIER, 'utf8')); } catch {}
const maintenant = new Date().toISOString();
const rl = entree.rate_limits || null;
const nouveau = Object.assign({}, ancien, { dernierAppel: maintenant, version: entree.version || null });
if (rl && (rl.five_hour || rl.seven_day)) {
  nouveau.limites = { maj: maintenant, cinqH: fenetre(rl.five_hour), semaine: fenetre(rl.seven_day) };
}
try {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const tmp = FICHIER + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(nouveau));
  fs.renameSync(tmp, FICHIER);
} catch {}

// Affichage : la ligne d'état d'avant si elle existe, sinon les limites.
let precedente = null;
try { precedente = JSON.parse(fs.readFileSync(PRECEDENTE, 'utf8')).command || null; } catch {}
if (precedente) {
  const r = spawnSync(precedente, { shell: true, input: brut, encoding: 'utf8', timeout: 5000, windowsHide: true });
  process.stdout.write(r.stdout || '');
} else {
  const l = nouveau.limites || {};
  const p = (f) => (f ? Math.round(f.pct) + ' %' : '—');
  process.stdout.write('5 h ' + p(l.cinqH) + ' · semaine ' + p(l.semaine) + '\n');
}
