'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const MOMENTS = ['Matin','Midi','Après-midi','Soir'];
const CATS = ['Repas','Transport','Logement','Visites','Achats','Autre'];
const CLE = 'maroc-2027';
const COCHE = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg></span>';

/* ---------- Données gardées dans le téléphone ---------- */
const neuf = () => ({
  jours: JOURS.map(() => ({ville:'', note:'', items:[]})),
  nuits: [], depenses: [], budget: 0, taux: 10.8, tauxDate: '', coches: {}, idees: [], contacts: [],
  meteo: {}, planVersion: 0, planRefuse: 0, trame: ''
});
// Remet en forme une sauvegarde, même ancienne ou abîmée.
function propre(d) {
  const n = neuf(), s = Object.assign(n, d && typeof d === 'object' ? d : {});
  const src = Array.isArray(s.jours) ? s.jours : [];
  s.jours = JOURS.map((_, i) => {
    const j = src[i] || {};
    return {ville: VILLES[j.ville] ? j.ville : '', note: String(j.note || ''), items: (Array.isArray(j.items) ? j.items : []).filter(x => x && x.nom).map(x => ({...x, id: String(x.id || uid()), m: +x.m || 0}))};
  });
  for (const k of ['nuits','depenses','idees','contacts']) s[k] = (Array.isArray(s[k]) ? s[k] : []).map(x => ({...x, id: String(x.id || uid())}));
  s.nuits = s.nuits.map(n => ({...n, du: Math.min(6, Math.max(0, +n.du || 0)), au: Math.min(7, Math.max(1, +n.au || 1))}));
  s.depenses = s.depenses.map(x => ({...x, montant: +x.montant || 0, jour: Math.min(7, Math.max(0, +x.jour || 0))}));
  s.idees = s.idees.filter(x => VILLES[x.ville]);
  s.taux = +s.taux > 0 ? +s.taux : 10.8;
  s.coches = s.coches || {}; s.meteo = s.meteo || {};
  return s;
}
let S;
try { S = propre(JSON.parse(localStorage.getItem(CLE))); } catch { S = neuf(); }
function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); }
  catch { toast('Enregistrement impossible : la mémoire du téléphone est pleine.'); }
}
const copie = () => JSON.stringify(S);

/* ---------- Dates : on lit le calendrier du téléphone ---------- */
const auj = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dt = iso => new Date(iso + 'T12:00:00Z');
const fmt = (iso, o) => new Intl.DateTimeFormat('fr-FR', {...o, timeZone:'UTC'}).format(dt(iso));
const long = i => fmt(JOURS[i], {weekday:'long', day:'numeric', month:'long'});
const court = i => fmt(JOURS[i], {weekday:'short', day:'numeric'});
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const jourJ = () => JOURS.indexOf(auj());
const avant = () => Math.round((dt(JOURS[0]) - dt(auj())) / 864e5);

// Lever et coucher en heure GMT, l'heure marocaine depuis septembre 2026.
function soleil(iso, lat, lon) {
  const r = Math.PI / 180, n = Math.floor((dt(iso) - Date.UTC(2000,0,1,12)) / 864e5);
  const M = (357.5291 + .98560028 * (n - lon/360)) % 360;
  const C = 1.9148*Math.sin(M*r) + .02*Math.sin(2*M*r);
  const L = (M + C + 282.9372) % 360;
  const midi = n - lon/360 + .0053*Math.sin(M*r) - .0069*Math.sin(2*L*r);
  const dec = Math.asin(Math.sin(L*r) * Math.sin(23.44*r));
  const H = Math.acos((Math.sin(-.833*r) - Math.sin(lat*r)*Math.sin(dec)) / (Math.cos(lat*r)*Math.cos(dec))) / r;
  const h = j => { const m = Math.round((((j % 1) + 1.5) % 1) * 1440); return `${Math.floor(m/60)}\u00a0h\u00a0${String(m%60).padStart(2,'0')}`; };
  return [h(midi - H/360), h(midi + H/360)];
}

/* ---------- Liens ---------- */
function lienMaps(q) {
  const s = String(q || '').trim();
  return /^https?:\/\//i.test(s) ? s : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s);
}
const boutonMaps = (q, fort) => `<a class="b ${fort ? 'fort' : ''}" href="${esc(lienMaps(q))}" target="_blank" rel="noopener noreferrer">Google Maps</a>`;
const tel = t => 'tel:' + String(t).replace(/[^\d+]/g, '');

/* ---------- État de l'écran ---------- */
let onglet = 'jour', jour = Math.max(0, jourJ()), filtre = '', planNeuf = null;
const cle = it => it.h ? (+it.h.slice(0,2))*60 + (+it.h.slice(3,5)) : [540,750,900,1200][it.m] ?? 540;
const tri = a => a.map((x,i) => [x,i]).sort((p,q) => cle(p[0]) - cle(q[0]) || p[1] - q[1]).map(x => x[0]);
const nuitDe = i => S.nuits.find(n => n.du <= i && i < n.au);
const toutesIdees = () => [...S.idees, ...IDEES];

