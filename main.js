// Explosions YouTube : repère les vidéos qui font au moins 10 fois les vues habituelles de leur chaîne.
// Programme JavaScript pour Mac (osascript -l JavaScript), sans rien à installer.
// Lancé sans argument : fenêtres de départ, puis la recherche part en arrière-plan.
// Lancé avec « travail complet|liste » : la recherche elle-même (8 requêtes YouTube à la fois).
ObjC.import('Foundation');
const app = Application.currentApplication();
app.includeStandardAdditions = true;

const TITRE = 'Explosions YouTube';
const VERSION = '4.4';
const JOURS = 30;            // vidéos publiées ces 30 derniers jours
const SEUIL = 10;            // au moins 10 x les vues habituelles de la chaîne
const VUES_MIN = 100000;     // minimum 100 000 vues
// Chaînes d'info (au moins 3 vidéos par jour, ex. franceinfo, France 24, euronews) : traitées à part
const INFO_PAR_JOUR = 3;     // à partir de combien de vidéos par jour une chaîne est une chaîne d'info
const INFO_JOURS = 7;        // on regarde leur semaine
const INFO_SEUIL = 3;        // une vidéo qui fait 3 fois leurs vues habituelles, c'est déjà une explosion pour elles
const INFO_VUES_MIN = 10000;
const MIN_VIDEOS = 5;        // il faut au moins 5 autres vidéos longues pour juger
const HABITUDE_MIN = 1000;   // chaînes quasi vides = faux records
const EN_MEME_TEMPS = 16;
const MOTS_PAR_RECHERCHE = 5;  // mots-clés regroupés dans une seule recherche YouTube
const PAYS_TENDANCES = ['FR', 'BE', 'CH', 'CA', 'SN', 'CI', 'CM', 'MA', 'DZ', 'TN'];
const CATEGORIES_TENDANCES = ['', '22', '23', '24', '25', '27'];   // tout, vlogs, humour, divertissement, actu-politique, éducation     // requêtes YouTube envoyées en même temps
const CATS_EXCLUES = ['1', '10', '17', '20'];   // films, musique, sport, jeux vidéo
const API = 'https://www.googleapis.com/youtube/v3/';
const HOME = $.NSHomeDirectory().js;
const DOSSIER = HOME + '/Downloads/Explosions YouTube';
const REGLAGES = HOME + '/Library/Application Support/Explosions YouTube';
const TMP = $.NSTemporaryDirectory().js.replace(/\/$/, '');
const EMISSION_DATEE = /\b\d{1,2}\s+\S+\s+20\d\d\b|\d{1,2}\/\d{1,2}\/20\d\d|journal de 20h/i;
const DIRECT = /(^|[^\p{L}])(en direct|direct|live)([^\p{L}]|$)/iu;
const MOTS_FR = /(^|[^\p{L}])(le|la|les|des|une|est|pour|pas|qui|que|dans|vous|sur|avec|quand|pourquoi|comment|ça|c'est|ils|elle|je)(?=[^\p{L}]|$)/giu;

const CATEGORIES_DEFAUT = `# Catégories pour le tri. Une catégorie par ligne : Nom : mot, mot, mot
# Une vidéo reçoit une catégorie si son titre ou le début de sa description contient un des mots.
# Les pluriels et féminins simples (s, e, es, x) sont reconnus tout seuls. Tu peux ajouter des mots ou des catégories.
Afrique : afrique, africain, africaine, panafricain, sahel, françafrique, maghreb, sénégal, sénégalais, mali, malien, burkina, burkinabè, faso, côte d'ivoire, ivoirien, ivoirienne, cameroun, camerounais, congo, congolais, rdc, kinshasa, guinée, guinéen, niger, nigeria, nigérian, ghana, togo, bénin, gabon, tchad, algérie, algérien, algérienne, maroc, marocain, marocaine, tunisie, tunisien, égypte, libye, kenya, éthiopie, soudan, somalie, madagascar, comores, mauritanie, rwanda, dakar, abidjan, ouagadougou, bamako, alger, rabat, casablanca, tunis, cédéao, coupe d'afrique, traoré, sonko, diomaye, tshisekedi, kabila, africa, african
Société : société, logement, loyer, travail, salaire, smic, chômage, emploi, école, éducation, élève, prof, étudiant, jeune, jeunesse, gen z, génération, boomer, retraite, santé, hôpital, médecin, pauvreté, pauvre, sans-abri, sdf, quartier, banlieue, famille, enfant, solitude, immigration, immigré, migrant, sans-papiers, expatriation, expatrié, quitter la france, vivre à, vivre au, police, policier, crs, violence, justice, prison, religion, islam, musulman, musulmane, laïcité, voile, cimetière, enterré, enterrement, réseaux sociaux, tiktok, ville, villes
Consommation : prix, cher, chère, coût, coûte, combien, argent, acheter, achat, inflation, courses, supermarché, marque, uniqlo, shein, amazon, nike, apple, iphone, voiture, essence, carburant, abonnement, netflix, gta, produit, consommateur, consommation, soldes, black friday, luxe, impôt, taxe, taxé, tva, facture, électricité, banque, crédit, l'or, bitcoin, crypto, milliardaire, riche
Actu : actu, actualité, guerre, attentat, attaque, procès, condamné, condamnée, arrestation, arrêté, incendie, mort, morte, tué, tuée, crise, scandale, affaire, enquête, révélation, gaza, israël, israélien, cisjordanie, palestine, palestinien, ukraine, russie, iran, ce que l'on sait, urgent, breaking, news, war, killed
Politique : politique, macron, gouvernement, ministre, élection, présidentielle, législatives, municipales, assemblée, sénat, sénateur, député, rn, lfi, insoumis, insoumise, bardella, le pen, mélenchon, zemmour, villiers, retailleau, lecornu, tondelier, lisnard, attal, trump, président, présidente, parti, gauche, droite, extrême droite, vote, sondage, budget, loi, réforme, maire, démocratie, dictature, régime, coup d'état, sarkozy, cnews, bolloré, praud, election, president, senate
Sujet racisé : racisé, racisée, noir, noire, noirs, arabe, arabes, maghrébin, rebeu, renoi, musulman, musulmane, islam, mosquée, voile, voilée, hijab, abaya, banlieue, diaspora, immigré, immigration, migrant, sans-papiers, bled, enterré au bled, cimetière musulman, binational, afro, nord-africain, algérien, marocain, africain, d'origine, muslim
Sujet femme : femme, femmes, fille, filles, féminicide, féministe, féminisme, sexisme, sexiste, viol, violée, violences sexuelles, harcèlement, mère, mères, maman, enceinte, ivg, avortement, misogyne, metoo, égalité, épouse, women, woman
Sujet racisme : racisme, raciste, racistes, discrimination, discriminé, discriminer, islamophobie, islamophobe, antisémitisme, antisémite, xénophobe, xénophobie, nazi, néonazi, fasciste, fascisme, extrême droite, ultradroite, haine, faciès, ségrégation, colonial, colonisation, apartheid, remigration, ratonnade, trappes, racism, racist
`;
const CHAINES_ACTU = /franceinfo|france ?24|bfm|rfi|cnews|europe 1|rtl|lci|tv5monde|le monde|mediapart|al jazeera|channel 4|jeune afrique|rtbf|rts|2m|i24|c dans l'air|c politique|lcp|france inter|euronews|ouest-france|le parisien|le figaro|libération|l'humanité|brut|konbini|hugodécrypte|blast/i;

const MOTS_DEFAUT = `# Mots-clés de la recherche (une recherche par ligne). Ajoute ou enlève des lignes.
# Le programme regroupe 5 mots-clés par recherche YouTube (100 unités) : 50 lignes = 1 000 unités.
racisme France
violences policières
CRS
police banlieue
extrême droite
Bardella
Marine Le Pen
islamophobie
musulmans en France
mosquée
voile
discrimination
attentat Trappes
CNews
Bolloré
médias mensonge
Gaza
Cisjordanie
Israël
Palestine
Algérie France
Maroc
Afrique
Sénégal
Côte d'Ivoire
Burkina Faso
Mali
Haïti
Françafrique
colonisation
enterré au bled
cimetière musulman
diaspora
immigration
migrants
sans-papiers
quitter la France
expatriation
vivre à Dubaï
Qatar
pauvreté
sans-abri
logement
impôts
salaire
jeunes génération Z
Macron
gouvernement
GTA 6
`;

const CHAINES_DEFAUT = `# Chaînes YouTube à surveiller (une par ligne, avec le @). Ajoute ou enlève des lignes.
@hugodecrypteactus
@hugodecryptegrandsformats
@TheoMalini
@Clemovitch
@FRANCE24
@euronewsfr
@franceinfo
@BFMTV
@mediapart
@lemondefr
@lhumanitefr
@blastinfo
@BrutFR
@konbini
@LeCrayonMedia
@arte
@RadioTelevisionSuisse
@TarmacRTBF
@Tataki
@histoirescrepues
@ajplusfrancais
@AlainFokaOfficiel
@InvestirAuPays
@lesfuneraillesdestabous
@jeuneafriquewebtv
@RFI_Fr
@LeCanardRéfractaire
@ActuRefractaire
@rtbf_info
@FeelingDakarTv1
@saintiche
@AplusIvoire_divertissement
@leopoldartiste
@LesEchosTV
@FrederickItoua
@2mtv
@aljazeeraenglish
@aljazeera
@ajplus
@MorePerfectUnion
@Vox
@johnnyharris
@TLDRnews
@TLDRnewsGLOBAL
@Channel4News
@NovaraMedia
@TheDailyShow
@LastWeekTonight
@ajplusespanol
@ajplusarabi
`;


let CLE = '';
let quota = 0;
let nbRequetes = 0;
let ETAPES = [];       // [{texte, fait}]
let DEBUT = Date.now();
let PROGRESSION = false;   // true seulement dans la recherche en arrière-plan

function pourcentage(fin) {
  if (fin) return 100;
  const e = ETAPES[ETAPES.length - 1];
  if (!e) return 0;
  const passe = (Date.now() - e.debut) / 1000;
  return Math.round(e.de + (e.a - e.de) * Math.min(0.95, passe / (e.duree || 5)));
}
function pageProgression(fin, erreur) {
  const secondes = Math.round((Date.now() - DEBUT) / 1000);
  const pct = pourcentage(fin);
  const etapes = ETAPES.map((e, i) => `<li class="${e.fait ? 'ok' : (i === ETAPES.length - 1 && !erreur ? 'enc' : '')}">${e.fait ? '✓' : (i === ETAPES.length - 1 && !erreur ? '…' : '·')} ${esc(e.texte)}</li>`).join('');
  const rafraichir = fin ? `<meta http-equiv="refresh" content="1;url=${encodeURI(fin)}">` : (erreur ? '' : '<meta http-equiv="refresh" content="1">');
  ecrire(DOSSIER + '/en-cours.html', `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${rafraichir}<title>${erreur ? 'Arrêt' : pct + ' %'} · Explosions YouTube</title>
<style>body{margin:0;padding:48px;font:17px/1.5 -apple-system,sans-serif;background:#0f0f0f;color:#f1f1f1;max-width:760px}h1{font-size:26px;margin:0 0 18px}
.barre{height:22px;background:#272727;border-radius:11px;overflow:hidden}.plein{height:100%;width:${pct}%;background:${erreur ? '#e62117' : '#3ea6ff'};border-radius:11px}
.pct{font-size:44px;font-weight:800;margin:14px 0 4px}ul{list-style:none;padding:0;margin-top:22px}li{padding:5px 0;color:#777}li.ok{color:#8bd48b}li.enc{color:#fff;font-weight:600}
.n{color:#aaa;font-size:14px}.err{background:#3a1212;border:1px solid #e62117;border-radius:10px;padding:16px;white-space:pre-wrap;margin-top:20px}</style></head><body>
<h1>${erreur ? 'La recherche s\'est arrêtée' : (fin ? 'Terminé, j\'ouvre les résultats…' : 'Recherche en cours')}</h1>
<div class="barre"><div class="plein"></div></div>
<div class="pct">${pct} %</div>
<p class="n">${Math.floor(secondes / 60)} min ${String(secondes % 60).padStart(2, '0')} s · ${nombre(nbRequetes)} questions posées à YouTube</p>
<ul>${etapes}</ul>
<p class="n" style="color:#8bd48b">${CLE ? esc(texteQuota()) : ''}</p>
${erreur ? '<div class="err">' + esc(erreur) + '</div>' : '<p class="n">Cette page se met à jour toute seule. Tu peux continuer à utiliser ton Mac.</p>'}
${!fin && !erreur ? `<script>(function(){const e=${JSON.stringify((({de,a,duree,debut})=>({de,a,duree,debut}))(ETAPES[ETAPES.length - 1] || {de:0,a:0,duree:5,debut:Date.now()}))};function maj(){const p=Math.round(e.de+(e.a-e.de)*Math.min(0.95,(Date.now()-e.debut)/1000/(e.duree||5)));document.querySelector('.plein').style.width=p+'%';document.querySelector('.pct').textContent=p+' %';document.title=p+' % · Explosions YouTube';}maj();setInterval(maj,250);})();</script>` : ''}
</body></html>`);
  ecrire(REGLAGES + '/en-cours', String(Date.now()));   // signe de vie de la recherche
}
// texte, pourcentage de départ, pourcentage d'arrivée, durée estimée en secondes
function etape(texte, de, a, duree) {
  ETAPES.forEach(e => { e.fait = true; });
  ETAPES.push({ texte, fait: false, de: de || 0, a: a || de || 0, duree: duree || 5, debut: Date.now() });
  if (PROGRESSION) pageProgression();
}

// ---------- fichiers ----------
function lire(p) {
  const s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null);
  return s.isNil() ? null : s.js;
}
function ecrire(p, t) {
  $(t).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
}
function creerDossier(p) {
  $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(p, true, $(), null);
}
function lignes(t) {
  return (t || '').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
}
function shq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
function notif(msg) { try { app.displayNotification(msg, { withTitle: TITRE }); } catch (e) {} }

