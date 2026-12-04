// Genera tools/narration.json a partir de data/content.js: textes de les fitxes, dels casos i de les càpsules.
// Cada entrada: [ [text que es mostra (subtítol), text que es pronuncia (opcional)] , ... ]
import { RAS } from '../data/content.js';
import { writeFileSync } from 'node:fs';
const strip = s => s.replace(/<\/?[a-z][^>]*>/gi, '');
const say = s => strip(s)
  .replace(/\b112\b/g, 'u u dos').replace(/\bAECID\b/g, 'aecid').replace(/\bONG\b/g, 'o ena ge').replace(/\bECHO\b/g, 'eco')
  .replace(/\bERCC\b/g, 'e erra ce ce').replace(/\bOCHA\b/g, 'ocha').replace(/\bPMA\b/g, 'pe ema a').replace(/\bUME\b/g, 'ume').replace(/\bPEM\b/g, 'pem')
  .replace(/\bOIG\b/g, 'o i ge').replace(/\bTPI\b/g, 'te pe i').replace(/\bTEDH\b/g, 'te e de hac').replace(/\bRSI\b/g, 'erra essa i').replace(/\bPNUD\b/g, 'pe nud')
  .replace(/\bCA\b/g, 'ce a').replace(/→/g, ', ').replace(/(\d+)–(\d+)/g, '$1 a $2').replace(/< ?1 h\b/g, 'menys d\'una hora').replace(/d'1 h\b/g, 'd\'una hora').replace(/\bMSF\b/g, 'Metges Sense Fronteres').replace(/\bOMS\b/g, 'o ema essa').replace(/\bUE\b/g, 'u e').replace(/< ?1 km/g, 'menys d\'un quilòmetre').replace(/> ?10 km/g, 'més de deu quilòmetres')
  .replace(/1–10 km/g, 'd\'un a deu quilòmetres').replace(/< ?6 h/g, 'menys de sis hores').replace(/> ?24 h/g, 'més de vint-i-quatre hores').replace(/≥ ?1\.000/g, 'mil o més').replace(/(\d) h\b/g, '$1 hores').replace(/(\d) km\b/g, '$1 quilòmetres').replace(/\s·\s/g, ', ');
const sentences = t => strip(t).split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú«0-9])/).filter(Boolean);
const out = {};
for (const ra of RAS) for (const L of ra.levels) {
  if (L.case) {
    out[L.audio] = sentences(L.intro).map(s => [s, say(s)]);
    for (const t of L.tasks) if (t.type === 'video') out[t.clip] = sentences(t.q).map(s => [s, say(s)]);
  } else {
    out[L.audio] = [[L.title + '.', say(L.title) + '.'], ...L.ideas.flatMap(([, t]) => sentences(t).map(s => [s, say(s)]))];
  }
}
const caps = {
  'capsula-ra1': ['Les emergències extraordinàries, en un minut.', 'Una emergència és ordinària quan els recursos del lloc n\'hi ha prou.', 'És extraordinària quan hi ha un desequilibri greu entre les necessitats i els recursos locals, i cal mobilitzar els poders públics.', 'El risc de desastre combina l\'amenaça, l\'exposició i la vulnerabilitat.', 'Si supera la capacitat de resposta, apareix el desastre.', 'Per l\'origen, els desastres són naturals, tecnològics, sociològics o biològics.', 'També es classifiquen pel temps i pel nombre de víctimes: menor, moderat o major.', 'Després s\'analitza l\'escenari: és evacuable o cal un hospital de campanya?', 'La cadena logística ho fa possible: valoració, aprovisionament, transport i distribució.'],
  'capsula-ra2': ['La gestió dels desastres, en un minut.', 'Un desastre passa per cinc fases: interdesastres, alerta, impacte, emergència i reconstrucció.', 'Gestionar-lo és planificar mesures de preparació, resposta i recuperació.', 'A Europa, el 112 és el número únic d\'emergències; a Espanya el gestionen les comunitats autònomes.', 'La protecció civil actua abans, durant i després, en tres àmbits: municipal, autonòmic i estatal.', 'Quan un país queda desbordat, llança una crida internacional.', 'Hi actuen organitzacions governamentals com l\'AECID, intergovernamentals com l\'ONU i la Unió Europea, i ONG com la Creu Roja.', 'Totes segueixen quatre principis: humanitat, neutralitat, imparcialitat i independència operativa.'],
};
for (const [k, v] of Object.entries(caps)) out[k] = v.map(s => [s, say(s)]);
writeFileSync(new URL('./narration.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => `${k}: ${v.length}`).join('\n'));