/* ---------- Vue : jour ---------- */
function etoile() {
  const R = 97, c = 100, creux = R*Math.cos(Math.PI/4)/Math.cos(Math.PI/8), trou = 40;
  const p = (r, a) => `${(c + r*Math.cos(a)).toFixed(1)} ${(c + r*Math.sin(a)).toFixed(1)}`;
  const t = jourJ(), passe = auj() > JOURS[7] ? 8 : t;
  let s = '';
  JOURS.forEach((d, i) => {
    const a = -Math.PI/2 + i*Math.PI/4, e = Math.PI/8, g = .035;
    const pts = [p(trou,a-e+g*1.6), p(creux,a-e+g), p(R,a), p(creux,a+e-g), p(trou,a+e-g*1.6)];
    const [x,y] = p(67,a).split(' ');
    const [px,py] = p(85,a).split(' ');
    s += `<g class="branche ${i===jour?'actif':''} ${i<passe?'passe':''}" data-a="jour" data-i="${i}" role="button" tabindex="0" aria-label="${esc(long(i))}${i===t?', aujourd’hui':''}" ${i===jour?'aria-current="date"':''}>
      <path d="M${pts.join('L')}Z"/><text x="${x}" y="${y}">${+d.slice(8)}</text>${i===t && i!==jour?`<circle cx="${px}" cy="${py}" r="3"/>`:''}</g>`;
  });
  return `<svg class="etoile" viewBox="0 0 200 200" role="group" aria-label="Les huit jours du voyage">${s}
    <text class="centre" x="100" y="92" font-size="15">Jour</text><text class="centre" x="100" y="113" font-size="27" font-weight="750">${jour+1}</text></svg>`;
}
function meteo(i) {
  const v = VILLES[S.jours[i].ville], m = S.meteo[S.jours[i].ville], j = m && m.j && m.j[JOURS[i]];
  if (j) return `${j[0]} à ${j[1]}\u00a0°C prévus${j[2] != null ? `<br>Pluie ${j[2]}\u00a0%` : ''}`;
  return `${v[4]} à ${v[5]}\u00a0°C en moyenne`;
}
function carteNuit(n, i) {
  return `<div class="bloc"><h3>${esc(n.nom)}</h3>
    ${n.adresse ? `<p class="doux">${esc(n.adresse)}</p>` : ''}
    ${n.du === i && n.arrivee ? `<p>Arrivée à partir de ${esc(n.arrivee.replace(':',' h '))}</p>` : ''}
    ${n.ref ? `<p>Réservation <b>${esc(n.ref)}</b></p>` : ''}
    ${n.note ? `<p class="doux">${esc(n.note)}</p>` : ''}
    <div class="ligne">${boutonMaps(n.map || [n.nom, n.adresse].filter(Boolean).join(', '), true)}
    ${n.tel ? `<a class="b" href="${esc(tel(n.tel))}">Appeler</a>` : ''}
    <button class="b" data-a="montre-nuit" data-id="${esc(n.id)}">Montrer au chauffeur</button>
    <button class="b" data-a="nuit" data-id="${esc(n.id)}">Modifier</button></div></div>`;
}
function vueJour() {
  const j = S.jours[jour], v = VILLES[j.ville], t = jourJ(), items = tri(j.items);
  const libre = S.jours.every(x => !x.items.length && !x.ville);
  const sol = v && soleil(JOURS[jour], v[2], v[3]);
  const d = avant();
  const suivant = jour === t ? items.find(x => !x.fait) : null;
  const n = nuitDe(jour), depart = S.nuits.find(x => x.au === jour);
  let h = `<header class="tete"><div class="large">${etoile()}<div>
    <p style="margin:0 0 4px">${esc(maj(long(jour)))}</p>
    <h1>${v ? esc(v[0]) : 'À définir'}</h1>
    ${v ? `<p>${meteo(jour)}</p><p>Soleil ${sol[0]} à ${sol[1]}</p>` : ''}
    <button class="ville" data-a="ville">${v ? 'Changer de ville' : 'Choisir la ville'}</button>
    </div></div></header>`;
  if (ALERTES[JOURS[jour]]) h += `<div class="alerte"><p class="large">${ALERTES[JOURS[jour]]}</p></div>`;
  if (planNeuf) h += `<div class="bandeau"><div class="large"><p><b>Ton itinéraire a été mis à jour.</b> ${esc(planNeuf.resume || '')}</p><div class="ligne"><button class="b fort" data-a="plan-oui">Charger la nouvelle version</button><button class="b" data-a="plan-non">Garder la mienne</button></div></div></div>`;
  h += '<div class="large">';
  if (d > 0) h += `<p class="doux" style="margin-top:16px">${d === 1 ? 'Départ demain.' : `Départ dans ${d} jours.`}</p>`;
  if (libre) {
    h += `<h2>Par où commencer</h2><p>Charge une trame pour voir le voyage rempli, puis change ce que tu veux. Ou ajoute tes étapes une par une.</p><div style="margin-top:16px">`;
    for (const x of TRAMES) {
      const et = x.jours.map(k => VILLES[k[0]][0]).filter((a,i,l) => a !== l[i-1]);
      h += `<div class="bloc"><h3>${x.nom}</h3><p>${x.texte}</p><p class="doux petit" style="margin-top:8px">${et.join(' → ')}</p><div class="ligne"><button class="b" data-a="trame" data-id="${x.id}">Charger cette trame</button></div></div>`;
    }
    h += '</div>';
  }
  h += '<h2>Programme</h2>';
  if (items.length) {
    h += '<ol class="prog">' + items.map(x => `<li class="${x.fait?'fait':''} ${x.type==='trajet'?'trajet':''}">
      <div class="quand">${x.h ? esc(x.h.replace(':',' h ')) : MOMENTS[x.m]}</div>
      <div class="corps">${x === suivant ? '<span class="suite">Ensuite</span>' : ''}
        <button class="nom" data-a="item" data-id="${esc(x.id)}" aria-label="Modifier : ${esc(x.nom)}">${esc(x.nom)}</button>
        ${x.note ? `<p class="doux petit" style="margin-top:2px">${esc(x.note)}</p>` : ''}
        ${x.fait ? '' : `<div class="ligne">${x.map ? boutonMaps(x.map) : ''}${x.map ? `<button class="b" data-a="montre-item" data-id="${esc(x.id)}">Montrer</button>` : ''}</div>`}
      </div>
      <button class="coche" data-a="fait" data-id="${esc(x.id)}" aria-pressed="${!!x.fait}" aria-label="Fait : ${esc(x.nom)}">${COCHE}</button></li>`).join('') + '</ol>';
  } else h += '<p class="doux">Rien de prévu ce jour-là.</p>';
  h += `<div class="ligne" style="margin-top:12px"><button class="b fort" data-a="item">Ajouter une étape</button>${v ? `<button class="b" data-a="idees-ville">Voir les idées</button>` : ''}</div>`;

  if (jour < 7) {
    h += '<h2>Où je dors ce soir</h2>' + (n ? carteNuit(n, jour) : `<div class="bloc vide"><p>Aucun logement noté pour cette nuit.</p><div class="ligne"><button class="b" data-a="nuit">Ajouter le logement</button></div></div>`);
  }
  if (depart) h += `<p style="margin-top:12px" class="doux">Départ de ${esc(depart.nom)}${depart.depart ? ` avant ${esc(depart.depart.replace(':',' h '))}` : ''}.</p>`;
  h += `<h2><label for="note" style="all:unset">Notes du jour</label></h2><textarea id="note" placeholder="Un resto repéré, un code de porte, une idée…">${esc(j.note)}</textarea></div>`;
  document.documentElement.style.setProperty('--ville', v ? v[1] : '#22332D');
  return h;
}