// ---------- YouTube : plusieurs requêtes en même temps ----------
function url(ressource, params) {
  const p = Object.assign({}, params, { key: CLE });
  return API + ressource + '?' + Object.keys(p).map(k => k + '=' + encodeURIComponent(p[k]).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())).join('&');
}

// Télécharge plusieurs adresses en même temps -> textes dans le même ordre
function telecharger(adresses, enMemeTemps, delai) {
  if (!adresses.length) return [];
  const dir = TMP + '/explosions-' + Date.now() + '-' + Math.floor(Math.random() * 1e9);
  creerDossier(dir);
  ecrire(dir + '/liste.txt', adresses.map((u, i) => '-o ' + i + '.txt ' + u).join('\n') + '\n');
  try {
    app.doShellScript('cd ' + shq(dir) + ' && /usr/bin/xargs -P ' + (enMemeTemps || EN_MEME_TEMPS) + ' -n 3 /usr/bin/curl -s --max-time ' + (delai || 30) + ' < liste.txt; true');
  } catch (e) {}
  const res = adresses.map((u, i) => lire(dir + '/' + i + '.txt') || '');
  try { app.doShellScript('rm -rf ' + shq(dir)); } catch (e) {}
  return res;
}

// requetes : [{r: 'videos', p: {...}}] -> réponses YouTube dans le même ordre
function lot(requetes) {
  if (!requetes.length) return [];
  requetes.forEach(q => { quota += q.r === 'search' ? 100 : 1; });
  const textes = telecharger(requetes.map(q => url(q.r, q.p)));
  let erreur = null;
  const res = textes.map(t => {
    let d = {};
    try { d = JSON.parse(t || '{}'); } catch (e) { d = {}; }
    if (d.error) {
      const msg = (d.error.message || '') + ' ' + JSON.stringify(d.error.errors || '');
      if (/quota/i.test(msg)) erreur = 'QUOTA';
      else if (/API key|API_KEY|keyInvalid/i.test(msg)) erreur = 'CLE';
      return {};
    }
    return d;
  });
  nbRequetes += requetes.length;
  noterQuota(requetes.reduce((t, q) => t + (q.r === 'search' ? 100 : 1), 0), erreur === 'QUOTA');
  if (PROGRESSION) pageProgression();
  if (erreur) throw new Error(erreur);
  return res;
}

