/**
 * Klasagenda – gratis backend in Google Sheets (Google Apps Script)
 * ---------------------------------------------------------------
 * 1. Pas hieronder de pincode van de leraar en de klascode voor de ouders aan.
 * 2. Implementeren > Nieuwe implementatie > Web-app
 *    Uitvoeren als: Ik   ·   Wie heeft toegang: Iedereen
 * 3. Kopieer de web-app-URL en plak die in de Klasagenda (Instellingen > Verbinding).
 *
 * Alles wordt bewaard in de spreadsheet waaraan dit script gekoppeld is.
 */
const LERAAR_PIN = '1234';      // geheime pincode voor de leraar – VERANDER DIT
const OUDER_CODE = 'klas2b';    // code in de link voor de ouders – VERANDER DIT
const SHEET_ID = '';            // optioneel: ID van de spreadsheet (uit de URL) als het script er niet aan gekoppeld is

const STD_VAKKEN = ['lezen','taal','spelling','schrijven','wis','tafels','wt','mm','verkeer','lo','zwem','muz','rk','zed','alg','bib','uitstap','feest'];

function doGet() {
  return out({ ok: true, msg: 'Klasagenda-backend werkt. Plak deze URL in de app.' });
}

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: 'Ongeldige aanvraag' }); }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    return out(handle(p));
  } catch (x) {
    return out({ ok: false, err: 'Serverfout: ' + (x && x.message ? x.message : x) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- opslag ---------- */
function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}
function rows_(sh) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
}
const K = d => 'd' + d;              // prefix zodat Sheets een datum niet omzet
const D = k => String(k).slice(1);

function getSettings_() {
  const sh = sheet_('Instellingen', ['json']);
  const v = sh.getLastRow() >= 2 ? sh.getRange(2, 1).getValue() : '';
  try { if (v) return JSON.parse(v); } catch (x) {}
  return { klas: '2e leerjaar', school: '', leraar: '', vakken: STD_VAKKEN, eigen: [], leerlingen: [] };
}
function setSettings_(s) {
  const sh = sheet_('Instellingen', ['json']);
  sh.getRange(2, 1).setValue(JSON.stringify(s));
}
function tomorrow_() {
  return Utilities.formatDate(new Date(Date.now() + 864e5), 'Europe/Brussels', 'yyyy-MM-dd');
}
function today_() {
  return Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd');
}
function getDay_(datum) {
  const r = rows_(sheet_('Dagen', ['datum', 'json']));
  for (let i = 0; i < r.length; i++) if (r[i][0] === K(datum)) { try { return JSON.parse(r[i][1]); } catch (x) { return null; } }
  return null;
}
function setDay_(datum, day) {
  const sh = sheet_('Dagen', ['datum', 'json']);
  const r = rows_(sh), json = JSON.stringify(day);
  if (json.length > 49000) throw new Error('Deze dag bevat te veel tekst.');
  for (let i = 0; i < r.length; i++) if (r[i][0] === K(datum)) { sh.getRange(i + 2, 2).setValue(json); return; }
  sh.appendRow([K(datum), json]);
}

/* ---------- logica (dezelfde als de demo in index.html) ---------- */
const SIG_HDR = ['id', 'datum', 'kind', 'ouder', 'beeld', 't', 'kcode'];
const REA_HDR = ['id', 'datum', 'item', 'naam', 'tekst', 't', 'rol'];

function kidOf_(settings, c) {
  c = String(c || '').trim().toUpperCase();
  if (!c) return null;
  const ll = (settings.leerlingen || []).map(x => typeof x === 'string' ? { n: x, c: '' } : x);
  return ll.find(x => x.c && String(x.c).toUpperCase() === c) || null;
}

function handle(p) {
  const a = p.action;
  const T = String(p.pin || '') === LERAAR_PIN;
  const P = T || String(p.code || '') === OUDER_CODE;
  const now = Date.now();
  const id = () => now.toString(36) + Math.random().toString(36).slice(2, 7);

  if (a === 'login') return T ? { ok: true } : { ok: false, err: 'Verkeerde pincode' };
  if (!P) return { ok: false, err: 'Ongeldige klaslink. Vraag de juiste link aan de leraar.' };

  const settings = getSettings_();
  const kid = T ? null : kidOf_(settings, p.kcode);

  if (a === 'load') {
    const from = String(p.from), to = String(p.to);
    const days = {}, sigs = {};
    rows_(sheet_('Dagen', ['datum', 'json'])).forEach(r => {
      const d = D(r[0]); if (d >= from && d <= to) { try { days[d] = JSON.parse(r[1]); } catch (x) {} }
    });
    const reacts = rows_(sheet_('Reacties', REA_HDR))
      .filter(r => D(r[1]) >= from && D(r[1]) <= to)
      .map(r => ({ id: r[0], datum: D(r[1]), item: r[2], naam: r[3], tekst: r[4], t: r[5], rol: r[6] }));
    rows_(sheet_('Handtekeningen', SIG_HDR)).forEach(r => {
      const d = D(r[1]); if (d < from || d > to) return;
      const s = { id: r[0], datum: d, kind: r[2], ouder: r[3], beeld: r[4], t: r[5], kcode: r[6] || '' };
      if (T) (sigs[d] || (sigs[d] = { list: [] })).list.push(s);
      else if (kid && s.kcode === kid.c) (sigs[d] || (sigs[d] = { mine: [] })).mine.push({ ouder: s.ouder, beeld: s.beeld, t: s.t });
    });
    const st = JSON.parse(JSON.stringify(settings)); if (!T) delete st.leerlingen;
    return {
      ok: true, leraar: T, code: T ? OUDER_CODE : undefined,
      kind: kid ? kid.n : undefined,
      kindErr: (!T && p.kcode && !kid) ? 'Deze code is niet gekend. Kijk ze na of vraag ze aan de juf.' : undefined,
      settings: st, days, sigs, reacts
    };
  }

  if (a === 'react') {
    const tekst = String(p.tekst || '').trim().slice(0, 1000);
    if (!tekst) return { ok: false, err: 'Lege vraag' };
    if (!T && !kid) return { ok: false, err: 'Koppel eerst de agenda aan je kind.' };
    const naam = T ? (String(p.naam || '').slice(0, 80) || 'Leraar')
                   : (String(p.naam || '').trim().slice(0, 40) || 'Ouder') + ' van ' + kid.n;
    sheet_('Reacties', REA_HDR).appendRow([id(), K(p.datum), String(p.item), naam, tekst, now, T ? 'leraar' : 'ouder']);
    return { ok: true };
  }

  if (a === 'sign') {
    if (!kid) return { ok: false, err: 'Koppel eerst de agenda aan je kind.' };
    if (String(p.datum) > tomorrow_()) return { ok: false, err: 'Ondertekenen kan ten vroegste de dag ervoor.' };
    const ouder = String(p.ouder || '').trim().slice(0, 40) || 'Ouder', beeld = String(p.beeld || '');
    if (beeld.length > 45000 || beeld.indexOf('data:image/png;base64,') !== 0) return { ok: false, err: 'Ongeldige handtekening' };
    const sh = sheet_('Handtekeningen', SIG_HDR);
    const r = rows_(sh);
    for (let i = r.length - 1; i >= 0; i--)
      if (r[i][1] === K(p.datum) && String(r[i][6] || '') === kid.c && String(r[i][3]).toLowerCase() === ouder.toLowerCase()) sh.deleteRow(i + 2);
    sh.appendRow([id(), K(p.datum), kid.n, ouder, beeld, now, kid.c]);
    return { ok: true };
  }

  if (!T) return { ok: false, err: 'Enkel de leraar kan dit doen' };

  if (a === 'saveDay') {
    const datum = String(p.datum), day = p.day || { items: [] };
    if (datum > tomorrow_()) {
      const oud = getDay_(datum);
      if (JSON.stringify((oud && oud.tsig) || null) !== JSON.stringify(day.tsig || null))
        return { ok: false, err: 'Aftekenen kan ten vroegste de dag ervoor.' };
    }
    setDay_(datum, day);
    return { ok: true };
  }
  if (a === 'saveSettings') { setSettings_(p.settings || {}); return { ok: true }; }
  if (a === 'delReact' || a === 'delSig') {
    const sh = a === 'delReact' ? sheet_('Reacties', REA_HDR) : sheet_('Handtekeningen', SIG_HDR);
    const r = rows_(sh);
    for (let i = r.length - 1; i >= 0; i--) if (r[i][0] === p.id) sh.deleteRow(i + 2);
    return { ok: true };
  }
  return { ok: false, err: 'Onbekende actie' };
}