/* ---------- Vue : visites ---------- */
function vueVisites() {
  const mes = [...new Set(S.jours.map(j => j.ville).filter(Boolean))];
  const ordre = [...mes, ...Object.keys(VILLES).filter(k => !mes.includes(k))];
  const f = ordre.includes(filtre) ? filtre : '';
  const l = toutesIdees().filter(x => !f || x.ville === f).sort((a,b) => ordre.indexOf(a.ville) - ordre.indexOf(b.ville));
  return `<div class="large"><header class="titre"><h1>Visites</h1><p class="doux">Choisis une idée et place-la dans un jour. Vérifie les horaires sur Google Maps avant d’y aller.</p></header>
    <div class="filtres" role="group" aria-label="Filtrer par ville"><button class="b" data-a="filtre" data-v="" aria-pressed="${!f}">Toutes</button>${ordre.map(k => `<button class="b" data-a="filtre" data-v="${k}" aria-pressed="${f===k}">${VILLES[k][0]}</button>`).join('')}</div>
    <div class="ligne"><button class="b" data-a="idee-perso">Ajouter mon idée</button></div><div style="margin-top:12px">
    ${l.map(x => {
      const ou = S.jours.map((j,i) => j.items.some(t => t.idee === x.id) ? i : -1).filter(i => i >= 0);
      return `<article class="idee" style="--c:${VILLES[x.ville][1]}"><h3>${esc(x.nom)}</h3><p class="doux petit lieu">${VILLES[x.ville][0]}${x.duree ? ', ' + esc(x.duree) : ''}</p>${x.texte ? `<p>${esc(x.texte)}</p>` : ''}
      ${ou.length ? `<p class="petit"><b>Prévu ${ou.map(i => esc(court(i))).join(', ')}</b></p>` : ''}
      <div class="ligne" style="margin-top:10px"><button class="b ${ou.length ? '' : 'fort'}" data-a="placer" data-id="${esc(x.id)}">${ou.length ? 'Placer un autre jour' : 'Placer dans un jour'}</button>${boutonMaps(x.map || x.nom + ', ' + VILLES[x.ville][0])}${S.idees.includes(x) ? `<button class="b rouge" data-a="idee-suppr" data-id="${esc(x.id)}">Supprimer</button>` : ''}</div></article>`;
    }).join('')}</div></div>`;
}

/* ---------- Vue : nuits ---------- */
function vueNuits() {
  let h = '', i = 0, manque = 0;
  while (i < 7) {
    const n = nuitDe(i);
    if (n) {
      const fin = Math.max(i + 1, n.au), nb = fin - i;
      h += `<h2>${maj(court(i))} au ${court(Math.min(7, fin))} <span class="doux" style="font-weight:400">${nb} nuit${nb>1?'s':''}</span></h2>${carteNuit(n, n.du)}`;
      i = fin;
    } else {
      manque++;
      const v = VILLES[S.jours[i].ville];
      h += `<h2>Nuit du ${esc(court(i))}</h2><div class="bloc vide"><p>À trouver${v ? ', étape prévue : ' + v[0] : ''}.</p><div class="ligne"><button class="b" data-a="nuit" data-i="${i}">Ajouter le logement</button></div></div>`;
      i++;
    }
  }
  return `<div class="large"><header class="titre"><h1>Logements</h1><p class="doux">${manque ? `${manque} nuit${manque>1?'s':''} sur 7 à trouver.` : 'Les 7 nuits sont notées.'}</p></header>${h}</div>`;
}