// ---------- compteur de quota YouTube (10 000 unités par jour et par clé) ----------
// Google remet le compteur à zéro à minuit, heure de Californie.
function decalageCalifornie() {   // heures entre l'heure UTC et la Californie (8 en hiver, 7 en été)
  try {
    const t = new Date();
    const ca = new Date(t.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
    const utc = new Date(t.toLocaleString('en-US', { timeZone: 'UTC' }));
    const h = Math.round((utc - ca) / 3600000);
    if (h >= 6 && h <= 9) return h;
  } catch (e) {}
  return 8;
}
function jourGoogle() {
  return new Date(Date.now() - decalageCalifornie() * 3600000).toISOString().slice(0, 10);
}
function heureRemiseAZero() {   // heure locale du Mac où le compteur revient à zéro
  const d = decalageCalifornie();
  const minuitUTC = new Date(jourGoogle() + 'T00:00:00Z').getTime() + 86400000 + d * 3600000;
  const h = new Date(minuitUTC);
  return h.getHours() + ' h' + (h.getMinutes() ? String(h.getMinutes()).padStart(2, '0') : '');
}
function lireQuota() {
  let q = {};
  try { q = JSON.parse(lire(REGLAGES + '/quota.json') || '{}'); } catch (e) {}
  if (q.jour !== jourGoogle() || q.cle !== CLE.slice(-6)) q = { jour: jourGoogle(), cle: CLE.slice(-6), utilise: 0 };
  return q;
}
function noterQuota(unites, epuise) {
  if (!CLE) return;
  const q = lireQuota();
  q.utilise = epuise ? 10000 : Math.min(10000, q.utilise + unites);
  ecrire(REGLAGES + '/quota.json', JSON.stringify(q));
}
function texteQuota() {
  const q = lireQuota();
  const reste = Math.max(0, 10000 - q.utilise);
  return 'Quota YouTube du jour : il te reste environ ' + nombre(reste) + ' unités sur 10 000 (≈ ' + Math.floor(reste / 1500) + ' recherche(s) complète(s), ≈ ' + Math.floor(reste / 400) + ' recherche(s) Concurrents). Remise à zéro à ' + heureRemiseAZero() + '.';
}

// ---------- traduction automatique en français ----------
const LANGUES = { ar: 'arabe', en: 'anglais', es: 'espagnol', pt: 'portugais', de: 'allemand', it: 'italien', nl: 'néerlandais', tr: 'turc', ru: 'russe', wo: 'wolof' };
function lireTraduction(r, original) {
  try {
    const d = JSON.parse(r);
    const texte = (d[0] || []).map(x => x[0] || '').join('');
    if (texte) return { texte, langue: d[2] || '', ok: true };
  } catch (e) {}
  return { texte: original, langue: '', ok: false };
}
function adresseTraduction(t) {
  return 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fr&dt=t&q='
    + encodeURIComponent(String(t).slice(0, 500)).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}
function traduire(textes) {   // -> [{texte, langue, ok}] ; ne bloque jamais longtemps
  const res = [];
  for (let i = 0; i < textes.length; i += 120) {   // par paquets, pour que la barre avance
    const paquet = textes.slice(i, i + 120);
    telecharger(paquet.map(adresseTraduction), 6, 10).forEach((r, k) => res.push(lireTraduction(r, paquet[k])));
    if (PROGRESSION) pageProgression();
  }
  const rates = res.map((r, i) => (r.ok ? -1 : i)).filter(i => i >= 0);
  if (rates.length && rates.length <= 60) {   // un seul deuxième essai, et seulement s'il en manque peu
    app.doShellScript('sleep 2');
    const again = telecharger(rates.map(i => adresseTraduction(textes[i])), 3, 10);
    rates.forEach((i, k) => { const r = lireTraduction(again[k], textes[i]); if (r.ok) res[i] = r; });
  }
  return res;
}
const ECRITURE_ETRANGERE = /[؀-ۿݐ-ݿЀ-ӿ֐-׿一-鿿]/;
function traduireExplosions(explosions) {
  // 1) les titres : Google Traduction dit la langue de chaque vidéo
  const titres = traduire(explosions.map(f => f.titre));
  const aTraduire = [];
  explosions.forEach((f, i) => {
    const t = titres[i];
    const langue = t.ok ? t.langue : (ECRITURE_ETRANGERE.test(f.titre) ? 'inconnue' : (f.francais ? 'fr' : ''));
    f.francais = langue === 'fr';
    if (t.ok && langue !== 'fr' && t.texte !== f.titre) { f.titre_fr = t.texte; f.langue = LANGUES[langue] || langue; }
    if (!t.ok && ECRITURE_ETRANGERE.test(f.titre)) f.traduction_ratee = true;
    // 2) les commentaires : seulement pour les vidéos pas en français, ou s'ils sont écrits en arabe…
    f.top_commentaires.forEach(c => { if (!f.francais || ECRITURE_ETRANGERE.test(c.texte)) aTraduire.push(c); });
  });
  const coms = traduire(aTraduire.map(c => c.texte));
  aTraduire.forEach((c, i) => { const tc = coms[i]; if (tc.ok && tc.langue && tc.langue !== 'fr') { c.original = c.texte; c.texte = tc.texte; } });
}

function secondes(iso) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
  if (!m) return 0;
  return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
}

function details(ids) {
  const uniques = [...new Set(ids)];
  const req = [];
  for (let i = 0; i < uniques.length; i += 50) req.push({ r: 'videos', p: { part: 'snippet,statistics,contentDetails', id: uniques.slice(i, i + 50).join(',') } });
  return lot(req).reduce((t, d) => t.concat(d.items || []), []);
}

function fiche(v) {
  const s = v.statistics || {};
  return {
    id: v.id,
    chaine: v.snippet.channelTitle,
    chaine_id: v.snippet.channelId,
    titre: v.snippet.title,
    publie: v.snippet.publishedAt,
    vues: +(s.viewCount || 0),
    commentaires: +(s.commentCount || 0),
    duree_s: secondes((v.contentDetails || {}).duration),
    resume: (v.snippet.description || '').slice(0, 200),
    lien: 'https://www.youtube.com/watch?v=' + v.id,
  };
}

function enFrancais(v) {
  const langue = (v.snippet.defaultAudioLanguage || v.snippet.defaultLanguage || '').toLowerCase();
  if (langue) return langue.startsWith('fr');
  const texte = v.snippet.title + ' ' + (v.snippet.description || '').slice(0, 300);
  return (texte.match(MOTS_FR) || []).length >= 2;
}

