#!/usr/bin/env node
/* Ski game – quelles actions automatiques sont dues maintenant ? (start lists à récupérer, manche 1 à publier, résultats à saisir)
   Usage : node tools/due.js [--now 2026-11-28T21:00:00Z]      Affiche une ligne par action ; rien = rien à faire.
   Lit js/data.js + data/time-overrides.json (heures de Paris), data/startlists.json, data/live.json, data/results.json. N'écrit rien. */
'use strict';
const fs = require('fs'), path = require('path');
const D = require('../js/data.js'), G = require('../js/game.js');
const root = path.join(__dirname, '..');
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8')); } catch (e) { return d; } };
const ov = rd('time-overrides.json', { races: {} }).races, sl = rd('startlists.json', { races: {} }).races, lv = rd('live.json', { races: {} }).races, rs = rd('results.json', { races: {} }).races;
const args = process.argv.slice(2), now = args.includes('--now') ? new Date(args[args.indexOf('--now') + 1]) : new Date();
const H = 3600e3, tech = (r) => r.disc === 'GS' || r.disc === 'SL';
Object.values(D.RACES).forEach((r0) => {
  const r = Object.assign({}, r0, ov[r0.id] ? { time: ov[r0.id].time } : {});
  if (r.cancelled || (ov[r0.id] && ov[r0.id].status === 'cancelled') || rs[r.id]) return;
  const start = G.raceStart(r), dt = (start - now) / H;
  if (dt > 0 && dt < 40 && !sl[r.id]) console.log(`STARTLIST ${r.id} ${r.place} ${r.disc} départ ${start.toISOString()} (dans ${dt.toFixed(1)} h)`);
  if (dt <= 0 && tech(r) && dt > -3 && !(lv[r.id] && lv[r.id].hasResults)) console.log(`LIVE_MANCHE1 ${r.id} ${r.place} ${r.disc} départ ${start.toISOString()}`);
  if (dt < -(tech(r) ? 3.25 : 1.25) && dt > -72) console.log(`RESULTATS ${r.id} ${r.place} ${r.disc} départ ${start.toISOString()} (il y a ${(-dt).toFixed(1)} h)`);
});