/* ---------- Vue : budget ---------- */
const nb = (x, d=0) => new Intl.NumberFormat('fr-FR', {minimumFractionDigits:d, maximumFractionDigits:d}).format(x);
const enEuro = x => x.dev === 'MAD' ? x.montant / S.taux : x.montant;
function vueBudget() {
  const tot = S.depenses.reduce((s,x) => s + enEuro(x), 0);
  const par = CATS.map(c => [c, S.depenses.filter(x => x.cat === c).reduce((s,x) => s + enEuro(x), 0)]).filter(x => x[1] > 0).sort((a,b) => b[1]-a[1]);
  const t = Math.max(0, jourJ()), ajd = S.depenses.filter(x => x.jour === t).reduce((s,x) => s + enEuro(x), 0);
  return `<div class="large"><header class="titre"><h1>Budget</h1></header>
  <h2>Convertir</h2><div class="conv"><label>Dirhams<input id="mad" inputmode="decimal" autocomplete="off" value="100"></label><label>Euros<input id="eur" inputmode="decimal" autocomplete="off" value="${nb(100/S.taux,2)}"></label></div>
  <p class="doux petit" style="margin-top:8px">1 € = ${nb(S.taux,2)} dirhams, ${S.tauxDate ? `taux du ${esc(fmt(S.tauxDate,{day:'numeric',month:'long'}))}` : 'taux indicatif de fin 2026'}. Le bureau de change donnera un peu moins.</p>
  <div class="ligne" style="margin-top:8px"><button class="b" data-a="taux">Changer le taux</button></div>
  <h2>Dépenses</h2>
  <p class="total">${nb(tot,2)} €</p><p class="doux">soit ${nb(tot*S.taux)} dirhams${jourJ() >= 0 ? `. Aujourd’hui : ${nb(ajd,2)} €` : ''}</p>
  ${S.budget ? `<div class="barre"><i style="width:${Math.min(100, tot/S.budget*100)}%"></i></div><p class="petit" style="margin-top:6px">${tot <= S.budget ? `Reste ${nb(S.budget-tot,2)} € sur ${nb(S.budget)} €` : `Dépassé de ${nb(tot-S.budget,2)} € (budget ${nb(S.budget)} €)`}</p>` : ''}
  <div class="ligne" style="margin-top:12px"><button class="b fort" data-a="depense">Noter une dépense</button><button class="b" data-a="budget">${S.budget ? 'Changer le budget' : 'Fixer un budget'}</button></div>
  ${par.length ? `<h2>Par catégorie</h2><table>${par.map(x => `<tr><td>${x[0]}</td><td class="n">${nb(x[1],2)} €</td></tr>`).join('')}</table>
  <h2>Détail</h2><table>${[...S.depenses].sort((a,b) => b.jour - a.jour).map(x => `<tr><td><button data-a="depense" data-id="${esc(x.id)}" style="min-height:44px;width:100%">${esc(x.nom || x.cat)}<br><span class="doux petit">${esc(court(x.jour))}, ${esc(x.cat)}</span></button></td><td class="n">${nb(x.montant, x.montant%1?2:0)} ${x.dev==='MAD'?'dh':'€'}</td></tr>`).join('')}</table>` : ''}</div>`;
}

/* ---------- Vue : pratique ---------- */
let ouverts = new Set();
function vuePratique() {
  const det = (id, t, c) => `<details data-id="${id}" ${ouverts.has(id)?'open':''}><summary>${t}</summary><div>${c}</div></details>`;
  const toutes = LISTES.flatMap(l => l[1]), ok = toutes.filter(x => S.coches[x[0]]).length;
  return `<div class="large"><header class="titre"><h1>Pratique</h1></header>
  <h2>Urgences</h2>${URGENCES.map(u => `<a class="appel" href="tel:${u[1]}"><span>${u[0]}${u[2]?`<br><span class="doux petit">${u[2]}</span>`:''}</span><strong>${u[1]}</strong></a>`).join('')}
  ${S.contacts.map(c => `<div class="appel"><button data-a="contact" data-id="${esc(c.id)}" style="min-height:44px">${esc(c.nom)}<br><span class="doux petit">Modifier</span></button><a href="${esc(tel(c.tel))}"><b>${esc(c.tel)}</b></a></div>`).join('')}
  <div class="ligne" style="margin-top:12px"><button class="b" data-a="contact">Ajouter un numéro</button></div>
  <p class="doux petit" style="margin-top:8px">À ajouter : assistance voyage, opposition carte bancaire, consulat de ton pays.</p>
  <h2>Avant de partir <span class="doux" style="font-weight:400">${ok} sur ${toutes.length}</span></h2>
  ${LISTES.map((l,i) => det('l'+i, `${l[0]} <span class="doux" style="font-weight:400">${l[1].filter(x => S.coches[x[0]]).length}/${l[1].length}</span>`, l[1].map(x => `<button class="case" role="checkbox" aria-checked="${!!S.coches[x[0]]}" data-a="coche" data-id="${x[0]}"><span class="coche" aria-checked="${!!S.coches[x[0]]}">${COCHE}</span><span>${x[1]}</span></button>`).join(''))).join('')}
  <h2>Se débrouiller sur place</h2>
  ${det('ph','Phrases en arabe marocain', '<p class="doux petit">Touche une phrase pour l’afficher en grand et la montrer.</p>' + PHRASES.map((p,i) => `<button class="phrase" data-a="phrase" data-i="${i}"><span class="doux">${p[0]}</span><b>${p[1]}</b></button>`).join(''))}
  ${SAVOIR.map((s,i) => det('s'+i, s[0], `<p>${s[1]}</p>`)).join('')}
  <h2>Mes données</h2><p>Tout ce que tu notes reste dans ce téléphone. Fais une copie de temps en temps, elle sert aussi à passer ton voyage sur un autre téléphone.</p>
  <div class="ligne" style="margin-top:12px"><button class="b" data-a="export">Copier ma sauvegarde</button><button class="b" data-a="import">Restaurer</button><button class="b rouge" data-a="vider">Vider l’itinéraire</button></div>
  <p class="doux petit" id="etat" style="margin-top:16px"></p></div>`;
}