const INFO_VIDEOS = new Set();   // vidéos qui viennent d'une chaîne d'info
function videosDeMaListe(handles, depuis, depuisInfo) {
  const c = cache();
  const hs = handles.map(h => (h.startsWith('@') ? h : '@' + h));
  const manquants = hs.filter(h => !c.uploads[h]);
  lot(manquants.map(h => ({ r: 'channels', p: { part: 'contentDetails', forHandle: h } }))).forEach((d, i) => {
    if (d.items && d.items.length) c.uploads[manquants[i]] = d.items[0].contentDetails.relatedPlaylists.uploads;
  });
  sauverCache();
  const chaines = hs.filter(h => c.uploads[h]).map(h => ({ pl: c.uploads[h], page: null, items: [] }));
  let enCours = chaines;
  for (let n = 0; n < 6 && enCours.length; n++) {
    const rep = lot(enCours.map(ch => ({ r: 'playlistItems', p: Object.assign({ part: 'contentDetails', playlistId: ch.pl, maxResults: 50 }, ch.page ? { pageToken: ch.page } : {}) })));
    const suite = [];
    rep.forEach((d, i) => {
      const ch = enCours[i];
      (d.items || []).forEach(it => ch.items.push({ id: it.contentDetails.videoId, date: it.contentDetails.videoPublishedAt || '' }));
      const dates = ch.items.map(x => x.date).filter(Boolean).sort();
      const jours = dates.length > 1 ? Math.max(0.5, (new Date(dates[dates.length - 1]) - new Date(dates[0])) / 86400000) : 30;
      ch.info = dates.length >= 10 && dates.length / jours >= INFO_PAR_JOUR;
      const limite = ch.info ? depuisInfo : depuis;
      if (d.nextPageToken && dates.length && dates[0] >= limite) { ch.page = d.nextPageToken; suite.push(ch); }
    });
    enCours = suite;
  }
  const ids = [];
  chaines.forEach(ch => ch.items.forEach(x => {
    if (x.date >= (ch.info ? depuisInfo : depuis)) { ids.push(x.id); if (ch.info) INFO_VIDEOS.add(x.id); }
  }));
  return ids;
}

const RYTHME = {};
// Cache sur le Mac : playlists des chaînes (pour toujours) et vues habituelles (3 jours)
let CACHE = null;
function cache() {
  if (!CACHE) { try { CACHE = JSON.parse(lire(REGLAGES + '/cache.json') || '{}'); } catch (e) { CACHE = {}; } CACHE.uploads = CACHE.uploads || {}; CACHE.base2 = CACHE.base2 || {}; delete CACHE.base; }
  return CACHE;
}
function sauverCache() { if (CACHE) ecrire(REGLAGES + '/cache.json', JSON.stringify(CACHE)); }
const CACHE_JOURS = 3;
const NOM_MEDIA = /(^|[^\p{L}])(tv|télé|tele|television|télévision|radio|info|infos|news|journal|média|media|presse|actu|actualités|24)([^\p{L}]|$)/iu;
const AUTRES_MEDIAS = /\bina\b|\bm6\b|\btf1\b|\barte\b|\brmc\b|canal\+|france ?[2-5]\b|france tv|france télévisions|la france insoumise|rassemblement national|assemblée nationale|sénat|élysée|gouvernement|france rugby|l'équipe|ouest-france|le parisien|libération|mediapart|le monde|huffpost|brut|konbini|loopsider|hugodécrypte/i;
// Média = nom de média connu, mot de média dans le nom, ou au moins 2 vidéos par jour.
function estMedia(f) {
  return CHAINES_ACTU.test(f.chaine) || AUTRES_MEDIAS.test(f.chaine) || NOM_MEDIA.test(f.chaine) || (RYTHME[f.chaine_id] || 0) >= 2;
}
function statsChaines(ids) {
  const c = cache();
  c.stats = c.stats || {};
  const frais = Date.now() - CACHE_JOURS * 86400000;
  const res = {};
  const manquants = ids.filter(id => { const st = c.stats[id]; if (st && st.t > frais) { res[id] = st; return false; } return true; });
  const req = [];
  for (let i = 0; i < manquants.length; i += 50) req.push({ r: 'channels', p: { part: 'statistics', id: manquants.slice(i, i + 50).join(',') } });
  lot(req).forEach(d => (d.items || []).forEach(ch => {
    const s = ch.statistics || {};
    const nb = +(s.videoCount || 0);
    res[ch.id] = c.stats[ch.id] = { t: Date.now(), moyenne: nb ? +(s.viewCount || 0) / nb : 0 };
  }));
  Object.keys(c.stats).forEach(id => { if (c.stats[id].t <= frais) delete c.stats[id]; });
  sauverCache();
  return res;
}
function vuesHabituelles(chaineIds) {
  const c = cache();
  const res = {};
  const frais = Date.now() - CACHE_JOURS * 86400000;
  const aFaire = chaineIds.filter(cid => {
    const b = c.base2[cid];
    if (b && b.t > frais) { res[cid] = b.habit; RYTHME[cid] = b.rythme; return false; }
    return true;
  });
  const req = [];
  const manquants = aFaire.filter(cid => !c.uploads[cid]);
  for (let i = 0; i < manquants.length; i += 50) req.push({ r: 'channels', p: { part: 'contentDetails', id: manquants.slice(i, i + 50).join(',') } });
  lot(req).forEach(d => (d.items || []).forEach(ch => { c.uploads[ch.id] = ch.contentDetails.relatedPlaylists.uploads; }));
  const cles = aFaire.filter(cid => c.uploads[cid]);
  const listes = lot(cles.map(cid => ({ r: 'playlistItems', p: { part: 'contentDetails', playlistId: c.uploads[cid], maxResults: 50 } })));
  const parChaine = {};
  cles.forEach((cid, i) => {
    const items = listes[i].items || [];
    parChaine[cid] = items.map(it => it.contentDetails.videoId);
    const dates = items.map(it => it.contentDetails.videoPublishedAt).filter(Boolean).sort();
    const jours = dates.length > 1 ? Math.max(1, (new Date(dates[dates.length - 1]) - new Date(dates[0])) / 86400000) : 999;
    RYTHME[cid] = dates.length / jours;   // vidéos publiées par jour
  });
  const infos = {};
  details([].concat(...Object.values(parChaine))).forEach(v => { infos[v.id] = v; });
  cles.forEach(cid => {
    res[cid] = parChaine[cid].map(id => infos[id]).filter(v => v && secondes((v.contentDetails || {}).duration) > 60)
      .map(v => [v.id, +((v.statistics || {}).viewCount || 0), secondes(v.contentDetails.duration)]);
    c.base2[cid] = { t: Date.now(), habit: res[cid], rythme: RYTHME[cid] };
  });
  // le cache ne garde que les chaînes vues ces 3 derniers jours
  Object.keys(c.base2).forEach(cid => { if (c.base2[cid].t <= frais) delete c.base2[cid]; });
  sauverCache();
  return res;
}

