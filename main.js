// Explosions YouTube : repère les vidéos qui font au moins 10 fois les vues habituelles de leur chaîne.
// Programme JavaScript pour Mac (osascript -l JavaScript), sans rien à installer.
// Lancé sans argument : fenêtres de départ, puis la recherche part en arrière-plan.
// Lancé avec « travail complet|liste » : la recherche elle-même (8 requêtes YouTube à la fois).
ObjC.import('Foundation');
const app = Application.currentApplication();
app.includeStandardAdditions = true;

const TITRE = 'Explosions YouTube';
const VERSION = '4.0';
const JOURS = 30;            // vidéos publiées ces 30 derniers jours
const SEUIL = 10;            // au moins 10 x les vues habituelles de la chaîne
const VUES_MIN = 100000;     // minimum 100 000 vues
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
function telecharger(adresses, enMemeTemps) {
  if (!adresses.length) return [];
  const dir = TMP + '/explosions-' + Date.now() + '-' + Math.floor(Math.random() * 1e9);
  creerDossier(dir);
  ecrire(dir + '/liste.txt', adresses.map((u, i) => '-o ' + i + '.txt ' + u).join('\n') + '\n');
  try {
    app.doShellScript('cd ' + shq(dir) + ' && /usr/bin/xargs -P ' + (enMemeTemps || EN_MEME_TEMPS) + ' -n 3 /usr/bin/curl -s --max-time 30 < liste.txt; true');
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
  return 'Quota YouTube du jour : il te reste environ ' + nombre(reste) + ' unités sur 10 000 (≈ ' + Math.floor(reste / 2000) + ' recherche(s) complète(s), ≈ ' + Math.floor(reste / 400) + ' recherche(s) Concurrents). Remise à zéro à ' + heureRemiseAZero() + '.';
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
function traduire(textes) {   // -> [{texte, langue, ok}], refait doucement ce qui a échoué
  let res = telecharger(textes.map(adresseTraduction)).map((r, i) => lireTraduction(r, textes[i]));
  for (let essai = 0; essai < 2; essai++) {
    const rates = res.map((r, i) => (r.ok ? -1 : i)).filter(i => i >= 0);
    if (!rates.length) break;
    app.doShellScript('sleep 2');
    const again = telecharger(rates.map(i => adresseTraduction(textes[i])), 3);   // plus doucement
    rates.forEach((i, k) => { const r = lireTraduction(again[k], textes[i]); if (r.ok) res[i] = r; });
  }
  return res;
}
const ECRITURE_ETRANGERE = /[؀-ۿݐ-ݿЀ-ӿ֐-׿一-鿿]/;
function traduireExplosions(explosions) {
  // On envoie TOUS les titres : c'est Google Traduction qui dit la langue, pas une devinette.
  const textes = [];
  explosions.forEach(f => { textes.push(f.titre); f.top_commentaires.forEach(c => textes.push(c.texte)); });
  const res = traduire(textes);
  let i = 0;
  explosions.forEach(f => {
    const t = res[i++];
    const langue = t.ok ? t.langue : (ECRITURE_ETRANGERE.test(f.titre) ? 'inconnue' : (f.francais ? 'fr' : ''));
    f.francais = langue === 'fr';
    if (t.ok && langue !== 'fr' && t.texte !== f.titre) { f.titre_fr = t.texte; f.langue = LANGUES[langue] || langue; }
    if (!t.ok && ECRITURE_ETRANGERE.test(f.titre)) f.traduction_ratee = true;
    f.top_commentaires.forEach(c => {
      const tc = res[i++];
      if (tc.ok && tc.langue && tc.langue !== 'fr') { c.original = c.texte; c.texte = tc.texte; }
    });
  });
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

function videosDeMaListe(handles, depuis) {
  const c = cache();
  const hs = handles.map(h => (h.startsWith('@') ? h : '@' + h));
  const manquants = hs.filter(h => !c.uploads[h]);
  lot(manquants.map(h => ({ r: 'channels', p: { part: 'contentDetails', forHandle: h } }))).forEach((d, i) => {
    if (d.items && d.items.length) c.uploads[manquants[i]] = d.items[0].contentDetails.relatedPlaylists.uploads;
  });
  sauverCache();
  let enCours = hs.filter(h => c.uploads[h]).map(h => ({ pl: c.uploads[h], page: null }));
  const ids = [];
  for (let n = 0; n < 6 && enCours.length; n++) {
    const rep = lot(enCours.map(c => ({ r: 'playlistItems', p: Object.assign({ part: 'contentDetails', playlistId: c.pl, maxResults: 50 }, c.page ? { pageToken: c.page } : {}) })));
    const suite = [];
    rep.forEach((d, i) => {
      const items = d.items || [];
      const dates = items.map(it => it.contentDetails.videoPublishedAt || '');
      items.forEach((it, k) => { if (dates[k] >= depuis) ids.push(it.contentDetails.videoId); });
      if (d.nextPageToken && dates.length && dates.reduce((a, b) => (a < b ? a : b)) >= depuis) suite.push({ pl: enCours[i].pl, page: d.nextPageToken });
    });
    enCours = suite;
  }
  return ids;
}

const RYTHME = {};
// Cache sur le Mac : playlists des chaînes (pour toujours) et vues habituelles (3 jours)
let CACHE = null;
function cache() {
  if (!CACHE) { try { CACHE = JSON.parse(lire(REGLAGES + '/cache.json') || '{}'); } catch (e) { CACHE = {}; } CACHE.uploads = CACHE.uploads || {}; CACHE.base = CACHE.base || {}; }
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
function vuesHabituelles(chaineIds) {
  const c = cache();
  const res = {};
  const frais = Date.now() - CACHE_JOURS * 86400000;
  const aFaire = chaineIds.filter(cid => {
    const b = c.base[cid];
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
    res[cid] = parChaine[cid].map(id => infos[id]).filter(v => v && secondes((v.contentDetails || {}).duration) > 180)
      .slice(0, 30).map(v => [v.id, +((v.statistics || {}).viewCount || 0)]);
    c.base[cid] = { t: Date.now(), habit: res[cid], rythme: RYTHME[cid] };
  });
  // le cache ne garde que les chaînes vues ces 3 derniers jours
  Object.keys(c.base).forEach(cid => { if (c.base[cid].t <= frais) delete c.base[cid]; });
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

function rapport(explosions, jour, mode, nomsCats) {
  const quotaTxt = CLE ? texteQuota() : '';
  const compte = {};
  explosions.forEach(f => f.categories.forEach(c => { compte[c] = (compte[c] || 0) + 1; }));
  const sansCat = explosions.filter(f => !f.categories.length).length;
  const boutonsCats = nomsCats.map(c => `<button class="cat" data-c="${esc(c)}">${esc(c)} <i>${compte[c] || 0}</i></button>`).join('')
    + `<button class="cat" data-c="__autres">Autres <i>${sansCat}</i></button>`;
  const cartes = explosions.map(f => `
<article class="carte" data-x="${f.x}" data-date="${f.publie}" data-source="${f.source}" data-fr="${f.francais ? 1 : 0}" data-media="${f.media ? 1 : 0}" data-cats="${esc(f.categories.length ? f.categories.join('|') : '__autres')}">
  <a class="mini" href="${f.lien}"><img src="https://i.ytimg.com/vi/${f.id}/mqdefault.jpg" alt=""><span class="x">x${f.x}</span></a>
  <div class="infos">
    <a class="titre" href="${f.lien}">${esc(f.titre_fr || f.titre)}</a>${f.traduction_ratee ? '<div class="orig" style="color:#e6a23c">Traduction pas disponible pour le moment</div>' : ''}${f.titre_fr ? `<div class="orig">Traduit ${/^[aeiouéh]/i.test(f.langue || '') ? "de l'" : 'du '}${esc(f.langue)} · ${esc(f.titre)}</div>` : ''}
    <div class="meta"><b>${esc(f.chaine)}</b> · publiée le <b>${dateFr(f.publie)}</b></div>
    <div class="meta"><b>${nombre(f.vues)} vues</b> au lieu de ${nombre(f.vues_habituelles)} d'habitude · ${nombre(f.commentaires)} commentaires</div>
    <div class="meta source">${f.media ? 'Média' : 'Chaîne YouTube'} · ${f.source === 'liste' ? 'Concurrents' : 'Random · ' + esc(f.trouvee_par)}</div>
    <div class="tags">${f.categories.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    ${f.top_commentaires.length ? '<ul>' + f.top_commentaires.map(c => `<li${c.original ? ' title="' + esc(c.original) + '"' : ''}><b>${nombre(c.likes)} likes</b> ${esc(c.texte)}</li>`).join('') + '</ul>' : ''}
  </div>
</article>`).join('');
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Explosions YouTube du ${dateFr(jour)}</title>
<style>
body{margin:0;font:15px/1.45 -apple-system,BlinkMacSystemFont,sans-serif;background:#0f0f0f;color:#f1f1f1}
header{position:sticky;top:0;background:#0f0f0f;padding:18px 28px 10px;border-bottom:1px solid #272727;z-index:2}
h1{margin:0 0 4px;font-size:22px}
.sous{color:#aaa;font-size:13px;margin-bottom:12px}
.rang{margin-bottom:6px}
.rang small{color:#888;font-size:12px;margin-right:8px;display:inline-block;width:70px}
button{background:#272727;color:#f1f1f1;border:0;border-radius:16px;padding:6px 13px;margin:0 6px 6px 0;font-size:13px;cursor:pointer}
button i{font-style:normal;color:#aaa;margin-left:3px}
button.on{background:#f1f1f1;color:#0f0f0f}
button.on i{color:#555}
main{padding:20px 28px;max-width:1100px}
.carte{display:flex;gap:18px;padding:16px 0;border-bottom:1px solid #222}
.mini{position:relative;flex:0 0 320px}
.mini img{width:320px;border-radius:10px;display:block;background:#222;min-height:180px}
.x{position:absolute;left:8px;top:8px;background:#e62117;color:#fff;font-weight:800;font-size:18px;padding:2px 10px;border-radius:6px}
.titre{color:#f1f1f1;font-weight:700;font-size:17px;text-decoration:none}
.titre:hover{text-decoration:underline}
.meta{color:#bbb;font-size:13px;margin-top:4px}
.meta b{color:#f1f1f1}
.source{color:#888}
.orig{color:#888;font-size:12px;margin-top:2px}
.quota{color:#8bd48b;font-size:13px;margin-bottom:10px}
.tags{margin-top:6px}
.tags span{display:inline-block;border:1px solid #3a3a3a;color:#ddd;border-radius:10px;padding:1px 8px;font-size:12px;margin:0 5px 4px 0}
ul{margin:8px 0 0;padding:0;list-style:none}
li{background:#1c1c1c;border-radius:8px;padding:7px 10px;margin-bottom:6px;font-size:13px;color:#ddd}
li b{color:#3ea6ff;margin-right:6px}
.vide{color:#aaa;padding:40px 0}
#rien{display:none}
</style></head><body>
<header>
<h1>Explosions YouTube · <span id="nb">${explosions.length}</span> vidéos</h1>
<div class="sous">Le ${dateFr(jour)} · vidéos des ${JOURS} derniers jours · au moins ${nombre(VUES_MIN)} vues et x${SEUIL} les vues habituelles de la chaîne · ${mode}</div>
${quotaTxt ? '<div class="quota">' + esc(quotaTxt) + '</div>' : ''}
<div class="rang"><small>Trier</small><button class="tri on" data-tri="x">Les plus folles d'abord</button><button class="tri" data-tri="date">Les plus récentes d'abord</button></div>
<div class="rang"><small>Sujets</small><button class="cat on" data-c="__tout">Tous <i>${explosions.length}</i></button>${boutonsCats}</div>
<div class="rang"><small>Explosion</small>${[10, 20, 50, 100].map((m, i) => `<button class="mx${i ? '' : ' on'}" data-m="${m}">x${m} et plus <i>${explosions.filter(f => f.x >= m).length}</i></button>`).join('')}</div>
<div class="rang"><small>Type</small><button class="ty on" data-t="tout">Tous <i>${explosions.length}</i></button><button class="ty" data-t="0">Chaînes YouTube <i>${explosions.filter(f => !f.media).length}</i></button><button class="ty" data-t="1">Médias <i>${explosions.filter(f => f.media).length}</i></button></div>
<div class="rang"><small>Langue</small><button class="lg on" data-l="tout">Toutes <i>${explosions.length}</i></button><button class="lg" data-l="1">Français <i>${explosions.filter(f => f.francais).length}</i></button><button class="lg" data-l="0">Autres langues <i>${explosions.filter(f => !f.francais).length}</i></button></div>
<div class="rang"><small>Liste</small><button class="src on" data-s="tout">Les deux <i>${explosions.length}</i></button><button class="src" data-s="liste">Concurrents <i>${explosions.filter(f => f.source === 'liste').length}</i></button><button class="src" data-s="recherche">Random <i>${explosions.filter(f => f.source === 'recherche').length}</i></button></div>
</header>
<main id="liste">${cartes || '<p class="vide">Aucune explosion cette fois.</p>'}<p class="vide" id="rien">Aucune vidéo avec ces filtres.</p></main>
<script>
const liste=document.getElementById('liste');
let cats=new Set(), src='tout', lg='tout', ty='tout', mx=10;
function filtrer(){
  let n=0;
  liste.querySelectorAll('.carte').forEach(e=>{
    const c=e.dataset.cats.split('|');
    const ok=(src==='tout'||e.dataset.source===src)&&(lg==='tout'||e.dataset.fr===lg)&&(ty==='tout'||e.dataset.media===ty)&&(+e.dataset.x>=mx)&&(!cats.size||c.some(x=>cats.has(x)));
    e.style.display=ok?'':'none'; if(ok)n++;
  });
  document.getElementById('nb').textContent=n;
  document.getElementById('rien').style.display=n?'none':'block';
}
document.querySelectorAll('.tri').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tri').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const c=[...liste.querySelectorAll('.carte')];
  c.sort((a,z)=>b.dataset.tri==='x'?z.dataset.x-a.dataset.x:z.dataset.date.localeCompare(a.dataset.date));
  c.forEach(e=>liste.insertBefore(e,document.getElementById('rien')));
});
document.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{
  const tout=document.querySelector('.cat[data-c="__tout"]');
  if(b===tout){cats.clear();document.querySelectorAll('.cat').forEach(x=>x.classList.remove('on'));tout.classList.add('on');}
  else{b.classList.toggle('on');b.classList.contains('on')?cats.add(b.dataset.c):cats.delete(b.dataset.c);tout.classList.toggle('on',!cats.size);}
  filtrer();
});
document.querySelectorAll('.mx').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.mx').forEach(x=>x.classList.remove('on'));b.classList.add('on');mx=+b.dataset.m;filtrer();
});
document.querySelectorAll('.ty').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.ty').forEach(x=>x.classList.remove('on'));b.classList.add('on');ty=b.dataset.t;filtrer();
});
document.querySelectorAll('.lg').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.lg').forEach(x=>x.classList.remove('on'));b.classList.add('on');lg=b.dataset.l;filtrer();
});
document.querySelectorAll('.src').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.src').forEach(x=>x.classList.remove('on'));b.classList.add('on');src=b.dataset.s;filtrer();
});
</script></body></html>`;
}

// ---------- la recherche (en arrière-plan) ----------
function chasse(complet) {
  const depuis = new Date(Date.now() - JOURS * 86400000).toISOString().slice(0, 19) + 'Z';
  const trouveePar = {};
  const handles = lignes(lire(DOSSIER + '/chaines.txt'));
  etape('Je regarde les vidéos du mois de tes ' + handles.length + ' chaînes', 3, complet ? 25 : 40, 10);
  const deMaListe = new Set(videosDeMaListe(handles, depuis));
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
    if (f.duree_s <= 180 || f.vues < VUES_MIN || f.publie < depuis) return;
    if (!deMaListe.has(f.id) && !enFrancais(v)) return;
    f.source = deMaListe.has(f.id) ? 'liste' : 'recherche';
    f.trouvee_par = trouveePar[f.id] || '';
    f.francais = enFrancais(v);
    candidates.push(f);
  });

  etape('Je compare ' + candidates.length + ' vidéos avec les vues habituelles de leur chaîne', 60, 88, 12);
  const habit = vuesHabituelles([...new Set(candidates.map(f => f.chaine_id))]);
  const explosions = [];
  candidates.forEach(f => {
    const autres = (habit[f.chaine_id] || []).filter(([id]) => id !== f.id).map(([, v]) => v);
    if (autres.length < MIN_VIDEOS) return;
    const med = mediane(autres) || 1;
    if (med < HABITUDE_MIN) return;
    f.vues_habituelles = Math.round(med);
    f.x = Math.round(f.vues / med * 10) / 10;
    if (f.x >= SEUIL) explosions.push(f);
  });
  explosions.forEach(f => { f.media = estMedia(f); });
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
    const nom = 'explosions-' + jour + (complet ? '' : '-ma-liste');
    ecrire(DOSSIER + '/' + nom + '.json', JSON.stringify(explosions, null, 1));
    ecrire(DOSSIER + '/' + nom + '.html', rapport(explosions, jour, complet ? 'Concurrents + Random' : 'Concurrents', nomsCats));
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
    let choix;
    for (;;) {
      const r = app.chooseFromList([OPT_COMPLET, OPT_LISTE, OPT_CLE], {
        withTitle: TITRE + ' · version ' + VERSION,
        withPrompt: 'Je cherche les vidéos qui ont explosé ce dernier mois : au moins ' + nombre(VUES_MIN) + ' vues et ' + SEUIL + ' fois les vues habituelles de leur chaîne.\n\n' + texteQuota() + '\n\nUne page s\'ouvre tout de suite avec une barre de progression. Cette fenêtre se ferme, c\'est normal : la recherche continue dans la page.',
        defaultItems: [OPT_COMPLET], okButtonName: 'Lancer', cancelButtonName: 'Annuler',
      });
      if (!r) return;
      if (r[0] === OPT_CLE) { demanderCle('Nouvelle clé.'); continue; }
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