/* ---------- Affichage ---------- */
const ONG = [
  ['jour','Jour','<path d="M12 2l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4z"/>'],
  ['visites','Visites','<path d="M5 21V11c0-4 4-5 7-8 3 3 7 4 7 8v10zM10 21v-5a2 2 0 014 0v5"/>'],
  ['nuits','Logements','<path d="M20 14.5A8.5 8.5 0 119.500 4 7 7 0 0020 14.500z"/>'],
  ['budget','Budget','<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>'],
  ['pratique','Pratique','<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>']
];
function dessiner(haut) {
  const y = scrollY;
  $('#vue').innerHTML = {jour:vueJour, visites:vueVisites, nuits:vueNuits, budget:vueBudget, pratique:vuePratique}[onglet]();
  $('#onglets').innerHTML = ONG.map(o => `<button data-a="onglet" data-v="${o[0]}" ${o[0]===onglet?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${o[2]}</svg>${o[1]}</button>`).join('');
  const c = getComputedStyle(document.documentElement);
  $('meta[name=theme-color]').content = onglet === 'jour' ? c.getPropertyValue('--ville').trim() : c.getPropertyValue('--fond').trim();
  if (onglet === 'pratique') etatHorsLigne();
  scrollTo(0, haut ? 0 : y);
}
const change = () => { garder(); dessiner(); };
let minuteur;
function toast(msg, retour) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (retour) {
    const b = document.createElement('button');
    b.textContent = 'Annuler';
    b.onclick = () => { S = propre(JSON.parse(retour)); t.hidden = true; change(); };
    t.append(b);
  }
  t.hidden = false; clearTimeout(minuteur);
  minuteur = setTimeout(() => t.hidden = true, retour ? 8000 : 3500);
}