function mediane(t) {
  const s = t.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function ajouterCommentaires(explosions) {
  const rep = lot(explosions.map(f => ({ r: 'commentThreads', p: { part: 'snippet', videoId: f.id, order: 'relevance', maxResults: 50, textFormat: 'plainText' } })));
  explosions.forEach((f, i) => {
    f.top_commentaires = (rep[i].items || []).map(t => {
      const c = t.snippet.topLevelComment.snippet;
      return { texte: (c.textDisplay || '').slice(0, 400), likes: c.likeCount || 0 };
    }).sort((a, b) => b.likes - a.likes).slice(0, 3);
  });
}

// ---------- catégories ----------
function echapperRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function lireCategories() {
  return lignes(lire(DOSSIER + '/categories.txt') || CATEGORIES_DEFAUT).map(l => {
    const i = l.indexOf(':');
    if (i < 0) return null;
    const nom = l.slice(0, i).trim();
    const mots = l.slice(i + 1).split(',').map(m => m.trim().toLowerCase().replace(/’/g, "'")).filter(Boolean);
    if (!nom || !mots.length) return null;
    const re = new RegExp('(^|[^\\p{L}])(' + mots.map(echapperRegex).join('|') + ')(s|e|es|x)?(?=[^\\p{L}]|$)', 'iu');
    return { nom, re };
  }).filter(Boolean);
}
function categoriser(f, cats) {
  const texte = ((f.titre_fr || '') + ' ' + f.titre + ' ' + (f.resume || '')).toLowerCase().replace(/’/g, "'");
  const res = cats.filter(c => c.re.test(texte)).map(c => c.nom);
  return res;
}

// ---------- rapport ----------
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function dateFr(iso) {
  const [a, m, j] = iso.slice(0, 10).split('-');
  return (+j) + ' ' + MOIS[+m - 1] + ' ' + a;
}
function nombre(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function exportClaude(explosions, jour) {
  const court = n => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : String(n));
  let t = '# Explosions YouTube du ' + dateFr(jour) + ' · ' + explosions.length + ' vidéos\n\n';
  t += 'Consigne pour Claude : à partir de ces vidéos qui ont explosé (vues comparées aux vues habituelles de leur chaîne) et de leurs commentaires, trouve-moi des sujets pour AJ+ français (RNVP et TikTok). Classe-les du plus fort potentiel au plus faible.\n';
  [['Explosions', explosions.filter(f => !f.filinfo)], ["Chaînes d'info (7 jours, x3 et plus)", explosions.filter(f => f.filinfo)]].forEach(([titre, l]) => {
    t += '\n# ' + titre + ' · ' + l.length + ' vidéos\n\n';
    l.forEach((f, n) => {
      t += '## ' + (n + 1) + '. x' + f.x + ' · ' + (f.titre_fr || f.titre) + '\n';
      t += f.chaine + ' (' + (f.filinfo ? "chaîne d'info" : f.media ? 'média' : 'chaîne YouTube') + ') · ' + (f.source === 'liste' ? 'Concurrents' : 'Random') + ' · ' + court(f.vues) + ' vues (habituellement ' + court(f.vues_habituelles) + ') · ' + dateFr(f.publie) + (f.categories.length ? ' · ' + f.categories.join(', ') : '') + '\n';
      if (f.titre_fr) t += 'Titre original (' + f.langue + ') : ' + f.titre + '\n';
      t += 'https://youtu.be/' + f.id + '\n';
      if (f.top_commentaires.length) t += 'Commentaires : ' + f.top_commentaires.map(c => '« ' + c.texte.replace(/\s+/g, ' ').slice(0, 160) + ' » (' + c.likes + ' ♥)').join(' | ') + '\n';
      t += '\n';
    });
  });
  return t;
}
function rapport(explosions, jour, mode, nomsCats) {
  const quotaTxt = CLE ? texteQuota() : '';
  const donnees = explosions.map(f => ({
    id: f.id, t: f.titre_fr || f.titre, o: f.titre_fr ? f.titre : '', lg: f.langue || '', tr: !!f.traduction_ratee,
    ch: f.chaine, d: f.publie, v: f.vues, h: f.vues_habituelles, c: f.commentaires, x: f.x, s: f.source, q: f.trouvee_par,
    fr: !!f.francais, m: !!f.media, i: !!f.filinfo, cat: f.categories, dur: f.duree_s,
    com: f.top_commentaires.map(c => ({ t: c.texte, l: c.likes, o: c.original || '' })),
  }));
  const json = JSON.stringify(donnees).replace(/</g, '\\u003c');
  const toutPourClaude = JSON.stringify(exportClaude(explosions, jour)).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Explosions YouTube · ${dateFr(jour)}</title>
<style>
:root{--fond:#0b0b0d;--carte:#141417;--bord:#24242a;--texte:#ececf1;--doux:#9a9aa6;--rouge:#ff3b30;--bleu:#4c8dff;--vert:#34c759}
*{box-sizing:border-box}
body{margin:0;background:var(--fond);color:var(--texte);font:14px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif}
header{position:sticky;top:0;z-index:5;background:rgba(11,11,13,.92);backdrop-filter:blur(14px);border-bottom:1px solid var(--bord)}
.haut{display:flex;align-items:center;gap:14px;padding:16px 28px 0}
.logo{width:30px;height:30px;border-radius:7px;background:var(--rouge);color:#fff;font-weight:800;display:grid;place-items:center;font-size:17px}
.haut h1{font-size:18px;margin:0;font-weight:700;letter-spacing:-.2px}
.histo{color:var(--doux);text-decoration:none;border:1px solid var(--bord);border-radius:8px;padding:5px 11px;font-size:13px;margin-left:8px}.histo:hover{color:var(--texte);border-color:#3a3a44}
.haut .info{margin-left:auto;color:var(--doux);font-size:12px;text-align:right}
.haut .info b{color:var(--vert);font-weight:600}
.onglets{display:flex;gap:26px;padding:0 28px;margin-top:12px}
.onglet{background:none;border:0;color:var(--doux);font:600 14px/1 inherit;padding:12px 0;border-bottom:2px solid transparent;cursor:pointer}
.onglet.on{color:var(--texte);border-color:var(--rouge)}
.onglet span{color:var(--doux);font-weight:500;margin-left:6px}
.filtres{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;padding:14px 28px 16px}
.filtre label{display:block;font-size:10.5px;letter-spacing:.6px;text-transform:uppercase;color:var(--doux);margin:0 0 5px 2px}
select{appearance:none;-webkit-appearance:none;background:var(--carte) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%239a9aa6' stroke-width='1.6' fill='none'/%3E%3C/svg%3E") no-repeat right 12px center;
  color:var(--texte);border:1px solid var(--bord);border-radius:8px;padding:8px 32px 8px 12px;font:14px inherit;min-width:150px;cursor:pointer}
select:hover{border-color:#3a3a44}select:focus{outline:none;border-color:var(--bleu)}
.compte{margin-left:auto;color:var(--doux);font-size:13px;padding-bottom:9px}
.compte b{color:var(--texte);font-size:15px}
.export{background:var(--rouge);color:#fff;border:0;border-radius:8px;padding:9px 14px;font:600 13.5px inherit;cursor:pointer}.export:hover{filter:brightness(1.1)}
main{padding:22px 28px 60px;display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:22px}
.carte{background:var(--carte);border:1px solid var(--bord);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;transition:border-color .15s}
.carte:hover{border-color:#3a3a44}
.mini{position:relative;display:block;aspect-ratio:16/9;background:#1c1c20}
.mini img{width:100%;height:100%;object-fit:cover;display:block}
.x{position:absolute;left:10px;top:10px;background:var(--rouge);color:#fff;font-weight:800;font-size:16px;padding:3px 9px;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.4)}
.duree{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.8);color:#fff;font-size:12px;font-weight:600;padding:1px 6px;border-radius:4px}
.corps{padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.titre{color:var(--texte);font-weight:650;font-size:15.5px;line-height:1.35;text-decoration:none;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.titre:hover{color:#fff;text-decoration:underline}
.orig{color:var(--doux);font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.orig.rate{color:#ffb340}
.chaine{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--doux)}
.chaine b{color:var(--texte);font-weight:600}
.etiq{font-size:11px;font-weight:600;padding:2px 7px;border-radius:4px;background:#22222a;color:#c9c9d3}
.etiq.media{background:#1d2a44;color:#8fb4ff}.etiq.yt{background:#3a1a1a;color:#ff8a80}.etiq.info{background:#2c2410;color:#ffcf66}
.chiffres{display:flex;gap:16px;font-size:13px;color:var(--doux)}
.chiffres b{color:var(--texte)}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tag{font-size:11.5px;color:#c9c9d3;border:1px solid var(--bord);border-radius:4px;padding:1px 7px}
.src{font-size:12px;color:#6f6f7a}
details{border-top:1px solid var(--bord);margin-top:auto;padding-top:10px}
summary{cursor:pointer;color:var(--doux);font-size:12.5px;list-style:none}
summary::-webkit-details-marker{display:none}
summary:before{content:"▸ ";}details[open] summary:before{content:"▾ "}
.com{background:#1b1b20;border-radius:8px;padding:8px 10px;margin-top:8px;font-size:13px;color:#d6d6de}
.com b{color:var(--bleu);margin-right:6px;font-weight:600}
.vide{grid-column:1/-1;color:var(--doux);text-align:center;padding:70px 0;font-size:15px}
.aide{grid-column:1/-1;color:var(--doux);font-size:13px;background:#16161a;border:1px solid var(--bord);border-radius:10px;padding:12px 16px}
</style></head><body>
<header>
  <div class="haut"><div class="logo">Y</div><h1>Explosions YouTube</h1><a class="histo" href="historique.html">Historique</a>
    <div class="info">${dateFr(jour)} · ${esc(mode)}<br>${quotaTxt ? '<b>' + esc(quotaTxt) + '</b>' : ''}</div></div>
  <div class="onglets">
    <button class="onglet on" data-o="0">Explosions<span id="n0"></span></button>
    <button class="onglet" data-o="1">Chaînes d'info · ${INFO_JOURS} jours<span id="n1"></span></button>
  </div>
  <div class="filtres">
    <div class="filtre"><label>Trier par</label><select id="tri"><option value="x">Les plus fortes explosions</option><option value="d">Les plus récentes</option><option value="v">Le plus de vues</option></select></div>
    <div class="filtre"><label>Explosion</label><select id="mx"></select></div>
    <div class="filtre"><label>Sujet</label><select id="cat"><option value="">Tous les sujets</option>${nomsCats.map(c => `<option>${esc(c)}</option>`).join('')}<option value="__autres">Autres</option></select></div>
    <div class="filtre" id="f-type"><label>Type de chaîne</label><select id="ty"><option value="">Toutes</option><option value="0">Chaînes YouTube</option><option value="1">Médias</option></select></div>
    <div class="filtre"><label>Liste</label><select id="src"><option value="">Concurrents + Random</option><option value="liste">Concurrents</option><option value="recherche">Random</option></select></div>
    <div class="filtre"><label>Langue d'origine</label><select id="lg"><option value="">Toutes</option><option value="1">Français</option><option value="0">Traduites</option></select></div>
    <div class="compte"><b id="nb">0</b> vidéos</div>
    <button id="export" class="export">Exporter pour Claude</button>
  </div>
</header>
<main id="liste"></main>
<script>
const D=${json};
const TOUT=${toutPourClaude};
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const $=s=>document.querySelector(s);
let onglet=0;
function court(n){return n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.',',')+' M':n>=1e3?Math.round(n/1e3)+' k':String(n)}
function date(iso){const[a,m,j]=iso.slice(0,10).split('-');return (+j)+' '+MOIS[+m-1]}
function duree(s){const m=Math.floor(s/60),h=Math.floor(m/60);return h?h+':'+String(m%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):m+':'+String(s%60).padStart(2,'0')}
function e(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function carte(f){
  return '<article class="carte"><a class="mini" href="https://www.youtube.com/watch?v='+f.id+'" target="_blank"><img loading="lazy" src="https://i.ytimg.com/vi/'+f.id+'/mqdefault.jpg" alt=""><span class="x">x'+String(f.x).replace('.',',')+'</span><span class="duree">'+duree(f.dur)+'</span></a>'
   +'<div class="corps"><a class="titre" href="https://www.youtube.com/watch?v='+f.id+'" target="_blank">'+e(f.t)+'</a>'
   +(f.tr?'<div class="orig rate">Traduction pas disponible pour le moment</div>':'')
   +(f.o?'<div class="orig">Traduit '+(/^[aeiouéh]/i.test(f.lg)?"de l'":'du ')+e(f.lg)+' · '+e(f.o)+'</div>':'')
   +'<div class="chaine"><b>'+e(f.ch)+'</b><span class="etiq '+(f.i?'info':f.m?'media':'yt')+'">'+(f.i?"Chaîne d'info":f.m?'Média':'Chaîne YouTube')+'</span></div>'
   +'<div class="chiffres"><span><b>'+court(f.v)+'</b> vues</span><span>d\\'habitude <b>'+court(f.h)+'</b></span><span>'+date(f.d)+'</span></div>'
   +(f.cat.length?'<div class="tags">'+f.cat.map(c=>'<span class="tag">'+e(c)+'</span>').join('')+'</div>':'')
   +'<div class="src">'+(f.s==='liste'?'Concurrents':'Random · '+e(f.q))+'</div>'
   +(f.com.length?'<details><summary>'+f.com.length+' meilleurs commentaires · '+court(f.c)+' au total</summary>'+f.com.map(c=>'<div class="com"'+(c.o?' title="'+e(c.o)+'"':'')+'><b>'+court(c.l)+' ♥</b>'+e(c.t)+'</div>').join('')+'</details>':'')
   +'</div></article>';
}
function seuils(){return onglet?[3,5,10,20]:[10,20,50,100]}
function remplirSeuils(){const v=seuils();$('#mx').innerHTML=v.map(m=>'<option value="'+m+'">x'+m+' et plus</option>').join('')}
function afficher(){
  const mx=+$('#mx').value, cat=$('#cat').value, ty=$('#ty').value, src=$('#src').value, lg=$('#lg').value, tri=$('#tri').value;
  let l=D.filter(f=>(onglet?f.i:!f.i)&&f.x>=mx&&(!cat||(cat==='__autres'?!f.cat.length:f.cat.includes(cat)))&&(!ty||String(+f.m)===ty)&&(!src||f.s===src)&&(!lg||String(+f.fr)===lg));
  l.sort((a,b)=>tri==='d'?b.d.localeCompare(a.d):tri==='v'?b.v-a.v:b.x-a.x);
  $('#nb').textContent=l.length;VUE=l;
  $('#liste').innerHTML=(onglet?'<div class="aide">Ces chaînes publient plusieurs vidéos par jour : on regarde leur dernière semaine et on garde les vidéos qui ont fait au moins 3 fois leurs vues habituelles.</div>':'')
    +(l.length?l.map(carte).join(''):'<div class="vide">Aucune vidéo avec ces filtres.</div>');
}
let VUE=[];
function compter(){$('#n0').textContent=D.filter(f=>!f.i).length;$('#n1').textContent=D.filter(f=>f.i).length}
document.querySelectorAll('.onglet').forEach(b=>b.onclick=()=>{document.querySelectorAll('.onglet').forEach(x=>x.classList.remove('on'));b.classList.add('on');onglet=+b.dataset.o;$('#f-type').style.display=onglet?'none':'';if(onglet)$('#ty').value='';remplirSeuils();afficher()});
['#tri','#mx','#cat','#ty','#src','#lg'].forEach(s=>$(s).onchange=afficher);
$('#export').onclick=()=>{const b=new Blob([TOUT],{type:'text/markdown'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='explosions-pour-claude.md';document.body.appendChild(a);a.click();a.remove();$('#export').textContent='Fichier téléchargé ✓';setTimeout(()=>$('#export').textContent='Exporter pour Claude',2500)};
remplirSeuils();compter();afficher();
</script></body></html>`;
}

// ---------- historique des recherches ----------
function lireHistorique() { try { return JSON.parse(lire(REGLAGES + '/historique.json') || '[]'); } catch (e) { return []; } }
function ajouterHistorique(entree) {
  const h = lireHistorique().filter(x => x.fichier !== entree.fichier);
  h.unshift(entree);
  ecrire(REGLAGES + '/historique.json', JSON.stringify(h));
  pageHistorique(h);
}
function pageHistorique(h) {
  h = h || lireHistorique();
  const lignes = h.map(x => `<a class="ligne" href="${encodeURI(x.fichier)}"><div class="quand"><b>${dateFr(x.date)}</b><span>${esc(x.heure || '')}</span></div>
    <div class="quoi"><div class="mode">${esc(x.mode)} · <b>${x.nb}</b> explosions${x.nbInfo ? ' · <b>' + x.nbInfo + '</b> chaînes d\'info' : ''}</div>
    <div class="top">${(x.top || []).map(t => esc(t)).join(' · ')}</div></div><div class="fl">›</div></a>`).join('');
  ecrire(DOSSIER + '/historique.html', `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Historique · Explosions YouTube</title>
<style>body{margin:0;background:#0b0b0d;color:#ececf1;font:14px/1.45 -apple-system,sans-serif}.wrap{max-width:900px;margin:0 auto;padding:36px 28px}
.haut{display:flex;align-items:center;gap:12px;margin-bottom:24px}.logo{width:30px;height:30px;border-radius:7px;background:#ff3b30;color:#fff;font-weight:800;display:grid;place-items:center}
h1{font-size:20px;margin:0}.ligne{display:flex;gap:18px;align-items:center;background:#141417;border:1px solid #24242a;border-radius:12px;padding:14px 18px;margin-bottom:10px;color:inherit;text-decoration:none}
.ligne:hover{border-color:#3a3a44}.quand{width:110px;flex:none}.quand b{display:block}.quand span{color:#9a9aa6;font-size:13px}.mode{color:#9a9aa6}.mode b{color:#ececf1}
.top{color:#c9c9d3;font-size:13px;margin-top:4px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}.quoi{flex:1;min-width:0}.fl{color:#9a9aa6;font-size:22px}
.vide{color:#9a9aa6;padding:40px 0}</style></head><body><div class="wrap"><div class="haut"><div class="logo">Y</div><h1>Mes recherches</h1></div>
${lignes || '<p class="vide">Aucune recherche pour le moment.</p>'}</div></body></html>`);
}

// ---------- la recherche (en arrière-plan) ----------
function chasse(complet) {
  const depuis = new Date(Date.now() - JOURS * 86400000).toISOString().slice(0, 19) + 'Z';
  const depuisInfo = new Date(Date.now() - INFO_JOURS * 86400000).toISOString().slice(0, 19) + 'Z';
  const trouveePar = {};
  const handles = lignes(lire(DOSSIER + '/chaines.txt'));
  etape('Je regarde les vidéos du mois de tes ' + handles.length + ' chaînes', 3, complet ? 25 : 40, 10);
  const deMaListe = new Set(videosDeMaListe(handles, depuis, depuisInfo));
  deMaListe.forEach(id => { trouveePar[id] = 'liste'; });
  let ids = [...deMaListe];

  if (complet) {
    const mots = lignes(lire(DOSSIER + '/mots_cles.txt'));
    // Une recherche coûte 100 unités : on met 5 mots-clés par recherche (« mot1|mot2|… » = l'un OU l'autre).
    const groupes = [];
    for (let i = 0; i < mots.length; i += MOTS_PAR_RECHERCHE) groupes.push(mots.slice(i, i + MOTS_PAR_RECHERCHE));
    etape('Random : je cherche sur tout YouTube avec tes ' + mots.length + ' mots-clés et les tendances de ' + PAYS_TENDANCES.length + ' pays', 25, 45, 10);
    const rep = lot(groupes.map(g => ({ r: 'search', p: { part: 'id', q: g.join('|'), type: 'video', regionCode: 'FR', relevanceLanguage: 'fr', publishedAfter: depuis, order: 'viewCount', maxResults: 50 } })));
    rep.forEach((d, i) => (d.items || []).forEach(it => { ids.push(it.id.videoId); if (!trouveePar[it.id.videoId]) trouveePar[it.id.videoId] = groupes[i].join(', '); }));
    // Tendances : 1 unité pour 50 vidéos, presque gratuit
    let tendances = [];
    PAYS_TENDANCES.forEach(pays => CATEGORIES_TENDANCES.forEach(cat => tendances.push({ pays, cat, page: null })));
    for (let n = 0; n < 4 && tendances.length; n++) {
      const reps = lot(tendances.map(t => ({ r: 'videos', p: Object.assign({ part: 'id', chart: 'mostPopular', regionCode: t.pays, maxResults: 50 }, t.cat ? { videoCategoryId: t.cat } : {}, t.page ? { pageToken: t.page } : {}) })));
      const suite = [];
      reps.forEach((d, i) => {
        (d.items || []).forEach(it => { ids.push(it.id); if (!trouveePar[it.id]) trouveePar[it.id] = 'tendances ' + tendances[i].pays; });
        if (d.nextPageToken) suite.push(Object.assign({}, tendances[i], { page: d.nextPageToken }));
      });
      tendances = suite;
    }
  }

  etape('Je garde les vidéos à plus de ' + nombre(VUES_MIN) + ' vues (' + nombre(new Set(ids).size) + ' vidéos à vérifier)', complet ? 45 : 40, 60, 8);
  const candidates = [];
  details(ids).forEach(v => {
    const f = fiche(v);
    const direct = v.snippet.liveBroadcastContent === 'live' || DIRECT.test(v.snippet.title) || /🔴|مباشر/.test(v.snippet.title);
    const debutDesc = (v.snippet.description || '').split('\n')[0].slice(0, 120);
    if (direct || CATS_EXCLUES.includes(v.snippet.categoryId) || EMISSION_DATEE.test(v.snippet.title) || EMISSION_DATEE.test(debutDesc)) return;
    f.filinfo = INFO_VIDEOS.has(f.id);
    if (f.filinfo) { if (f.duree_s <= 60 || f.vues < INFO_VUES_MIN || f.publie < depuisInfo) return; }
    else if (f.duree_s <= 180 || f.vues < VUES_MIN || f.publie < depuis) return;
    if (!deMaListe.has(f.id) && !enFrancais(v)) return;
    f.source = deMaListe.has(f.id) ? 'liste' : 'recherche';
    f.trouvee_par = trouveePar[f.id] || '';
    f.francais = enFrancais(v);
    candidates.push(f);
  });

  etape('Je compare ' + candidates.length + ' vidéos avec les vues habituelles de leur chaîne', 60, 88, 12);
  // Pré-tri presque gratuit (1 unité pour 50 chaînes) : moyenne de toute la vie de la chaîne.
  // Une vidéo qui ne fait même pas 1,5 fois cette moyenne n'a quasiment aucune chance d'être une explosion x10.
  const stats = statsChaines([...new Set(candidates.filter(f => !f.filinfo).map(f => f.chaine_id))]);
  const avant = candidates.length;
  for (let i = candidates.length - 1; i >= 0; i--) {
    const f = candidates[i], st = stats[f.chaine_id];
    if (!f.filinfo && st && st.moyenne > 0 && f.vues < 1.5 * st.moyenne) candidates.splice(i, 1);
  }
  ETAPES[ETAPES.length - 1].texte = 'Je compare ' + candidates.length + ' vidéos avec les vues habituelles de leur chaîne (' + (avant - candidates.length) + ' écartées d\'office)';
  const habit = vuesHabituelles([...new Set(candidates.map(f => f.chaine_id))]);
  const explosions = [];
  candidates.forEach(f => {
    const autres = (habit[f.chaine_id] || []).filter(([id, , d]) => id !== f.id && d > (f.filinfo ? 60 : 180)).slice(0, f.filinfo ? 50 : 30).map(([, v]) => v);
    if (autres.length < MIN_VIDEOS) return;
    const med = mediane(autres) || 1;
    if (med < HABITUDE_MIN) return;
    f.vues_habituelles = Math.round(med);
    f.x = Math.round(f.vues / med * 10) / 10;
    if (f.x >= (f.filinfo ? INFO_SEUIL : SEUIL)) explosions.push(f);
  });
  explosions.forEach(f => { f.media = f.filinfo || estMedia(f); });
  explosions.sort((a, b) => b.x - a.x);
  etape('Je récupère les meilleurs commentaires de ' + explosions.length + ' explosions', 88, 94, 3);
  ajouterCommentaires(explosions);
  etape('Je traduis en français tout ce qui est en arabe, en anglais…', 94, 99, 6);
  traduireExplosions(explosions);
  const cats = lireCategories();
  explosions.forEach(f => { f.categories = categoriser(f, cats); });
  return { explosions, nomsCats: cats.map(c => c.nom) };
}

function travail(complet) {
  CLE = (lire(REGLAGES + '/cle.txt') || '').trim();
  PROGRESSION = true;
  DEBUT = Date.now();
  try {
    etape('Je démarre', 0, 3, 2);
    const { explosions, nomsCats } = chasse(complet);
    const jour = new Date().toISOString().slice(0, 10);
    const maintenant = new Date();
    const heure = String(maintenant.getHours()).padStart(2, '0') + 'h' + String(maintenant.getMinutes()).padStart(2, '0');
    const nom = 'explosions-' + jour + '-' + heure + (complet ? '' : '-concurrents');
    ecrire(DOSSIER + '/' + nom + '.json', JSON.stringify(explosions, null, 1));
    ecrire(DOSSIER + '/' + nom + '.html', rapport(explosions, jour, complet ? 'Concurrents + Random' : 'Concurrents', nomsCats));
    ajouterHistorique({ fichier: nom + '.html', date: maintenant.toISOString(), heure, mode: complet ? 'Concurrents + Random' : 'Concurrents',
      nb: explosions.filter(f => !f.filinfo).length, nbInfo: explosions.filter(f => f.filinfo).length,
      top: explosions.filter(f => !f.filinfo).slice(0, 3).map(f => f.titre_fr || f.titre) });
    ETAPES.forEach(e => { e.fait = true; });
    pageProgression(nom + '.html');
    notif('Terminé : ' + explosions.length + ' explosions trouvées.');
  } catch (e) {
    let msg = 'Problème pendant la recherche : ' + (e && e.message) + (e && e.line ? ' (ligne ' + e.line + ')' : '');
    if (e.message === 'QUOTA') msg = 'Ta clé YouTube a tout utilisé pour aujourd\'hui. Elle revient à zéro à ' + heureRemiseAZero() + '.\n\nTu peux aussi relancer le programme et choisir « Changer de clé YouTube ».';
    if (e.message === 'CLE') { msg = 'La clé YouTube ne marche plus. Relance le programme et choisis « Changer de clé YouTube ».'; ecrire(REGLAGES + '/cle.txt', ''); }
    ecrire(DOSSIER + '/journal.txt', new Date().toISOString() + ' version ' + VERSION + '\n' + msg + '\n' + ((e && e.stack) || ''));
    try { pageProgression(null, msg); } catch (e2) {}
    notif('La recherche s\'est arrêtée, regarde la page.');
  } finally {
    try { app.doShellScript('rm -f ' + shq(REGLAGES + '/en-cours')); } catch (e) {}
  }
}

// ---------- les fenêtres de départ ----------
function demanderCle(message) {
  const r = app.displayDialog(message + '\n\nColle ta clé YouTube (elle commence par AIza). Tu ne le feras qu\'une seule fois.', {
    defaultAnswer: '', buttons: ['Annuler', 'OK'], defaultButton: 'OK', withTitle: TITRE, withIcon: 'note',
  });
  const m = /AIza[0-9A-Za-z_-]{35}/.exec(r.textReturned || '');
  if (!m) return demanderCle('Ce n\'est pas une clé YouTube valide.');
  CLE = m[0];
  ecrire(REGLAGES + '/cle.txt', CLE);
}

function accueil(script) {
  creerDossier(DOSSIER);
  creerDossier(REGLAGES);
  if (lire(DOSSIER + '/mots_cles.txt') === null) ecrire(DOSSIER + '/mots_cles.txt', MOTS_DEFAUT);
  if (lire(DOSSIER + '/chaines.txt') === null) ecrire(DOSSIER + '/chaines.txt', CHAINES_DEFAUT);
  if (lire(DOSSIER + '/categories.txt') === null) ecrire(DOSSIER + '/categories.txt', CATEGORIES_DEFAUT);
  if (lire(REGLAGES + '/historique.json') === null) {   // reprend les recherches faites avant l'historique
    let fichiers = [];
    try { fichiers = app.doShellScript('cd ' + shq(DOSSIER) + ' && ls -1t explosions-*.html 2>/dev/null; true').split(/\r|\n/).filter(Boolean); } catch (e) {}
    const h = fichiers.map(f => ({ fichier: f, date: (f.match(/\d{4}-\d{2}-\d{2}/) || [new Date().toISOString().slice(0, 10)])[0] + 'T12:00:00Z', heure: '', mode: /ma-liste|concurrents/.test(f) ? 'Concurrents' : 'Concurrents + Random', nb: '–', nbInfo: 0, top: [] }));
    ecrire(REGLAGES + '/historique.json', JSON.stringify(h));
    pageHistorique(h);
  }
  if (lire(REGLAGES + '/ajout-euronews') === null) {   // ajout demandé le 1er décembre, une seule fois
    const ch = lire(DOSSIER + '/chaines.txt') || '';
    if (!/@euronewsfr/i.test(ch)) ecrire(DOSSIER + '/chaines.txt', ch.replace(/\s*$/, '') + '\n@euronewsfr\n');
    ecrire(REGLAGES + '/ajout-euronews', 'ok');
  }
  app.activate();
  try {
    const enCours = lire(REGLAGES + '/en-cours');
    if (enCours && Date.now() - (+enCours) < 60000) {
      app.doShellScript('open ' + shq(DOSSIER + '/en-cours.html'));   // une recherche tourne : on remontre sa page
      return;
    }
    CLE = (lire(REGLAGES + '/cle.txt') || '').trim();
    if (!CLE) demanderCle('Bienvenue.');
    for (let essai = 0; ; essai++) {
      try { lot([{ r: 'channels', p: { part: 'id', forHandle: '@ajplusfrancais' } }]); break; } catch (e) {
        if (e.message === 'CLE' && essai < 2) { demanderCle('La clé YouTube ne marche pas.'); continue; }
        if (e.message === 'QUOTA' && essai < 2) {
          app.displayDialog('Cette clé YouTube a déjà tout utilisé aujourd\'hui. Elle revient à zéro à 11 h (heure de Doha).\n\nTu peux attendre, ou coller une autre clé.', {
            buttons: ['Annuler', 'Coller une autre clé'], defaultButton: 'Coller une autre clé', withTitle: TITRE, withIcon: 'caution',
          });
          demanderCle('Nouvelle clé.');
          continue;
        }
        throw e;
      }
    }
    const OPT_COMPLET = 'Recherche complète : Concurrents + Random sur tout YouTube (environ 1 min)';
    const OPT_LISTE = 'Seulement les Concurrents (environ 30 s)';
    const OPT_CLE = 'Changer de clé YouTube';
    const OPT_HISTO = 'Voir mes recherches précédentes';
    let choix;
    for (;;) {
      const r = app.chooseFromList([OPT_COMPLET, OPT_LISTE, OPT_HISTO, OPT_CLE], {
        withTitle: TITRE + ' · version ' + VERSION,
        withPrompt: 'Je cherche les vidéos qui ont explosé ce dernier mois : au moins ' + nombre(VUES_MIN) + ' vues et ' + SEUIL + ' fois les vues habituelles de leur chaîne.\n\n' + texteQuota() + '\n\nUne page s\'ouvre tout de suite avec une barre de progression. Cette fenêtre se ferme, c\'est normal : la recherche continue dans la page.',
        defaultItems: [OPT_COMPLET], okButtonName: 'Lancer', cancelButtonName: 'Annuler',
      });
      if (!r) return;
      if (r[0] === OPT_CLE) { demanderCle('Nouvelle clé.'); continue; }
      if (r[0] === OPT_HISTO) { pageHistorique(); app.doShellScript('open ' + shq(DOSSIER + '/historique.html')); return; }
      choix = r[0] === OPT_COMPLET ? 'Recherche complète' : 'Seulement ma liste';
      break;
    }
    const mode = choix === 'Recherche complète' ? 'complet' : 'liste';
    DEBUT = Date.now(); ETAPES = []; etape('Je démarre', 0, 3, 2); pageProgression();
    // Lance la recherche complètement détachée : sans ça, le programme attend la fin et le Mac le croit planté.
    app.doShellScript('(/usr/bin/env -u __CFBundleIdentifier /usr/bin/nohup /usr/bin/osascript -l JavaScript ' + shq(script) + ' travail ' + mode + ' </dev/null >/dev/null 2>&1 &) ; true');
    app.doShellScript('open ' + shq(DOSSIER + '/en-cours.html'));
    
  } catch (e) {
    if (e.errorNumber === -128) return;   // Annuler
    let msg = 'Problème : ' + e.message;
    if (e.message === 'QUOTA') msg = 'Le quota YouTube du jour est épuisé (10 000 unités par jour, partagé avec le robot GitHub s\'il utilise la même clé).\n\nRéessaie demain.';
    app.displayDialog(msg, { buttons: ['OK'], defaultButton: 'OK', withTitle: TITRE, withIcon: 'caution' });
  }
}

function run(argv) {
  if (argv[0] === 'travail') travail(argv[1] === 'complet');
  else accueil(argv[0]);
}
