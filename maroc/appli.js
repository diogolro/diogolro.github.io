'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const MOMENTS = ['Matin','Midi','Après-midi','Soir'];
const CATS = ['Repas','Transport','Logement','Visites','Achats','Autre'];
const CLE = 'maroc-2027';

/* ---------- Données gardées dans le téléphone ---------- */
const neuf = () => ({
  jours: JOURS.map(() => ({ville:'', note:'', items:[]})),
  nuits: [], depenses: [], budget: 0, taux: 10.8, tauxDate: '', coches: {}, idees: [], contacts: [],
  meteo: {}, planVersion: 0, planRefuse: 0, dodo: {}, passees: {}, partage: '', mer: {}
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
  s.nuits = s.nuits.map(n => ({...n, du: Math.min(6, Math.max(0, +n.du || 0)), au: Math.min(7, Math.max(1, +n.au || 1)), prix: Math.max(0, +n.prix || 0)}));
  s.depenses = s.depenses.map(x => ({...x, montant: +x.montant || 0, jour: Math.min(7, Math.max(0, +x.jour || 0))}));
  s.idees = s.idees.filter(x => VILLES[x.ville]);
  s.taux = +s.taux > 0 ? +s.taux : 10.8;
  s.coches = s.coches || {}; s.meteo = s.meteo || {}; s.dodo = s.dodo || {}; s.passees = s.passees || {}; s.mer = s.mer || {}; s.partage = String(s.partage || '');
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
const tel = t => 'tel:' + String(t).replace(/[^\d+]/g, '');
const IC = {
  retour:'M15 5l-7 7 7 7', fleche:'M20 12H5M11 6l-6 6 6 6', suivant:'M9 5l7 7-7 7', coche:'M5 13l5 5 9-11', plus:'M12 5v14M5 12h14',
  modifier:'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', montrer:'M4 5h16v11H11l-5 4v-4H4z', tel:'M6 3l4 1 1 5-3 2a14 14 0 005 5l2-3 5 1 1 4c-9 3-18-6-15-15z',
  carte:'M12 21s7-6.500 7-12A7 7 0 005 9c0 5.500 7 12 7 12zM12 9v.1', liste:'M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1',
  voyage:'M5 19h9a3.500 3.500 0 000-7h-4a3.500 3.500 0 010-7h9M5 19h.1M19 5h.1', idees:'M9 18h6M10 21h4M8 14a6 6 0 118 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z', outils:'M4 8h16v12H4zM9 8V5h6v3M4 13h16', note:'M5 4h14v16H5zM9 9h6M9 13h6'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

/* ---------- État de l'écran ---------- */
// L'adresse après # dit où on est : le bouton retour du téléphone fonctionne.
let vue = 'voyage', jour = Math.max(0, jourJ()), sous = '', carteCle = null, filtre = '', enListe = false, planNeuf = null, verrou = null, frappe = false;
const aller = h => { if (location.hash === '#' + h) router(); else location.hash = h; };
function router() {
  const [v, x] = location.hash.slice(1).split('/');
  vue = ['voyage','jour','idees','outils'].includes(v) ? v : 'voyage';
  if (vue === 'jour') { const i = Math.min(7, Math.max(0, parseInt(x, 10) - 1 || 0)); if (i !== jour) carteCle = null; jour = i; }
  sous = vue === 'outils' ? x || '' : '';
  dessiner(true);
}
const cle = it => it.h ? (+it.h.slice(0,2))*60 + (+it.h.slice(3,5)) : [540,750,900,1200][it.m] ?? 540;
const tri = a => a.map((x,i) => [x,i]).sort((p,q) => cle(p[0]) - cle(q[0]) || p[1] - q[1]).map(x => x[0]);
const nuitDe = i => S.nuits.find(n => n.du <= i && i < n.au);
const toutesIdees = () => [...S.idees, ...IDEES];
const heure = h => h.replace(':', '\u00a0h\u00a0');
const placee = id => S.jours.map((j,i) => j.items.some(t => t.idee === id) ? i : -1).filter(i => i >= 0);
const voyageVide = () => S.jours.every(j => !j.items.length && !j.ville);
function sceneItem(it, ville) {
  if (SCENES[it.scene]) return it.scene;
  if (SCENE_IDEE[it.idee]) return SCENE_IDEE[it.idee];
  if (it.type === 'trajet') return /\b(vol|avion|a[ée]roport|arriv[ée]e|d[ée]part)\b/i.test(it.nom) || /^(Arrivée|Départ)/.test(it.nom) ? 'avion' : 'route';
  if (it.type === 'repas') return 'repas';
  return it.type === 'autre' ? 'autre' : SCENE_VILLE[ville] || 'autre';
}
const sceneVille = v => scene(SCENE_VILLE[v] || 'inconnu');

/* ---------- Plateau ---------- */
const COURTS = {dades:'Dadès', meknes:'Meknès', agafay:'Agafay'};
const POS = [[298,62],[112,76],[90,200],[278,206],[302,330],[114,346],[90,472],[282,478]];
function vueVoyage() {
  const t = jourJ(), d = avant(), fin = auj() > JOURS[7], ici = t >= 0 ? t : fin ? 7 : 0;
  const chemin = 'M92 62C160 20 220 50 278 76S350 160 300 200S170 180 112 206S30 290 88 330S210 310 276 346S360 430 300 472S170 500 108 478';
  const manque = JOURS.slice(0,7).filter((_,i) => !nuitDe(i)).length;
  const douteux = S.nuits.filter(n => n.etat === 'confirmer').length;
  const cases = LISTES.flatMap(l => l[1]), ok = cases.filter(x => S.coches[x[0]]).length;
  let p;
  if (planNeuf) p = `<h2>Ton itinéraire a été mis à jour</h2>${planNeuf.resume ? `<p>${esc(planNeuf.resume)}</p>` : ''}<button class="b soleil plein" data-a="plan-oui">Charger la nouvelle version</button><button class="b plein" data-a="plan-non">Garder la mienne</button>`;
  else if (verrou && !verrou.plusTard) p = `<h2>Ton itinéraire est prêt</h2><p>Mot de passe à entrer une seule fois.</p><button class="b soleil gros plein" data-a="mdp">Entrer le mot de passe</button><button class="b plein" data-a="mdp-tard">Plus tard</button>`;
  else if (voyageVide()) p = `<h2>Où va-t-on ?</h2><p>Prends un parcours tout prêt, ou touche un jour pour le remplir toi-même.</p><button class="b soleil gros plein" data-a="parcours">Choisir un parcours</button>`;
  else if (t >= 0) {
    const s = pile(t).find(x => !x.fait && x.k !== 'vide' && x.k !== 'ville');
    p = `<h2>${s ? 'Ensuite : ' + esc(nomCarte(s)) : 'Rien d’autre de prévu aujourd’hui'}</h2><button class="b soleil gros plein" data-a="aller" data-h="jour/${t+1}">${s ? 'Continuer ma journée' : 'Voir ma journée'}</button>`;
  } else if (fin) p = `<h2>Le voyage est terminé</h2><p>Tu rapportes ${collection().length} tampon${collection().length>1?'s':''}.</p><button class="b soleil gros plein" data-a="aller" data-h="outils/tampons">Voir ma collection</button>`;
  else p = `<h2>${d === 1 ? 'C’est demain !' : `Départ dans ${d} jours`}</h2><button class="b soleil gros plein" data-a="aller" data-h="outils/valise">Préparer ma valise <span style="font-weight:600">${ok}/${cases.length}</span></button>${manque ? `<button class="b plein" data-a="aller" data-h="outils/logements">${manque} nuit${manque>1?'s':''} à trouver</button>` : douteux ? `<button class="b plein" data-a="aller" data-h="outils/logements">${douteux} logement${douteux>1?'s':''} à confirmer</button>` : ''}`;
  return `<div class="plateau"><svg class="decor" viewBox="0 0 390 800" preserveAspectRatio="none" aria-hidden="true">
    <rect width="390" height="800" fill="var(--ciel)"/><path d="M0 130L70 52L120 104L190 34L262 112L318 66L390 128V260H0Z" fill="var(--mont1)"/><path d="M0 150L48 112L110 148L170 104L250 152L330 110L390 146V260H0Z" fill="var(--mont2)"/>
    <path d="M0 158Q100 128 210 158T390 148V800H0Z" fill="var(--sable1)"/><path d="M0 330Q130 270 250 322T390 300V800H0Z" fill="var(--sable2)"/><path d="M0 520Q150 462 270 512T390 492V800H0Z" fill="var(--sable3)"/></svg>
    <header class="haut"><div><h1>Maroc</h1><p>9 au 16 janvier</p></div></header>
    <div class="parcours"><svg viewBox="0 0 390 580" aria-hidden="true"><path d="${chemin}" transform="matrix(-1 0 0 1 390 0)" fill="none" stroke="var(--chemin)" stroke-width="11" stroke-linecap="round" stroke-dasharray=".1 21"/></svg>
    ${S.jours.map((j,i) => {
      const v = VILLES[j.ville], fait = j.items.length && j.items.every(x => x.fait);
      return `<button class="etape ${i===ici?'ici':''}" style="left:${(POS[i][0]/3.9).toFixed(2)}%;top:${((POS[i][1]+16)/5.8).toFixed(2)}%" data-a="aller" data-h="jour/${i+1}" aria-label="${esc(long(i))}, ${v ? esc(v[0]) : 'à définir'}${i===t?', aujourd’hui':''}${fait?', terminé':''}">
        ${i===ici ? `<span class="droma ${POS[i][0] > 195 ? 'g' : ''}">${DROMADAIRE}</span>` : ''}${fait ? `<span class="fini">${ic('coche')}</span>` : ''}
        <span class="bulle">${sceneVille(j.ville)}</span><span class="nomv"><small>${i===t ? 'Aujourd’hui' : esc(court(i))}</small>${v ? esc(COURTS[j.ville] || v[0]) : 'À définir'}</span></button>`;
    }).join('')}</div>
    <section class="panneau">${p}</section></div>`;
}

/* ---------- Jour ---------- */
function pile(i) {
  const j = S.jours[i], l = [];
  if (!j.ville) l.push({k:'ville'});
  if (j.items.length) l.push(...tri(j.items).map(x => ({k:x.id, it:x, fait:!!x.fait})));
  else if (j.ville) l.push({k:'vide'});
  if (i < 7) { const n = nuitDe(i); l.push({k:'nuit', n, fait: !!(n && S.dodo[i] === n.id)}); }
  return l;
}
const nomCarte = c => c.it ? c.it.nom : c.k === 'ville' ? 'Où seras-tu ce jour-là ?' : c.k === 'vide' ? 'Une journée à inventer' : c.n ? c.n.nom : 'Où dors-tu ce soir ?';
function courante() {
  const l = pile(jour);
  let c = l.find(x => x.k === carteCle);
  if (!c && carteCle !== 'fin') c = l.find(x => !x.fait);
  return c || (l.length && l.every(x => x.fait) ? {k:'fin'} : l.find(x => !x.fait));
}
const TEINTES = ['#B3321C','#0B6B58','#6A3FA0','#1F4FC4','#9A4700','#0A6C8E'];
function tampon(nom, i, n=0) {
  return `<div class="tampon" style="color:${TEINTES[(nom.length + n) % 6]};--r:${[-10,7,-5,9,-8,5][(nom.length + n) % 6]}deg">${ic('coche')}<span>${esc(nom.length > 30 ? nom.slice(0,28) + '…' : nom)}</span><small>${esc(court(i))}</small></div>`;
}
const collection = () => S.jours.flatMap((j,i) => tri(j.items).filter(x => x.fait && x.type !== 'trajet').map(x => [x.nom, i]));
function meteo(i) {
  const v = VILLES[S.jours[i].ville], m = S.meteo[S.jours[i].ville], j = m && m.j && m.j[JOURS[i]];
  if (j) return `${j[0]} à ${j[1]}\u00a0°C${j[2] != null ? `, pluie ${j[2]}\u00a0%` : ''}`;
  return `${v[4]} à ${v[5]}\u00a0°C en moyenne`;
}
// Marées et vagues : prévision si on l'a, sinon l'estimation fournie avec l'appli.
function mer(i) {
  if (S.jours[i].ville !== 'imsouane') return '';
  const p = S.mer.j && S.mer.j[JOURS[i]], m = MAREES[JOURS[i]];
  const [b, h] = p ? [p.b, p.h] : m || [];
  const t = [b && `basse vers ${b}`, h && `haute vers ${h}`].filter(Boolean).join(', ');
  return (t ? `<span>Marée ${t}</span>` : '') + (p && p.v ? `<span>Vagues ${nb(p.v,1)}\u00a0m</span>` : '');
}
const prixNuit = n => n.prix ? `${nb(n.prix, n.prix%1?2:0)}\u00a0€${S.partage ? ` en tout, ${nb(n.prix/2, n.prix/2%1?2:0)}\u00a0€ chacun` : ''}` : '';
const annonce = n => /^https:\/\//i.test(n.lien || '') ? n.lien : '';
const lienGo = q => `<a class="b soleil gros plein" href="${esc(lienMaps(q))}" target="_blank" rel="noopener noreferrer">${ic('carte')}Y aller</a>`;
function carteHtml(c) {
  const j = S.jours[jour];
  let img, quand, corps, outils = '', bas;
  const deux = (oui) => `<div class="deux"><button class="b" data-a="tard">Plus tard</button><button class="b vert" data-a="fait">${ic('coche')}${oui}</button></div>`;
  if (c.it) {
    const x = c.it;
    img = scene(sceneItem(x, j.ville)); quand = x.h ? heure(x.h) : MOMENTS[x.m];
    corps = `<h2>${esc(x.nom)}</h2>${x.note ? `<p>${esc(x.note)}</p>` : ''}`;
    outils = (x.map ? `<button data-a="montre-item" data-id="${esc(x.id)}">${ic('montrer')}Montrer au taxi</button>` : '') + `<button data-a="item" data-id="${esc(x.id)}">${ic('modifier')}Modifier</button>`;
    bas = (x.map ? lienGo(x.map) : '') + (c.fait ? `<button class="b plein" data-a="defaire">Remettre à faire</button>` : deux('C’est fait'));
  } else if (c.k === 'nuit' && c.n) {
    const n = c.n;
    img = scene('nuit'); quand = 'Cette nuit';
    corps = `<h2>${esc(n.nom)}</h2>${n.etat === 'confirmer' ? '<p><b>À confirmer</b></p>' : ''}${n.adresse ? `<p>${esc(n.adresse)}</p>` : ''}${n.du === jour && n.arrivee ? `<p>Arrivée dès ${esc(heure(n.arrivee))}</p>` : ''}${n.prix ? `<p>${prixNuit(n)}</p>` : ''}${n.ref ? `<p>Réservation <b>${esc(n.ref)}</b></p>` : ''}${n.note ? `<p>${esc(n.note)}</p>` : ''}`;
    outils = `${n.tel ? `<a href="${esc(tel(n.tel))}">${ic('tel')}Appeler</a>` : ''}<button data-a="montre-nuit" data-id="${esc(n.id)}">${ic('montrer')}Montrer au taxi</button>${annonce(n) ? `<a href="${esc(annonce(n))}" target="_blank" rel="noopener noreferrer">${ic('liste')}Annonce</a>` : ''}<button data-a="nuit" data-id="${esc(n.id)}">${ic('modifier')}Modifier</button>`;
    bas = lienGo(n.map || [n.nom, n.adresse].filter(Boolean).join(', ')) + (c.fait ? '<button class="b plein" data-a="defaire">Remettre à faire</button>' : deux('J’y suis'));
  } else if (c.k === 'nuit') {
    img = scene('nuit'); quand = 'Cette nuit'; corps = '<h2>Où dors-tu ce soir ?</h2><p>Note l’adresse et la réservation pour les avoir sans réseau.</p>';
    bas = `<button class="b soleil gros plein" data-a="nuit" data-i="${jour}">Ajouter le logement</button>`;
  } else if (c.k === 'ville') {
    img = scene('inconnu'); corps = '<h2>Où seras-tu ce jour-là ?</h2><p>Choisis une ville, je te montre quoi y faire.</p>';
    bas = '<button class="b soleil gros plein" data-a="ville">Choisir la ville</button>';
  } else if (c.k === 'vide') {
    img = sceneVille(j.ville); corps = `<h2>Une journée à inventer</h2><p>Pioche dans les idées pour ${esc(VILLES[j.ville][0])}, ou ajoute les tiennes.</p>`;
    bas = `<button class="b soleil gros plein" data-a="idees-ville">Piocher des idées</button><button class="b plein" data-a="item">${ic('plus')}Ajouter une étape</button>`;
  } else {
    const nb = j.items.filter(x => x.fait && x.type !== 'trajet').length;
    img = scene(SCENE_VILLE[j.ville] || 'autre'); corps = `<h2>Journée bouclée !</h2><p>${nb ? `${nb} tampon${nb>1?'s':''} de plus dans ta collection.` : 'Repose-toi bien.'}</p>`;
    bas = (jour < 7 ? `<button class="b soleil gros plein" data-a="aller" data-h="jour/${jour+2}">Voir le jour suivant</button>` : '') + '<button class="b plein" data-a="aller" data-h="outils/tampons">Voir mes tampons</button>';
  }
  return {bas, html:`<article class="carte ${frappe?'frappe':''}" id="carte">${c.fait && c.it ? tampon(c.it.nom, jour) : ''}<span class="avis g" aria-hidden="true">Fait</span><span class="avis d" aria-hidden="true">Plus tard</span>
    <div class="img">${img}${quand ? `<span class="quand">${esc(quand)}</span>` : ''}</div><div class="txt">${corps}</div>${outils ? `<div class="outils">${outils}</div>` : ''}</article>`};
}
function vueJour() {
  const j = S.jours[jour], v = VILLES[j.ville], c = courante(), l = pile(jour), {html, bas} = carteHtml(c);
  const s = v && soleil(JOURS[jour], v[2], v[3]);
  const mini = x => x.it ? scene(sceneItem(x.it, j.ville)) : x.k === 'nuit' ? scene('nuit') : sceneVille(j.ville);
  const reste = l.filter(x => !x.fait).length;
  return `<div class="large"><header class="barre"><button class="rond" data-a="aller" data-h="voyage" >${ic('fleche')}<small>Plateau</small></button>
    <div><p>${esc(maj(long(jour)))}</p><h1>${v ? esc(v[0]) : 'À définir'}</h1></div>
    <button class="rond" data-a="aller" data-h="jour/${jour}" aria-label="Jour précédent" ${jour===0?'disabled':''}>${ic('retour')}</button><button class="rond" data-a="aller" data-h="jour/${jour+2}" aria-label="Jour suivant" ${jour===7?'disabled':''}>${ic('suivant')}</button></header>
    ${v ? `<p class="infos"><span>${meteo(jour)}</span><span>Nuit à ${s[1]}</span>${mer(jour)}</p>` : ''}
    ${ALERTES[JOURS[jour]] ? `<p class="fete">${ALERTES[JOURS[jour]]}</p>` : ''}
    <div class="tas ${reste < 2 || c.k === 'fin' ? 'seule' : ''}">${html}</div><div class="choix">${bas}</div>
    <div class="fil" role="group" aria-label="Toutes les cartes du jour">${l.filter(x => x.k !== 'vide' && x.k !== 'ville').map(x => `<button class="pt" data-a="voir" data-k="${esc(x.k)}" aria-current="${x.k===c.k}" aria-label="${esc(nomCarte(x))}${x.fait?', fait':''}"><span>${mini(x)}</span>${x.fait ? `<i class="fini">${ic('coche')}</i>` : ''}</button>`).join('')}
      <button class="pt plus" data-a="item" aria-label="Ajouter une étape">${ic('plus')}</button></div>
    <div class="deux" style="margin:10px 0 20px"><button class="b" data-a="note">${ic('note')}Notes${j.note ? '<i class="point"></i><span class="dit">, remplies</span>' : ''}</button><button class="b" data-a="${v ? 'idees-ville' : 'ville'}">${v ? ic('idees') + 'Idées' : 'Choisir la ville'}</button></div>
    ${v ? '<p style="color:#fff;text-align:center"><button class="lien" data-a="ville">Changer de ville</button></p>' : ''}</div>`;
}
function suivante(depuis) {
  const l = pile(jour), i = l.findIndex(x => x.k === depuis);
  const n = [...l.slice(i+1), ...l.slice(0, Math.max(0,i))].find(x => !x.fait && x.k !== 'ville');
  return n ? n.k : l.every(x => x.fait) ? 'fin' : depuis;
}
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Fait sortir la carte d'un côté, puis exécute la suite.
function sortir(sens, suite) {
  const c = $('#carte');
  if (!c || calme) return suite();
  c.classList.add('part'); c.style.transform = `translateX(${sens*120}%) rotate(${sens*14}deg)`; c.style.opacity = 0;
  setTimeout(suite, 260);
}
let occupe = false;
function marquer() {
  const c = courante();
  if (occupe || c.fait || !(c.it || (c.k === 'nuit' && c.n))) return;
  if (c.it) c.it.fait = true; else S.dodo[jour] = c.n.id;
  garder(); navigator.vibrate?.(25);
  occupe = true; carteCle = c.k; frappe = true; dessiner(); frappe = false;
  setTimeout(() => { if (vue !== 'jour') { occupe = false; return; } sortir(1, () => { occupe = false; carteCle = suivante(c.k); if (vue === 'jour') dessiner(); annoncer(); }); }, calme ? 300 : 800);
}
function plusTard() {
  if (occupe) return;
  const c = courante(), n = suivante(c.k);
  if (n === c.k || n === 'fin') { replacer(); return toast('C’est la dernière carte du jour.'); }
  occupe = true; sortir(-1, () => { occupe = false; carteCle = n; if (vue === 'jour') dessiner(); annoncer(); });
}
const replacer = () => { const c = $('#carte'); if (c) { c.classList.add('part'); c.style.transform = ''; c.style.opacity = 1; c.querySelectorAll('.avis').forEach(a => a.style.opacity = 0); } };
const annoncer = () => { const t = $('#carte h2'); $('#dit').textContent = t ? t.textContent : ''; };

/* ---------- Idées ---------- */
const mesVilles = () => [...new Set(S.jours.map(j => j.ville).filter(Boolean))];
const ordreVilles = () => { const m = mesVilles(); return [...m, ...Object.keys(VILLES).filter(k => !m.includes(k))]; };
function ideesVues() {
  const o = ordreVilles(), m = mesVilles();
  return toutesIdees().filter(x => filtre ? x.ville === filtre : !m.length || m.includes(x.ville)).sort((a,b) => o.indexOf(a.ville) - o.indexOf(b.ville));
}
const aTrier = () => ideesVues().filter(x => !S.passees[x.id] && !placee(x.id).length);
function vueIdees() {
  const t = aTrier(), x = t[0], passees = ideesVues().filter(i => S.passees[i.id] && !placee(i.id).length).length;
  let c;
  if (enListe) c = `<div style="margin-top:12px">${ideesVues().map(x => { const ou = placee(x.id); return `<button class="rang" data-a="fiche" data-id="${esc(x.id)}"><span>${scene(SCENE_IDEE[x.id] || SCENE_VILLE[x.ville])}</span><span><b>${esc(x.nom)}</b><span class="doux petit">${esc(VILLES[x.ville][0])}${ou.length ? ', prévu ' + ou.map(i => esc(court(i))).join(' et ') : ''}</span></span></button>`; }).join('')}</div>`;
  else if (x) c = `<div class="tas ${t.length < 2 ? 'seule' : ''}"><article class="carte" id="carte"><span class="avis g" aria-hidden="true">Je garde</span><span class="avis d" aria-hidden="true">Je passe</span><div class="img">${scene(SCENE_IDEE[x.id] || SCENE_VILLE[x.ville])}<span class="quand">${esc(VILLES[x.ville][0])}</span></div>
      <div class="txt"><h2>${esc(x.nom)}</h2>${x.duree ? `<p class="doux"><b>${esc(x.duree)}</b></p>` : ''}${x.texte ? `<p>${esc(x.texte)}</p>` : ''}</div><div class="outils"><a href="${esc(lienMaps(x.map))}" target="_blank" rel="noopener noreferrer">${ic('carte')}Voir sur Google Maps</a></div></article></div>
      <div class="deux"><button class="b gros" data-a="passe">Je passe</button><button class="b vert gros" data-a="garde">Je garde</button></div><p class="doux petit" style="text-align:center;margin-top:12px">Glisse la carte à droite pour garder, à gauche pour passer. ${t.length} à trier.</p>`;
  else c = `<div class="tas seule"><article class="carte"><div class="img">${filtre ? sceneVille(filtre) : scene('autre')}</div><div class="txt"><h2>Tout est trié !</h2><p>Choisis une autre ville, ou ajoute ta propre idée.</p></div></article></div>${passees ? `<button class="b soleil gros plein" data-a="revoir">Revoir ${passees > 1 ? `les ${passees} idées passées` : 'l’idée passée'}</button>` : ''}`;
  return `<div class="large"><header class="titre" style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h1>Idées</h1><button class="b" data-a="liste" style="min-height:46px">${enListe ? 'Cartes' : ic('liste') + 'Liste'}</button></header>
    <div class="villes" role="group" aria-label="Choisir une ville"><button class="vb" data-a="filtre" data-v="" aria-pressed="${!filtre}"><span>${ic('idees')}</span>${mesVilles().length ? 'Mon voyage' : 'Toutes'}</button>${ordreVilles().map(k => `<button class="vb" data-a="filtre" data-v="${k}" aria-pressed="${filtre===k}"><span>${sceneVille(k)}</span>${esc(VILLES[k][0])}</button>`).join('')}</div>
    ${c}<p style="text-align:center;margin:14px 0"><button class="lien" data-a="idee-perso">Ajouter mon idée</button></p></div>`;
}
// Range l'idée dans le jour le moins chargé de sa ville.
function placer(x, i, m) {
  const r = copie(), j = S.jours[i];
  if (m == null) m = [0,2,1,3].find(k => !j.items.some(t => t.m === k)) ?? 2;
  j.items.push({id:uid(), idee:x.id, type:'visite', m, nom:x.nom, note:x.texte, map:x.map, ar:x.ar});
  if (!j.ville) j.ville = x.ville;
  delete S.passees[x.id];
  change(); setTimeout(chercherMeteo);
  toast(`Ajouté ${esc2(long(i))}, ${MOMENTS[m].toLowerCase()}.`, r);
}
const esc2 = s => s.replace(/ janvier$/, '');
function garderIdee(x) {
  const t = Math.max(0, jourJ()), l = S.jours.map((j,i) => i).filter(i => i >= t && S.jours[i].ville === x.ville).sort((a,b) => S.jours[a].items.length - S.jours[b].items.length || a - b);
  if (l.length) return sortir(1, () => placer(x, l[0]));
  replacer(); choisirJour(x);
}
function choisirJour(x) {
  feuilleLibre(`<h2>Quel jour ?</h2><p>${esc(x.nom)}</p><div class="grille">${S.jours.map((j,i) => `<button class="vb" data-i="${i}"><span>${sceneVille(j.ville)}</span>${esc(maj(court(i)))}<span class="doux" style="all:unset;font-weight:500">${j.ville ? esc(VILLES[j.ville][0]) : 'Libre'}</span></button>`).join('')}</div>`,
    b => { if (b.dataset.i != null) { feuille.close(); placer(x, +b.dataset.i); } });
}

/* ---------- Outils ---------- */
const nb = (x, d=0) => new Intl.NumberFormat('fr-FR', {minimumFractionDigits:d, maximumFractionDigits:d}).format(x);
const enEuro = x => x.dev === 'MAD' ? x.montant / S.taux : x.montant;
// Le prix des logements compte tout seul dans les dépenses.
const lignes = () => [...S.depenses, ...S.nuits.filter(n => n.prix > 0).map(n => ({nuit:n.id, montant:n.prix, dev:'EUR', cat:'Logement', nom:n.nom, jour:n.du}))];
const depense = () => lignes().reduce((s,x) => s + enEuro(x), 0);
const part = x => S.partage ? x / 2 : x;
function vueOutils() {
  const P = {argent:vueArgent, phrases:vuePhrases, urgences:vueUrgences, valise:vueValise, logements:vueNuits, tampons:vueTampons, savoir:vueSavoir, donnees:vueDonnees};
  if (P[sous]) { const [t, c] = P[sous](); return `<div class="large"><header class="titre"><button class="lien" data-a="aller" data-h="outils">${ic('retour')}Outils</button><h1>${t}</h1></header>${c}</div>`; }
  const cases = LISTES.flatMap(l => l[1]), ok = cases.filter(x => S.coches[x[0]]).length, nuits = JOURS.slice(0,7).filter((_,i) => nuitDe(i)).length, n = collection().length;
  const T = [['argent','souk','Argent',`${nb(part(depense()),2)} €${S.partage ? ', ta part' : ' dépensés'}`],['phrases','musique','Phrases','À dire ou à montrer'],['logements','nuit','Logements',`${nuits} nuit${nuits>1?'s':''} sur 7`],['valise','avion','Valise',`${ok} sur ${cases.length}`],['urgences','hammam','Urgences','Police, ambulance'],['tampons','autre','Tampons',n ? `${n} gagné${n>1?'s':''}` : 'Ta collection'],['savoir','repas','Bon à savoir','Pièges et usages'],['donnees','palais','Mes données','Copier, restaurer']];
  return `<div class="large"><header class="titre"><h1>Outils</h1></header><div class="tuiles">${T.map(t => `<button class="tuile" data-a="aller" data-h="outils/${t[0]}"><span class="img">${scene(t[1])}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join('')}</div></div>`;
}
function vueArgent() {
  const tot = depense(), par = CATS.map(c => [c, lignes().filter(x => x.cat === c).reduce((s,x) => s + enEuro(x), 0)]).filter(x => x[1] > 0).sort((a,b) => b[1]-a[1]), moi = part(tot);
  return ['Argent', `<div class="bloc" style="margin-top:18px"><div class="conv"><label>Dirhams<input id="mad" inputmode="decimal" autocomplete="off" value="100"></label><label>Euros<input id="eur" inputmode="decimal" autocomplete="off" value="${nb(100/S.taux,2)}"></label></div>
  <p class="doux petit" style="margin-top:10px">1 € = ${nb(S.taux,2)} dirhams, ${S.tauxDate ? `taux du ${esc(fmt(S.tauxDate,{day:'numeric',month:'long'}))}` : 'taux indicatif de fin 2026'}. Le bureau de change donnera un peu moins.</p><button class="lien" data-a="taux">Changer le taux</button></div>
  <div class="bloc"><p class="doux"><b>${S.partage ? 'Ta part' : 'Dépensé'}</b></p><p class="total">${nb(moi,2)} €</p><p class="doux">${S.partage ? `La moitié de ${nb(tot,2)} €, partagés avec ${esc(S.partage)}` : `${nb(tot*S.taux)} dirhams`}</p>
  ${S.budget ? `<div class="jauge"><i style="width:${Math.min(100, moi/S.budget*100)}%"></i></div><p style="margin-top:6px">${moi <= S.budget ? `Reste ${nb(S.budget-moi,2)} € sur ${nb(S.budget)} €` : `Dépassé de ${nb(moi-S.budget,2)} € (budget ${nb(S.budget)} €)`}</p>` : ''}
  <div class="ligne"><button class="b soleil plein" data-a="depense">${ic('plus')}Noter une dépense</button></div><button class="lien" data-a="budget" style="margin-top:8px">${S.budget ? 'Changer mon budget' : 'Fixer mon budget'}</button><br><button class="lien" data-a="partage">${S.partage ? 'Changer le partage' : 'Partager les frais à deux'}</button></div>
  ${par.length ? `<h2>${S.partage ? 'Ta part par catégorie' : 'Par catégorie'}</h2><div class="bloc"><table>${par.map(x => `<tr><td>${x[0]}</td><td class="n">${nb(part(x[1]),2)} €</td></tr>`).join('')}</table></div>
  <h2>Toutes les dépenses</h2><div class="bloc"><table>${lignes().sort((a,b) => b.jour - a.jour).map(x => `<tr><td><button data-a="${x.nuit ? 'nuit' : 'depense'}" data-id="${esc(x.nuit || x.id)}" style="min-height:44px;width:100%"><b>${esc(x.nom || x.cat)}</b><br><span class="doux petit">${esc(court(x.jour))}, ${esc(x.cat)}</span></button></td><td class="n">${nb(x.montant, x.montant%1?2:0)} ${x.dev==='MAD'?'dh':'€'}${S.partage ? `<br><span class="doux petit" style="font-weight:500">${nb(enEuro(x)/2,2)} € chacun</span>` : ''}</td></tr>`).join('')}</table></div>` : ''}`];
}
const vuePhrases = () => ['Phrases', `<p class="doux" style="margin-top:6px">Touche une phrase pour la montrer en grand, en arabe.</p>${PHRASES.map((p,i) => `<button class="phrase" data-a="phrase" data-i="${i}"><span class="doux">${p[0]}</span><b>${p[1]}</b></button>`).join('')}`];
const vueUrgences = () => ['Urgences', `<div style="margin-top:16px">${URGENCES.map(u => `<a class="appel" href="tel:${u[1]}"><span><b>${u[0]}</b>${u[2]?`<br><span class="doux petit">${u[2]}</span>`:''}</span><strong>${u[1]}</strong></a>`).join('')}</div>
  <h2>Mes numéros</h2>${S.contacts.map(c => `<div class="appel"><button data-a="contact" data-id="${esc(c.id)}" style="min-height:44px"><b>${esc(c.nom)}</b><br><span class="doux petit">Modifier</span></button><a class="b" href="${esc(tel(c.tel))}">${ic('tel')}${esc(c.tel)}</a></div>`).join('')}
  <p class="doux" style="margin:8px 0 12px">Pense à l’assistance voyage, à l’opposition de ta carte bancaire et au consulat de ton pays.</p><button class="b soleil plein" data-a="contact">${ic('plus')}Ajouter un numéro</button>`];
function vueValise() {
  const t = LISTES.flatMap(l => l[1]), ok = t.filter(x => S.coches[x[0]]).length;
  return ['Valise', `<div class="jauge"><i style="width:${ok/t.length*100}%"></i></div><p class="doux" style="margin-top:6px">${ok === t.length ? 'Tout est prêt, bon voyage !' : `${ok} sur ${t.length}`}</p>${LISTES.map(l => `<h2>${l[0]}</h2><div class="bloc">${l[1].map(x => `<button class="case" role="checkbox" aria-checked="${!!S.coches[x[0]]}" data-a="coche" data-id="${x[0]}"><span class="coche">${ic('coche')}</span><span>${x[1]}</span></button>`).join('')}</div>`).join('')}`];
}
function vueNuits() {
  let h = '', i = 0, manque = 0;
  while (i < 7) {
    const n = nuitDe(i);
    if (n) {
      const fin = Math.max(i+1, n.au), k = fin - i;
      h += `<h2>${maj(court(i))} au ${court(Math.min(7,fin))} <span class="doux" style="font-weight:500">${k} nuit${k>1?'s':''}</span></h2><div class="bloc"><h3>${esc(n.nom)}</h3>${n.etat === 'confirmer' ? '<p style="color:var(--rouge);font-weight:700">À confirmer</p>' : ''}${n.prix ? `<p>${prixNuit(n)}</p>` : ''}${n.adresse ? `<p class="doux">${esc(n.adresse)}</p>` : ''}${n.ref ? `<p>Réservation <b>${esc(n.ref)}</b></p>` : ''}${n.depart ? `<p class="doux">Départ avant ${esc(heure(n.depart))}</p>` : ''}
        <div class="ligne"><a class="b soleil" href="${esc(lienMaps(n.map || [n.nom, n.adresse].filter(Boolean).join(', ')))}" target="_blank" rel="noopener noreferrer">${ic('carte')}Y aller</a><button class="b" data-a="nuit" data-id="${esc(n.id)}">Modifier</button>${n.tel ? `<a class="b" href="${esc(tel(n.tel))}">Appeler</a>` : ''}${annonce(n) ? `<a class="b" href="${esc(annonce(n))}" target="_blank" rel="noopener noreferrer">Annonce</a>` : ''}</div></div>`;
      i = fin;
    } else {
      manque++;
      const v = VILLES[S.jours[i].ville];
      h += `<h2>Nuit du ${esc(court(i))}</h2><div class="bloc"><p class="doux">À trouver${v ? ' : ' + v[0] : ''}</p><div class="ligne"><button class="b" data-a="nuit" data-i="${i}">${ic('plus')}Ajouter le logement</button></div></div>`;
      i++;
    }
  }
  return ['Logements', `<p class="doux" style="margin-top:6px">${manque ? `${manque} nuit${manque>1?'s':''} sur 7 à trouver.` : 'Les 7 nuits sont notées.'}</p>${h}`];
}
function vueTampons() {
  const c = collection();
  return ['Mes tampons', c.length ? `<div class="tampons">${c.map((x,i) => tampon(x[0], x[1], i)).join('')}</div>` : `<div class="bloc" style="margin-top:18px"><h3>Pas encore de tampon</h3><p style="margin-top:6px">À chaque visite terminée, touche « C’est fait » et son tampon arrive ici.</p><div class="ligne"><button class="b soleil" data-a="aller" data-h="voyage">Retour au plateau</button></div></div>`];
}
const vueSavoir = () => ['Bon à savoir', `<div style="margin-top:16px">${SAVOIR.map(s => `<details><summary>${s[0]}</summary><div>${s[1]}</div></details>`).join('')}</div>`];
const vueDonnees = () => ['Mes données', `<div class="bloc" style="margin-top:18px"><p>Tout ce que tu notes reste dans ce téléphone. Fais une copie de temps en temps : elle sert aussi à passer ton voyage sur un autre téléphone.</p><div class="ligne"><button class="b soleil plein" data-a="export">Copier ma sauvegarde</button><button class="b plein" data-a="import">Restaurer une sauvegarde</button><button class="b plein" data-a="relire">Recharger l’itinéraire publié</button></div></div>
  <div class="bloc"><h3>Changer de parcours</h3><p class="doux" style="margin-top:4px">Remplace le programme des 8 jours. Les logements restent.</p><div class="ligne"><button class="b" data-a="parcours">Voir les parcours</button><button class="b rouge" data-a="vider">Vider l’itinéraire</button></div></div><p class="doux petit" id="etat" style="margin-top:16px"></p>`];

/* ---------- Affichage ---------- */
function dessiner(haut) {
  const y = scrollY, fx = $('.fil')?.scrollLeft || 0, vx = $('.villes')?.scrollLeft || 0;
  const v = VILLES[S.jours[jour].ville];
  document.documentElement.style.setProperty('--ville', v ? v[1] : '#3B4E8C');
  document.body.dataset.vue = vue;
  $('#vue').innerHTML = {voyage:vueVoyage, jour:vueJour, idees:vueIdees, outils:vueOutils}[vue]();
  $('#onglets').innerHTML = [['voyage','Voyage'],['idees','Idées'],['outils','Outils']].map(o => `<button data-a="aller" data-h="${o[0]}" ${o[0] === (vue === 'jour' ? 'voyage' : vue) ? 'aria-current="page"' : ''}><span>${ic(o[0])}</span>${o[1]}</button>`).join('');
  const c = getComputedStyle(document.documentElement);
  $('meta[name=theme-color]').content = c.getPropertyValue({voyage:'--ciel', jour:'--ville'}[vue] || '--fond').trim();
  if (sous === 'donnees') etatHorsLigne();
  const carte = $('#carte');
  if (carte && vue === 'jour') glisser(carte, marquer, plusTard, c2 => !c2.fait && (c2.it || (c2.k === 'nuit' && c2.n)));
  if (carte && vue === 'idees') glisser(carte, () => A.garde(), () => A.passe(), () => true);
  if (!haut) { if ($('.fil')) $('.fil').scrollLeft = fx; if ($('.villes')) $('.villes').scrollLeft = vx; }
  scrollTo(0, haut ? 0 : y);
}
// Geste : droite = oui, gauche = non.
function glisser(el, oui, non, permis) {
  let x0 = null, y0, dx = 0, id;
  const fin = annule => {
    if (x0 === null) return;
    x0 = null;
    const ok = !annule && Math.abs(dx) > 90;
    if (ok && dx > 0) { replacer(); oui(); } else if (ok) non(); else replacer();
    dx = 0;
  };
  el.addEventListener('pointerdown', e => { if (occupe || e.button || e.target.closest('button,a') || !permis(vue === 'jour' ? courante() : {})) return; x0 = e.clientX; y0 = e.clientY; id = e.pointerId; el.classList.remove('part'); });
  el.addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== id) return;
    dx = e.clientX - x0;
    if (Math.abs(dx) < 8) return;
    if (!el.hasPointerCapture(id)) try { el.setPointerCapture(id); } catch {}
    el.style.transform = `translateX(${dx}px) rotate(${dx/22}deg)`;
    el.querySelector('.avis.g').style.opacity = Math.min(1, Math.max(0, dx/90));
    el.querySelector('.avis.d').style.opacity = Math.min(1, Math.max(0, -dx/90));
  });
  el.addEventListener('pointerup', () => fin(false));
  el.addEventListener('pointercancel', () => fin(true));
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
  minuteur = setTimeout(() => t.hidden = true, retour ? 7000 : 3000);
}

/* ---------- Feuilles de saisie ---------- */
const feuille = $('#feuille');
const champ = (n, l, v, a='') => `<label>${l}<input name="${n}" value="${esc(v)}" autocomplete="off" ${a}></label>`;
const choix = (n, l, v, o) => `<label>${l}<select name="${n}">${o.map(x => `<option value="${esc(x[0])}" ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label>`;
const optJours = (a=0, b=7) => JOURS.map((_, i) => [i, maj(long(i))]).slice(a, b+1);
const optVilles = () => Object.entries(VILLES).map(([k,v]) => [k, v[0]]);
function ouvrir(titre, corps, ok, valider, suppr) {
  feuille.onclick = null;
  feuille.innerHTML = `<form method="dialog"><h2>${titre}</h2>${corps}<p role="alert" style="color:var(--rouge);font-weight:700" hidden></p><div class="deux"><button type="button" class="b" data-f="non">Annuler</button><button type="submit" class="b vert">${ok}</button></div>${suppr ? '<button type="button" class="b rouge plein" data-f="suppr">Supprimer</button>' : ''}</form>`;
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
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0;
}
// Feuille sans formulaire : des choix à toucher.
function feuilleLibre(corps, touche) {
  feuille.innerHTML = `<div class="int">${corps}<button class="b plein" data-f="non">Fermer</button></div>`;
  feuille.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) feuille.close(); else touche(b); };
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0;
}
feuille.addEventListener('click', e => { if (e.target === feuille) feuille.close(); });
const nombre = s => { const x = parseFloat(String(s).replace(/[\s\u202f\u00a0]/g,'').replace(',','.')); return isFinite(x) ? x : 0; };

function feuilleItem(it) {
  const x = it || {m:0, type:'visite'}, de = jour;
  ouvrir(it ? 'Modifier l’étape' : 'Ajouter une étape',
    champ('nom','Quoi',x.nom,'required') +
    choix('type','Type',x.type,[['visite','Visite'],['repas','Repas'],['trajet','Trajet, vol'],['autre','Autre']]) +
    choix('jour','Jour',de,optJours()) +
    `<div class="deux">${choix('m','Moment',x.m,MOMENTS.map((a,i) => [i,a]))}${champ('h','Heure précise',x.h,'type="time"')}</div>` +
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
      carteCle = +d.jour === de ? n.id : null;
    },
    it && (() => { S.jours[de].items = S.jours[de].items.filter(t => t.id !== it.id); carteCle = null; }));
}
function feuilleNuit(n, i) {
  const x = n || {du: i, au: i + 1};
  ouvrir(n ? 'Modifier le logement' : 'Ajouter un logement',
    champ('nom','Nom',x.nom,'required') +
    `<div class="deux">${choix('du','Arrivée',x.du,optJours(0,6))}${choix('au','Départ',x.au,optJours(1,7))}</div>` +
    champ('adresse','Adresse',x.adresse) + champ('map','Lien Google Maps (facultatif)',x.map) +
    `<div class="deux">${champ('prix','Prix total en euros', x.prix ? String(x.prix).replace('.',',') : '','inputmode="decimal"')}${choix('etat','Réservation', x.etat || 'ok', [['ok','Confirmée'],['confirmer','À confirmer']])}</div>` +
    champ('tel','Téléphone',x.tel,'type="tel"') + champ('ref','Numéro de réservation',x.ref) + champ('lien','Lien de l’annonce',x.lien) +
    `<div class="deux">${champ('arrivee','Arrivée dès',x.arrivee,'type="time"')}${champ('depart','Départ avant',x.depart,'type="time"')}</div>` +
    `<label>Note<textarea name="note" placeholder="Code, point de rendez-vous, petit-déjeuner…">${esc(x.note)}</textarea></label>`,
    n ? 'Enregistrer' : 'Ajouter',
    d => {
      if (!d.nom) return 'Donne un nom au logement.';
      const du = +d.du, au = +d.au;
      if (au <= du) return 'Le départ doit être après l’arrivée.';
      const c = S.nuits.find(k => k.id !== x.id && k.du < au && du < k.au);
      if (c) return `Ces dates se chevauchent avec « ${c.nom} ».`;
      const r = {...x, ...d, id: x.id || uid(), du, au, prix: Math.max(0, nombre(d.prix))};
      const k = S.nuits.findIndex(t => t.id === r.id);
      if (k >= 0) S.nuits[k] = r; else S.nuits.push(r);
    },
    n && (() => { S.nuits = S.nuits.filter(t => t.id !== n.id); }));
}
function montrer(ar, fr, dessous, taxi) {
  const m = $('#montre');
  m.innerHTML = `<div class="int">${taxi ? '<p class="ar" lang="ar" style="font-size:clamp(24px,7vw,38px);font-weight:500">عفاك وصلني لهاد العنوان</p>' : ''}${ar ? `<p class="ar" lang="ar">${esc(ar)}</p>` : ''}<p class="fr">${esc(fr)}</p>${dessous ? `<p style="font-size:20px;overflow-wrap:anywhere">${esc(dessous)}</p>` : ''}<button class="b gros" onclick="this.closest('dialog').close()">Fermer</button></div>`;
  m.showModal();
}
function choisirParcours() {
  feuilleLibre(`<h2>Choisis un parcours</h2>${TRAMES.map(t => `<button class="trame" data-id="${t.id}"><h3>${t.nom}</h3><p class="doux">${t.texte}</p><span class="mini">${t.jours.map(k => k[0]).filter((a,i,l) => a !== l[i-1]).map(k => `<span>${sceneVille(k)}</span>`).join('')}</span></button>`).join('')}<p class="doux petit">Tout reste modifiable ensuite.</p>`,
    b => { feuille.close(); chargerTrame(b.dataset.id); });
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
  carteCle = null; garder(); aller('voyage'); chercherMeteo(); toast('Parcours chargé. Touche un jour.', r);
}

/* ---------- Actions ---------- */
const A = {
  aller: d => aller(d.h),
  parcours: choisirParcours,
  voir: d => { if (occupe) return; carteCle = d.k; dessiner(); annoncer(); document.querySelector('.pt[aria-current=true]')?.focus({preventScroll:true}); },
  fait: marquer,
  tard: plusTard,
  defaire: () => { const c = courante(); if (c.it) c.it.fait = false; else delete S.dodo[jour]; carteCle = c.k; change(); },
  ville: () => feuilleLibre(`<h2>Où seras-tu ?</h2><p>${esc(maj(long(jour)))}</p><div class="grille">${Object.keys(VILLES).map(k => `<button class="vb" data-v="${k}" aria-pressed="${S.jours[jour].ville===k}"><span>${sceneVille(k)}</span>${esc(VILLES[k][0])}</button>`).join('')}</div>`, b => { S.jours[jour].ville = b.dataset.v; carteCle = null; feuille.close(); change(); chercherMeteo(); }),
  note: () => ouvrir('Notes du jour', `<label>${esc(maj(long(jour)))}<textarea name="n" style="min-height:180px" placeholder="Un resto repéré, un code de porte…">${esc(S.jours[jour].note)}</textarea></label>`, 'Enregistrer', d => { S.jours[jour].note = d.n; }),
  item: d => feuilleItem(d.id && S.jours[jour].items.find(t => t.id === d.id)),
  nuit: d => feuilleNuit(d.id && S.nuits.find(t => t.id === d.id), d.i != null ? +d.i : Math.min(6, jour)),
  'idees-ville': () => { filtre = S.jours[jour].ville; enListe = false; aller('idees'); },
  filtre: d => { filtre = d.v; dessiner(); },
  liste: () => { enListe = !enListe; dessiner(true); },
  garde: () => { const x = aTrier()[0]; if (x) garderIdee(x); },
  passe: () => { const x = aTrier()[0]; if (x && !occupe) { occupe = true; sortir(-1, () => { occupe = false; S.passees[x.id] = 1; change(); annoncer(); }); } },
  revoir: () => { ideesVues().forEach(x => delete S.passees[x.id]); change(); },
  fiche: d => {
    const x = toutesIdees().find(t => t.id === d.id), ou = placee(x.id), perso = S.idees.includes(x);
    feuilleLibre(`<div class="img">${scene(SCENE_IDEE[x.id] || SCENE_VILLE[x.ville])}</div><div><h2>${esc(x.nom)}</h2><p class="doux">${esc(VILLES[x.ville][0])}${x.duree ? ', ' + esc(x.duree) : ''}</p></div>${x.texte ? `<p>${esc(x.texte)}</p>` : ''}${ou.length ? `<p><b>Prévu ${ou.map(i => esc(long(i))).join(' et ')}</b></p>` : ''}<button class="b soleil plein" data-c="placer">${ou.length ? 'Ajouter un autre jour' : 'Ajouter à un jour'}</button><a class="b plein" href="${esc(lienMaps(x.map))}" target="_blank" rel="noopener noreferrer">${ic('carte')}Google Maps</a>${perso ? '<button class="b rouge plein" data-c="suppr">Supprimer mon idée</button>' : ''}`,
      b => { if (b.dataset.c === 'placer') choisirJour(x); else { const r = copie(); S.idees = S.idees.filter(t => t.id !== x.id); feuille.close(); change(); toast('Supprimé.', r); } });
  },
  'idee-perso': () => ouvrir('Mon idée', champ('nom','Quoi','','required') + choix('ville','Ville', filtre || mesVilles()[0] || 'marrakech', optVilles()) + champ('map','Adresse ou lien Google Maps','') + '<label>Note<textarea name="texte"></textarea></label>', 'Ajouter', d => { if (!d.nom) return 'Donne un nom à ton idée.'; S.idees.push({id:uid(), ...d, map: d.map || d.nom + ', ' + VILLES[d.ville][0]}); filtre = d.ville; }),
  'montre-item': d => { const x = S.jours[jour].items.find(t => t.id === d.id); montrer(x.ar, x.nom, /^https?:/i.test(x.map) || x.map === x.nom ? '' : x.map, true); },
  'montre-nuit': d => { const x = S.nuits.find(t => t.id === d.id); montrer('', x.nom, [x.adresse, x.tel].filter(Boolean).join(' / '), true); },
  phrase: d => { const p = PHRASES[+d.i]; montrer(p[2], p[1], p[0]); },
  coche: d => { S.coches[d.id] = !S.coches[d.id]; change(); document.querySelector(`.case[data-id="${d.id}"]`)?.focus({preventScroll:true}); },
  depense: d => {
    const x = S.depenses.find(t => t.id === d.id) || {dev:'MAD', cat:'Repas', jour: Math.max(0, jourJ())}, ex = !!x.id;
    ouvrir(ex ? 'Modifier la dépense' : 'Noter une dépense', `<div class="deux">${champ('montant', S.partage ? 'Prix total' : 'Montant', ex ? String(x.montant).replace('.',',') : '','inputmode="decimal" required')}${choix('dev','Monnaie',x.dev,[['MAD','Dirhams'],['EUR','Euros']])}</div>` + choix('cat','Catégorie',x.cat,CATS.map(c => [c,c])) + champ('nom','Quoi (facultatif)',x.nom) + choix('jour','Jour',x.jour,optJours()), ex ? 'Enregistrer' : 'Ajouter', f => {
      const m = nombre(f.montant); if (m <= 0) return 'Écris un montant supérieur à zéro.';
      const r = {...x, ...f, id: x.id || uid(), montant:m, jour:+f.jour}, k = S.depenses.findIndex(t => t.id === r.id);
      if (k >= 0) S.depenses[k] = r; else S.depenses.push(r);
    }, ex && (() => { S.depenses = S.depenses.filter(t => t.id !== x.id); }));
  },
  partage: () => ouvrir('Partager les frais', '<p>Tu notes toujours le prix total, l’appli le divise par deux. Laisse vide pour ne rien partager.</p>' + champ('p','Avec qui', S.partage), 'Enregistrer', d => { S.partage = d.p; }),
  budget: () => ouvrir('Mon budget', champ('b', S.partage ? 'Ma part maximum, en euros' : 'Montant en euros', S.budget || '', 'inputmode="decimal"'), 'Enregistrer', d => { S.budget = Math.max(0, nombre(d.b)); }),
  taux: () => ouvrir('Taux de change', champ('t','Dirhams pour 1 euro', nb(S.taux,2), 'inputmode="decimal"') + '<button type="button" class="b" id="tauxnet">Chercher le taux du jour (réseau)</button>', 'Enregistrer', d => { const t = nombre(d.t); if (t <= 0) return 'Écris un taux, par exemple 10,80.'; if (nb(t,2) !== nb(S.taux,2)) { S.taux = t; S.tauxDate = auj(); } }),
  contact: d => { const x = S.contacts.find(t => t.id === d.id); ouvrir(x ? 'Modifier le numéro' : 'Ajouter un numéro', champ('nom','Nom',x?.nom,'required') + champ('tel','Téléphone',x?.tel,'type="tel" required'), 'Enregistrer', f => { if (!f.nom || !f.tel) return 'Il faut un nom et un numéro.'; if (x) Object.assign(x, f); else S.contacts.push({id:uid(), ...f}); }, x && (() => { S.contacts = S.contacts.filter(t => t.id !== x.id); })); },
  export: async () => { try { await navigator.clipboard.writeText(copie()); toast('Copié. Colle-le dans une note ou un message à toi-même.'); } catch { ouvrir('Ma sauvegarde', `<label>Copie tout ce texte<textarea readonly>${esc(copie())}</textarea></label>`, 'Fermer', () => {}); } },
  import: () => ouvrir('Restaurer une sauvegarde', '<p>Le contenu actuel sera remplacé.</p><label>Colle ta sauvegarde<textarea name="t"></textarea></label>', 'Restaurer', d => { let o; try { o = JSON.parse(d.t); } catch { return 'Ce texte n’est pas une sauvegarde complète. Recopie-le en entier.'; } if (!o || !Array.isArray(o.jours)) return 'Ce texte n’est pas une sauvegarde de cette appli.'; const r = copie(); S = propre(o); toast('Sauvegarde restaurée.', r); }),
  vider: () => { const r = copie(), n = neuf(); S.jours = n.jours; S.nuits = []; S.dodo = {}; S.passees = {}; carteCle = null; change(); toast('Itinéraire et logements vidés.', r); },
  'plan-oui': () => { const r = copie(); appliquerPlan(planNeuf); planNeuf = null; carteCle = null; change(); chercherMeteo(); toast('Itinéraire mis à jour.', r); },
  mdp: () => ouvrir('Mot de passe', champ('mdp','Mot de passe','','autocapitalize="none" autocorrect="off" spellcheck="false" required'), 'Ouvrir', d => { deverrouiller(d.mdp); return 'Vérification…'; }),
  'mdp-tard': () => { verrou.plusTard = true; dessiner(); },
  relire: async () => { if (!navigator.onLine) return toast('Il faut du réseau pour ça.'); S.planVersion = S.planRefuse = 0; planNeuf = verrou = null; garder(); await chercherPlan(); if (planNeuf || verrou) aller('voyage'); else toast('Itinéraire à jour.'); },
  'plan-non': () => { S.planRefuse = planNeuf.version; planNeuf = null; change(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) A[b.dataset.a](b.dataset);
  if (e.target.id === 'tauxnet') chercherTaux(e.target);
});
document.addEventListener('input', e => {
  if (e.target.id === 'mad') $('#eur').value = nb(nombre(e.target.value) / S.taux, 2);
  if (e.target.id === 'eur') $('#mad').value = nb(nombre(e.target.value) * S.taux, 0);
});

/* ---------- Ce qui se met à jour quand il y a du réseau ---------- */
const saisie = () => occupe || feuille.open || $('#montre').open || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
async function json(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(u, {signal:c.signal, cache:'no-store', credentials:'omit'}); if (!r.ok) throw r.status; return await r.json(); } finally { clearTimeout(t); }
}
// Open-Meteo : seules les coordonnées de la ville sont envoyées.
async function chercherMeteo() {
  const debut = JOURS.find(d => d >= auj());
  if (!navigator.onLine || !debut) return;
  let neuve = false;
  for (const k of mesVilles()) {
    if (S.meteo[k] && Date.now() - S.meteo[k].t < 3*36e5) continue;
    try {
      const v = VILLES[k], o = await json(`https://api.open-meteo.com/v1/forecast?latitude=${v[2]}&longitude=${v[3]}&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&timezone=GMT&start_date=${debut}&end_date=${JOURS[7]}`);
      const j = {};
      o.daily.time.forEach((d,i) => { const a = o.daily.temperature_2m_min[i], b = o.daily.temperature_2m_max[i]; if (a != null && b != null) j[d] = [Math.round(a), Math.round(b), o.daily.precipitation_probability_max[i]]; });
      S.meteo[k] = {t:Date.now(), j}; neuve = true;
    } catch {}
  }
  if (mesVilles().includes('imsouane') && !(Date.now() - S.mer.t < 3*36e5)) try {
    const o = (await json(`https://marine-api.open-meteo.com/v1/marine?latitude=30.83&longitude=-9.84&hourly=sea_level_height_msl,wave_height&timezone=GMT&start_date=${debut}&end_date=${JOURS[7]}`)).hourly;
    S.mer = {t:Date.now(), j:marees(o)}; neuve = true;
  } catch {}
  if (neuve) { garder(); if (vue === 'jour' && !saisie()) dessiner(); }
}
// Cherche les creux et les sommets de la mer entre 6 h et 20 h, à la demi-heure.
function marees(o) {
  const j = {}, n = o.sea_level_height_msl;
  for (let i = 1; i < n.length - 1; i++) {
    const [a,b,c] = [n[i-1], n[i], n[i+1]], d = o.time[i].slice(0,10), h = +o.time[i].slice(11,13);
    if (a == null || b == null || c == null || h < 6 || h > 20) continue;
    j[d] = j[d] || {v: o.wave_height[i]};
    if (h === 12) j[d].v = o.wave_height[i];
    const s = b > a && b >= c ? 'h' : b < a && b <= c ? 'b' : '';
    if (!s || j[d][s]) continue;
    const x = Math.round((h + (a - c) / (2 * (a - 2*b + c))) * 2) / 2;
    j[d][s] = `${Math.floor(x)} h${x % 1 ? ' 30' : ''}`;
  }
  return j;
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
  // Une étape tirée des idées reprend leur texte, leur adresse et leur nom arabe.
  const plein = x => { const d = IDEES.find(t => t.id === x.idee); return d ? {type:'visite', nom:d.nom, note:d.texte, map:d.map, ar:d.ar, ...x} : x; };
  const n = propre({jours:p.jours.map(j => ({...j, items:(j.items || []).map(plein)})), nuits:p.nuits});
  // Mise à jour d'un itinéraire déjà chargé : ce que la personne a ajouté (id en « x ») ou complété reste.
  const suite = S.planVersion > 0, ajout = x => suite && x.id[0] === 'x', avant = S.nuits;
  S.jours = n.jours.map((j,i) => ({...j, note: notes[i] || j.note, items: [...j.items.map(x => ({...x, fait: faits.has(x.id)})), ...S.jours[i].items.filter(ajout)]}));
  S.nuits = n.nuits.map(k => {
    const v = suite && avant.find(x => x.id === k.id);
    if (!v) return k;
    const r = {...k};
    for (const c of ['prix','tel','ref','arrivee','depart','adresse','map','note']) if (!r[c] && v[c]) r[c] = v[c];
    if (v.etat === 'ok') r.etat = 'ok';
    return r;
  });
  S.nuits.push(...avant.filter(ajout).filter(x => !S.nuits.some(k => k.du < x.au && x.du < k.au)));
  S.planVersion = p.version; if (p.partage != null) S.partage = String(p.partage);
}
async function chercherPlan() {
  try {
    const p = await json('plan.json');
    if (!(p.version > S.planVersion) || p.version === S.planRefuse || planNeuf?.version === p.version) return;
    if (!p.chiffre) return recevoir(p);
    if (verrou?.version !== p.version) verrou = p;
    const mdp = localStorage.getItem(ACCES), o = mdp && await dechiffrer(p.chiffre, mdp);
    if (o) recevoir({...o, version:p.version}); else if (!saisie()) dessiner();
  } catch {}
}
function recevoir(p) {
  if (!Array.isArray(p.jours)) return;
  verrou = null;
  if (voyageVide() && !S.nuits.length) { appliquerPlan(p); garder(); chercherMeteo(); }
  else planNeuf = p;
  if (!saisie()) dessiner();
}
// L'itinéraire publié est illisible sans le mot de passe (AES, clé dérivée par PBKDF2).
const ACCES = 'maroc-acces';
async function dechiffrer(D, mdp) {
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), sub = crypto.subtle;
  const k = await sub.importKey('raw', new TextEncoder().encode(mdp), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await sub.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:raw(D.s), iterations:D.n}, k, 512));
  const iv = raw(D.i), c = raw(D.c), tout = new Uint8Array(iv.length + c.length);
  tout.set(iv); tout.set(c, iv.length);
  const m = await sub.importKey('raw', b.slice(32), {name:'HMAC', hash:'SHA-256'}, false, ['verify']);
  if (!await sub.verify('HMAC', m, raw(D.m), tout)) return null;
  const a = await sub.importKey('raw', b.slice(0,32), 'AES-CBC', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-CBC', iv}, a, c)));
}
async function deverrouiller(texte) {
  const mdp = texte.toLowerCase().replace(/[^a-z0-9]/g, ''), p = verrou;
  let o = null;
  try { o = await dechiffrer(p.chiffre, mdp); } catch {}
  if (!o) { const e = feuille.querySelector('[role=alert]'); if (e) e.textContent = 'Mot de passe incorrect. Vérifie chaque lettre.'; return; }
  try { localStorage.setItem(ACCES, mdp); } catch {}
  document.activeElement?.blur(); feuille.close(); recevoir({...o, version:p.version}); dessiner();
}
async function etatHorsLigne() {
  const pret = 'caches' in window && (await caches.keys()).some(k => k.startsWith('maroc-')) && navigator.serviceWorker?.controller;
  const e = $('#etat');
  if (e) e.textContent = pret ? 'Prête : cette appli s’ouvre sans réseau.' : 'L’appli n’est pas encore enregistrée pour le mode hors connexion. Ouvre-la avec du réseau.';
}

addEventListener('hashchange', router);
if (!location.hash && jourJ() >= 0) history.replaceState(null, '', '#jour/' + (jourJ() + 1));
router();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const avantMaj = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Nouvelle version installée : on recharge, sauf si une saisie est en cours.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avantMaj && !saisie()) location.reload(); else if (sous === 'donnees') etatHorsLigne(); });
  navigator.storage?.persist?.();
}
const reseau = () => { chercherMeteo(); chercherPlan(); };
reseau();
addEventListener('online', reseau);
let vu = auj();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (vu !== auj()) { vu = auj(); if (jourJ() >= 0 && !saisie()) { carteCle = null; aller('jour/' + (jourJ() + 1)); } }
  reseau();
});