/* ---------- Feuilles de saisie ---------- */
const feuille = $('#feuille');
const champ = (n, l, v, a='') => `<label>${l}<input name="${n}" value="${esc(v)}" autocomplete="off" ${a}></label>`;
const choix = (n, l, v, o) => `<label>${l}<select name="${n}">${o.map(x => `<option value="${esc(x[0])}" ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label>`;
const optJours = (a=0, b=7) => JOURS.map((_, i) => [i, maj(long(i))]).slice(a, b+1);
const optVilles = vide => [...(vide ? [['','À définir']] : []), ...Object.entries(VILLES).map(([k,v]) => [k, v[0]])];
function ouvrir(titre, corps, ok, valider, suppr) {
  feuille.innerHTML = `<form method="dialog"><h2>${titre}</h2>${corps}<p class="rougeerr" role="alert" style="color:var(--rouge)" hidden></p><div class="deux"><button type="button" class="b" data-f="non">Annuler</button><button type="submit" class="b fort">${ok}</button></div>${suppr ? '<button type="button" class="b rouge plein" data-f="suppr">Supprimer</button>' : ''}</form>`;
  const f = feuille.querySelector('form');
  f.onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(f)].map(([k,v]) => [k, v.trim()]));
    const err = valider(d);
    if (typeof err === 'string') { const p = f.querySelector('[role=alert]'); p.textContent = err; p.hidden = false; return; }
    feuille.close(); change();
  };
  f.querySelector('[data-f=non]').onclick = () => feuille.close();
  if (suppr) f.querySelector('[data-f=suppr]').onclick = () => { const r = copie(); suppr(); feuille.close(); change(); toast('Supprimé.', r); };
  feuille.showModal(); feuille.scrollTop = 0;
}
feuille.addEventListener('click', e => { if (e.target === feuille) feuille.close(); });
const nombre = s => { const x = parseFloat(String(s).replace(/[\s\u202f\u00a0]/g,'').replace(',','.')); return isFinite(x) ? x : 0; };

function feuilleItem(it) {
  const x = it || {m:0, type:'visite'}, de = jour;
  ouvrir(it ? 'Modifier l’étape' : 'Ajouter une étape',
    champ('nom','Quoi',x.nom,'required') +
    choix('type','Type',x.type,[['visite','Visite'],['repas','Repas'],['trajet','Trajet, vol'],['autre','Autre']]) +
    choix('jour','Jour',de,optJours()) +
    `<div class="deux">${choix('m','Moment',x.m,MOMENTS.map((a,i) => [i,a]))}${champ('h','Heure (facultatif)',x.h,'type="time"')}</div>` +
    champ('map','Adresse ou lien Google Maps',x.map) +
    `<label>Note<textarea name="note">${esc(x.note)}</textarea></label>`,
    it ? 'Enregistrer' : 'Ajouter',
    d => {
      if (!d.nom) return 'Écris au moins ce qui est prévu.';
      const n = {...x, id: x.id || uid(), nom:d.nom, type:d.type, m:+d.m, h:d.h, map:d.map, note:d.note};
      if (d.map !== (x.map || '')) delete n.ar; // l'adresse a changé, l'ancien nom arabe ne vaut plus
      const i = S.jours[de].items.findIndex(t => t.id === n.id);
      if (i >= 0 && +d.jour === de) S.jours[de].items[i] = n;
      else { if (i >= 0) S.jours[de].items.splice(i,1); S.jours[+d.jour].items.push(n); if (+d.jour !== de) toast(`Placé ${long(+d.jour)}.`); }
    },
    it && (() => { S.jours[de].items = S.jours[de].items.filter(t => t.id !== it.id); }));
}
function feuilleNuit(n, i) {
  const x = n || {du: i, au: i + 1};
  ouvrir(n ? 'Modifier le logement' : 'Ajouter un logement',
    champ('nom','Nom',x.nom,'required') +
    `<div class="deux">${choix('du','Arrivée',x.du,optJours(0,6))}${choix('au','Départ',x.au,optJours(1,7))}</div>` +
    champ('adresse','Adresse',x.adresse) + champ('map','Lien Google Maps (facultatif)',x.map) +
    champ('tel','Téléphone',x.tel,'type="tel"') + champ('ref','Numéro de réservation',x.ref) +
    `<div class="deux">${champ('arrivee','Arrivée dès',x.arrivee,'type="time"')}${champ('depart','Départ avant',x.depart,'type="time"')}</div>` +
    `<label>Note<textarea name="note" placeholder="Code, point de rendez-vous, petit-déjeuner…">${esc(x.note)}</textarea></label>`,
    n ? 'Enregistrer' : 'Ajouter',
    d => {
      if (!d.nom) return 'Donne un nom au logement.';
      const du = +d.du, au = +d.au;
      if (au <= du) return 'Le départ doit être après l’arrivée.';
      const c = S.nuits.find(k => k.id !== x.id && k.du < au && du < k.au);
      if (c) return `Ces dates se chevauchent avec « ${c.nom} ».`;
      const r = {...x, ...d, id: x.id || uid(), du, au};
      const k = S.nuits.findIndex(t => t.id === r.id);
      if (k >= 0) S.nuits[k] = r; else S.nuits.push(r);
    },
    n && (() => { S.nuits = S.nuits.filter(t => t.id !== n.id); }));
}
function montrer(ar, fr, sous, taxi) {
  const m = $('#montre');
  m.innerHTML = `<div class="int">${taxi ? '<p class="ar" lang="ar" style="font-size:clamp(24px,7vw,38px);font-weight:500">عفاك وصلني لهاد العنوان</p>' : ''}${ar ? `<p class="ar" lang="ar">${esc(ar)}</p>` : ''}<p class="fr">${esc(fr)}</p>${sous ? `<p style="font-size:20px;overflow-wrap:anywhere">${esc(sous)}</p>` : ''}<button class="b" onclick="this.closest('dialog').close()">Fermer</button></div>`;
  m.showModal();
}

function chargerTrame(id) {
  const t = TRAMES.find(x => x.id === id), r = copie();
  t.jours.forEach(([ville, l], i) => {
    S.jours[i].ville = ville;
    S.jours[i].items = l.map(([m, k]) => {
      if (k[0] === '>') return {id:uid(), type:'trajet', m, nom:k.slice(1)};
      const d = IDEES.find(x => x.id === k);
      return {id:uid(), idee:d.id, type:'visite', m, nom:d.nom, note:d.texte, map:d.map, ar:d.ar};
    });
  });
  change(); chercherMeteo(); toast('Trame chargée, tout est modifiable.', r);
}

/* ---------- Actions ---------- */
const A = {
  onglet: d => { onglet = d.v; dessiner(true); },
  jour: d => { jour = +d.i; dessiner(); document.querySelector(`.branche[data-i="${jour}"]`)?.focus({preventScroll:true}); },
  ville: () => ouvrir('Ville du jour', choix('ville', maj(long(jour)), S.jours[jour].ville, optVilles(true)), 'Enregistrer', d => { S.jours[jour].ville = d.ville; setTimeout(chercherMeteo); }),
  trame: d => chargerTrame(d.id),
  fait: d => { const x = S.jours[jour].items.find(t => t.id === d.id); x.fait = !x.fait; change(); },
  item: d => feuilleItem(d.id && S.jours[jour].items.find(t => t.id === d.id)),
  nuit: d => feuilleNuit(d.id && S.nuits.find(t => t.id === d.id), d.i != null ? +d.i : Math.min(6, jour)),
  'idees-ville': () => { filtre = S.jours[jour].ville; onglet = 'visites'; dessiner(true); },
  filtre: d => { filtre = d.v; const x = $('.filtres').scrollLeft; dessiner(); $('.filtres').scrollLeft = x; },
  placer: d => {
    const x = toutesIdees().find(t => t.id === d.id), pref = S.jours.findIndex(j => j.ville === x.ville);
    ouvrir(esc(x.nom), choix('jour','Jour', S.jours[jour].ville === x.ville ? jour : Math.max(0, pref), optJours()) + choix('m','Moment',0,MOMENTS.map((a,i) => [i,a])), 'Placer', f => {
      const j = S.jours[+f.jour];
      j.items.push({id:uid(), idee:x.id, type:'visite', m:+f.m, nom:x.nom, note:x.texte, map:x.map, ar:x.ar});
      if (!j.ville) j.ville = x.ville;
      toast(`Placé ${long(+f.jour)}.`);
    });
  },
  'idee-perso': () => ouvrir('Mon idée', champ('nom','Quoi','','required') + choix('ville','Ville', filtre || S.jours[jour].ville || 'marrakech', optVilles()) + champ('map','Adresse ou lien Google Maps','') + '<label>Note<textarea name="texte"></textarea></label>', 'Ajouter', d => { if (!d.nom) return 'Donne un nom à ton idée.'; S.idees.push({id:uid(), ...d, map: d.map || d.nom + ', ' + VILLES[d.ville][0]}); }),
  'idee-suppr': d => { const r = copie(); S.idees = S.idees.filter(x => x.id !== d.id); change(); toast('Supprimé.', r); },
  'montre-item': d => { const x = S.jours[jour].items.find(t => t.id === d.id); montrer(x.ar, x.nom, /^https?:/i.test(x.map) || x.map === x.nom ? '' : x.map, true); },
  'montre-nuit': d => { const x = S.nuits.find(t => t.id === d.id); montrer('', x.nom, [x.adresse, x.tel].filter(Boolean).join(' / '), true); },
  phrase: d => { const p = PHRASES[+d.i]; montrer(p[2], p[1], p[0]); },
  coche: d => { S.coches[d.id] = !S.coches[d.id]; change(); document.querySelector(`.case[data-id="${d.id}"]`)?.focus({preventScroll:true}); },
  depense: d => {
    const x = S.depenses.find(t => t.id === d.id) || {dev:'MAD', cat:'Repas', jour: Math.max(0, jourJ())}, ex = !!x.id;
    ouvrir(ex ? 'Modifier la dépense' : 'Noter une dépense', `<div class="deux">${champ('montant','Montant', ex ? String(x.montant).replace('.',',') : '','inputmode="decimal" required')}${choix('dev','Monnaie',x.dev,[['MAD','Dirhams'],['EUR','Euros']])}</div>` + choix('cat','Catégorie',x.cat,CATS.map(c => [c,c])) + champ('nom','Quoi (facultatif)',x.nom) + choix('jour','Jour',x.jour,optJours()), ex ? 'Enregistrer' : 'Ajouter', f => {
      const m = nombre(f.montant); if (m <= 0) return 'Écris un montant supérieur à zéro.';
      const r = {...x, ...f, id: x.id || uid(), montant:m, jour:+f.jour}, k = S.depenses.findIndex(t => t.id === r.id);
      if (k >= 0) S.depenses[k] = r; else S.depenses.push(r);
    }, ex && (() => { S.depenses = S.depenses.filter(t => t.id !== x.id); }));
  },
  budget: () => ouvrir('Budget sur place', champ('b','Montant en euros', S.budget || '', 'inputmode="decimal"'), 'Enregistrer', d => { S.budget = Math.max(0, nombre(d.b)); }),
  taux: () => ouvrir('Taux de change', champ('t','Dirhams pour 1 euro', nb(S.taux,2), 'inputmode="decimal"') + '<button type="button" class="b" id="tauxnet">Chercher le taux du jour (réseau)</button>', 'Enregistrer', d => { const t = nombre(d.t); if (t <= 0) return 'Écris un taux, par exemple 10,80.'; if (nb(t,2) !== nb(S.taux,2)) { S.taux = t; S.tauxDate = auj(); } }),
  contact: d => { const x = S.contacts.find(t => t.id === d.id); ouvrir(x ? 'Modifier le numéro' : 'Ajouter un numéro', champ('nom','Nom',x?.nom,'required') + champ('tel','Téléphone',x?.tel,'type="tel" required'), 'Enregistrer', f => { if (!f.nom || !f.tel) return 'Il faut un nom et un numéro.'; if (x) Object.assign(x, f); else S.contacts.push({id:uid(), ...f}); }, x && (() => { S.contacts = S.contacts.filter(t => t.id !== x.id); })); },
  export: async () => { try { await navigator.clipboard.writeText(copie()); toast('Copié. Colle-le dans une note ou un message à toi-même.'); } catch { ouvrir('Ma sauvegarde', `<label>Copie tout ce texte<textarea readonly>${esc(copie())}</textarea></label>`, 'Fermer', () => {}); } },
  import: () => ouvrir('Restaurer une sauvegarde', '<p>Le contenu actuel sera remplacé.</p><label>Colle ta sauvegarde<textarea name="t"></textarea></label>', 'Restaurer', d => { let o; try { o = JSON.parse(d.t); } catch { return 'Ce texte n’est pas une sauvegarde complète. Recopie-le en entier.'; } if (!o || !Array.isArray(o.jours)) return 'Ce texte n’est pas une sauvegarde de cette appli.'; const r = copie(); S = propre(o); toast('Sauvegarde restaurée.', r); }),
  vider: () => { const r = copie(), n = neuf(); S.jours = n.jours; S.nuits = []; change(); toast('Itinéraire et logements vidés.', r); },
  'plan-oui': () => { const r = copie(); appliquerPlan(planNeuf); planNeuf = null; change(); chercherMeteo(); toast('Itinéraire mis à jour.', r); },
  'plan-non': () => { S.planRefuse = planNeuf.version; planNeuf = null; change(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) A[b.dataset.a](b.dataset);
  if (e.target.id === 'tauxnet') chercherTaux(e.target);
});
document.addEventListener('keydown', e => {
  const b = e.target.closest?.('.branche');
  if (!b) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); A.jour(b.dataset); }
  const k = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key];
  if (k) { e.preventDefault(); A.jour({i:(+b.dataset.i + k + 8) % 8}); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'note') { S.jours[jour].note = e.target.value; garder(); }
  if (e.target.id === 'mad') $('#eur').value = nb(nombre(e.target.value) / S.taux, 2);
  if (e.target.id === 'eur') $('#mad').value = nb(nombre(e.target.value) * S.taux, 0);
});
document.addEventListener('toggle', e => { const i = e.target.dataset?.id; if (i && e.target.tagName === 'DETAILS') e.target.open ? ouverts.add(i) : ouverts.delete(i); }, true);

/* ---------- Ce qui se met à jour quand il y a du réseau ---------- */
const saisie = () => feuille.open || $('#montre').open || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
async function json(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(u, {signal:c.signal, cache:'no-store', credentials:'omit'}); if (!r.ok) throw r.status; return await r.json(); } finally { clearTimeout(t); }
}
// Open-Meteo : seules les coordonnées de la ville sont envoyées.
async function chercherMeteo() {
  const debut = JOURS.find(d => d >= auj());
  if (!navigator.onLine || !debut) return;
  let neuve = false;
  for (const k of new Set(S.jours.map(j => j.ville).filter(Boolean))) {
    if (S.meteo[k] && Date.now() - S.meteo[k].t < 3*36e5) continue;
    try {
      const v = VILLES[k], o = await json(`https://api.open-meteo.com/v1/forecast?latitude=${v[2]}&longitude=${v[3]}&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&timezone=GMT&start_date=${debut}&end_date=${JOURS[7]}`);
      const j = {};
      o.daily.time.forEach((d,i) => { const a = o.daily.temperature_2m_min[i], b = o.daily.temperature_2m_max[i]; if (a != null && b != null) j[d] = [Math.round(a), Math.round(b), o.daily.precipitation_probability_max[i]]; });
      S.meteo[k] = {t:Date.now(), j}; neuve = true;
    } catch {}
  }
  if (neuve) { garder(); if (onglet === 'jour' && !saisie()) dessiner(); }
}
async function chercherTaux(b) {
  b.textContent = 'Recherche…';
  try {
    const t = (await json('https://open.er-api.com/v6/latest/EUR')).rates.MAD;
    if (!(t > 5 && t < 20)) throw 0;
    S.taux = t; S.tauxDate = auj(); garder();
    const i = feuille.querySelector('[name=t]'); if (i) i.value = nb(t,2);
    b.textContent = 'Taux du jour trouvé';
  } catch { b.textContent = 'Pas de réseau, réessaie plus tard'; }
}
// Itinéraire publié avec l'appli (plan.json), s'il y en a un.
function appliquerPlan(p) {
  const faits = new Set(S.jours.flatMap(j => j.items.filter(x => x.fait).map(x => x.id)));
  const notes = S.jours.map(j => j.note);
  const n = propre({jours:p.jours, nuits:p.nuits});
  S.jours = n.jours.map((j,i) => ({...j, note: notes[i] || j.note, items: j.items.map(x => ({...x, fait: faits.has(x.id)}))}));
  S.nuits = n.nuits; S.planVersion = p.version;
}
async function chercherPlan() {
  try {
    const p = await json('plan.json');
    if (!(p.version > S.planVersion) || p.version === S.planRefuse || !Array.isArray(p.jours)) return;
    if (S.jours.every(j => !j.items.length && !j.ville) && !S.nuits.length) { appliquerPlan(p); garder(); chercherMeteo(); }
    else planNeuf = p;
    if (!saisie()) dessiner();
  } catch {}
}
async function etatHorsLigne() {
  const e = $('#etat');
  const pret = 'caches' in window && (await caches.keys()).some(k => k.startsWith('maroc-')) && navigator.serviceWorker?.controller;
  if (e) e.textContent = pret ? 'Prête : cette appli s’ouvre sans réseau.' : 'L’appli n’est pas encore enregistrée pour le mode hors connexion. Ouvre-la avec du réseau.';
}

dessiner();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (onglet === 'pratique') etatHorsLigne(); });
  navigator.storage?.persist?.();
}
const reseau = () => { chercherMeteo(); chercherPlan(); };
reseau();
addEventListener('online', reseau);
let vu = auj();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (vu !== auj()) { vu = auj(); if (jourJ() >= 0) jour = jourJ(); if (!saisie()) dessiner(true); }
  reseau();
});
