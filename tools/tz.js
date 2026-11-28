/* Fuseaux des stations hors Europe/Paris : la page FIS donne l'heure locale, le jeu raisonne en heure de Paris. */
'use strict';
const PLACE_TZ = { 'Copper Mountain': 'America/Denver', 'Beaver Creek': 'America/Denver', 'Sun Valley': 'America/Boise', 'Killington': 'America/New_York', 'Tremblant': 'America/Toronto' };
const parts = (ms, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
/** Heure locale (jour mo/day, hh:mm) dans tz → { day, mo, time } en heure de Paris. */
function toParis(year, mo, day, time, tz) {
  if (!tz) return { day, mo, time };
  const [h, mi] = time.split(':').map(Number), asUtc = Date.UTC(year, mo - 1, day, h, mi);
  let inst = asUtc;
  for (let i = 0; i < 2; i++) { const q = parts(inst, tz); inst -= Date.UTC(+q.year, +q.month - 1, +q.day, +q.hour, +q.minute) - asUtc; }
  const q = parts(inst, 'Europe/Paris');
  return { day: +q.day, mo: +q.month, time: q.hour + ':' + q.minute };
}
module.exports = { PLACE_TZ, toParis };
