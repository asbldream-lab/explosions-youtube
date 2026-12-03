// Veille TikTok — pilote Safari (compte « le roi du nord » déjà connecté) et ramasse
// vidéos + commentaires dans ~/Downloads/Veille TikTok/AAAA-MM-JJ-HHMM.json
// Aucune IA ici : Claude lit le fichier ensuite et remplit Notion.
ObjC.import('Foundation');
const app = Application.currentApplication();
app.includeStandardAdditions = true;
const HOME = app.systemAttribute('HOME');
const DOSSIER = HOME + '/Downloads/Veille TikTok';
// ---------- VERSION : à changer à chaque modification ----------
const VERSION = '3.6';
// ---------- consignes écrites en haut de chaque fichier, pour le coller tel quel dans une IA ----------
const REGLES_COMMUNES = 'Je suis Abdel, je fais des vidéos TikTok satiriques d\'actu (EN2SPI) pour un public français de 18-34 ans, avec beaucoup de personnes immigrées, issues de l\'immigration ou racisées (Afrique, Maghreb, musulmans, diaspora). Ton satirique, entre journalisme et stand-up. Ce qui marche chez AJ+ français : les scandales concrets en France, le racisme vécu, les doubles standards, la fierté, l\'Afrique dont personne ne parle. Ce qui marche moins : l\'international lointain, le climat, les sujets abstraits. RÈGLES : 1) Sur TikTok, l\'actu doit dater de 2 jours maximum (champ age_jours) ; l\'evergreen (vie quotidienne des racisés, éducation africaine ou maghrébine, témoignages) peut être plus ancien. 2) Une vidéo à 100K vues ou 5 000 likes et plus (champ forte) est un signal fort. 3) Les commentaires les plus likés disent ce que pense le public : sers-t\'en pour trouver l\'angle. 4) Ce fichier sert à repérer des sujets, jamais de source : tout fait doit être vérifié dans un grand média ou une source officielle avec le lien complet (pas de Wikipédia, blogs ou réseaux sociaux). 5) PRIORITÉ D\'ABDEL : les sujets sur les familles immigrées (africaines, maghrébines, comoriennes…) : les clichés, l\'éducation, le mariage, la pression des parents, les privilèges et les injustices entre filles et garçons, entre l\'aîné(e) et le petit dernier. Les vidéos marquées theme = famille en parlent : traite-les à part. 6) Ne propose JAMAIS un sujet qu\'AJ+ français a déjà traité : les vidéos du champ deja_traite_par_aj sont exclues exprès, et celles d\'AJ+ servent seulement à comprendre ce qui marche. 7) Si le fichier contient le champ reseau_aj (ce qui cartonne en ce moment chez AJ+ espagnol, AJ+ en anglais, AJ+ en arabe, Al Jazeera en arabe et Al Jazeera English ; traduis leurs textes), ajoute une section « VU AILLEURS DANS LE RÉSEAU » : les 3 sujets récents qui y ont cartonné (champ tops_recents, fois_la_normale), qu\'AJ+ français n\'a pas encore faits et qui peuvent parler au public français, chacun avec « Potentiel AJ+ français : fort / moyen / faible ». 8) Réponds court, en français simple, sans intro ni conclusion.';
const CONSIGNES_VEILLE = REGLES_COMMUNES + ' TA MISSION : analyse ce fichier de veille et donne-moi (a) les 5 sujets d\'actu les plus chauds (moins de 2 jours) avec le chiffre qui le prouve et les 2-3 commentaires les plus likés ; (b) les 3 sujets FAMILLE les plus forts (clichés, éducation, injustices filles/garçons ou aîné/petit dernier, mariage), avec les commentaires où les gens racontent leur propre vie ; (b bis) les 2 autres sujets evergreen les plus forts ; (a bis) les PÉPITES (champ pepites) : des vidéos de moins d\'une semaine avec peu de likes mais énormément de commentaires, donc un débat qui démarre et un succès possible dans les jours qui viennent ; pour chacune : de quoi les gens se disputent, les deux camps avec leurs commentaires les plus likés, et si le sujet peut exploser ; (c) pour AJ+ français : les vidéos qui ont cartonné et celles qui ont fait un flop cette semaine, et la leçon à en tirer ; (d) pour chaque sujet, un angle qui n\'a pas encore été traité et 3 titres en majuscules ; (e) ce qu\'il faudrait vérifier avant de tourner. BRANCHE AJ+ FRANÇAIS (obligatoire) : le champ analyse_ajplus résume les dernières vidéos du compte TikTok d\'AJ+ français (vues ou likes habituels, celles qui ont cartonné, celles qui ont fait un flop). Commence ta réponse par 3 lignes : ce qui marche en ce moment sur AJ+ français, ce qui ne marche pas, et la leçon. Puis, pour CHAQUE sujet que tu proposes, ajoute une ligne « Potentiel AJ+ français : fort / moyen / faible » avec une phrase qui le justifie en le comparant à une vidéo précise d\'AJ+ (un top ou un flop).';
const CONSIGNES_SUJET = REGLES_COMMUNES + ' TA MISSION : ce fichier rassemble les vidéos TikTok et les commentaires sur UN sujet (voir le champ recherches). Le champ likes = nombre de likes de la vidéo. Les vidéos dont la source commence par « élargi » ont été trouvées grâce aux hashtags des premières vidéos (champ hashtags_elargis) : ignore celles qui ne parlent pas vraiment du sujet. Dis-moi (a) combien de vidéos existent, lesquelles ont marché et quels comptes en ont parlé ; (b) ce que disent les commentaires, regroupés par idée, avec les plus likés mot pour mot ; (c) quels angles ont déjà été pris ; (d) un angle drôle et original que personne n\'a fait, avec 3 titres en majuscules ; (e) les faits à vérifier avant de tourner. BRANCHE AJ+ FRANÇAIS (obligatoire) : le champ analyse_ajplus résume les dernières vidéos du compte TikTok d\'AJ+ français (vues ou likes habituels, celles qui ont cartonné, celles qui ont fait un flop). Commence ta réponse par 3 lignes : ce qui marche en ce moment sur AJ+ français, ce qui ne marche pas, et la leçon. Puis, pour CHAQUE sujet que tu proposes, ajoute une ligne « Potentiel AJ+ français : fort / moyen / faible » avec une phrase qui le justifie en le comparant à une vidéo précise d\'AJ+ (un top ou un flop).';
const CONSIGNES_ECLAIR = REGLES_COMMUNES + ' TA MISSION : ce fichier est une veille ÉCLAIR, lancée plusieurs fois par jour pour repérer les sujets AVANT qu\'ils explosent. Le champ alertes contient les vidéos qui touchent l\'ADN d\'AJ+ français (islam, racisme, CNews, extrême droite, police, immigration, Gaza…) ET qui accélèrent (likes_par_heure ou coms_par_heure depuis le passage précédent, ou likes_par_heure_moyenne depuis la publication) OU qui déclenchent un débat (ratio = commentaires pour 100 likes, une vidéo normale fait 1 à 3). Pour CHAQUE alerte, donne : le sujet en une phrase, pourquoi ça va exploser, les deux camps avec leurs commentaires les plus likés, un angle pour Abdel, 3 titres en majuscules, et ton verdict en gros : « À TOURNER AUJOURD\'HUI » ou « À SURVEILLER ». Puis, en 3 lignes maximum, les vidéos du champ a_surveiller qui méritent d\'être suivies. Les COLLAGES (stitch) sont un signal très fort : le champ comptes_colles liste les comptes dont les vidéos se font coller par d\'autres créateurs, et nb_collages dit combien de collages une vidéo a reçus ; un sujet qui se fait coller est en train de prendre. Si plusieurs vidéos parlent du même sujet, regroupe-les : plusieurs comptes sur le même sujet en moins de 24 h = le sujet monte.';
const TITRE = 'Veille TikTok v' + VERSION;

// ---------- réglages ----------
// « evergreen: » devant une recherche = toutes dates acceptées ; sans = actu, 2 jours max
const RECHERCHES = ['actu france', 'tendance actu', 'buzz france', 'polémique', 'violences policières',
  'racisme en france', 'gaza', 'evergreen: éducation africaine', 'evergreen: parents maghrébins',
  'evergreen: storytime racisme', 'evergreen: vie de racisé', 'evergreen: témoignage'];
const ACTU_JOURS_MAX = 2;
// thème FAMILLE (priorité d'Abdel) : toujours ajouté aux recherches, toutes dates
const RECHERCHES_FAMILLE = ['famille: fille garçon famille africaine', 'famille: injustice frère soeur parents', 'famille: fille aînée africaine', 'famille: parents arabes mariage', 'famille: mariage parents africains', 'famille: privilège garçon famille maghrébine', 'famille: le petit dernier chouchou', 'famille: daronne maghrébine', 'famille: éducation à l\'africaine'];
const MOTS_FAMILLE = /(parents? (africain|maghr[ée]bin|arabe|comorien|s[ée]n[ée]galais|congolais|alg[ée]rien|marocain|tunisien)|famille (africaine|maghr[ée]bine|arabe|comorienne)|daronn?e|darons|fille a[iî]n[ée]e|a[iî]n[ée]e? de la famille|petit dernier|chouchou|grand fr[èe]re|grande s(oe|œ)ur|fille ou gar[çc]on|filles? et (les )?gar[çc]ons|gar[çc]ons? et (les )?filles|[ée]ducation (africaine|[àa] l.africaine|maghr[ée]bine|arabe)|mariage forc[ée]|belle-famille|belle-m[èe]re)/i;
const COMPTES = ['ajplusfrancais', 'brutofficiel', 'hugodecrypte', 'franceinfo', 'lemondefr', 'mediapartfr', 'streetpress_', 'konbini'];

function lireListe(nom, defaut) { // fichiers modifiables à côté des résultats
  try {
    // lecture en UTF-8 (sinon « polémique » devient « pol√©mique »)
    const ns = $.NSString.stringWithContentsOfFileEncodingError(DOSSIER + '/' + nom, $.NSUTF8StringEncoding, null);
    const t = ns && !ns.isNil() ? ns.js : app.read(Path(DOSSIER + '/' + nom));
    const l = t.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
    return l.length ? l : defaut;
  } catch (e) { return defaut; }
}

// ---------- outils ----------
function log(m) { try { app.doShellScript('echo ' + JSON.stringify(new Date().toISOString() + ' ' + m) + ' >> ' + JSON.stringify(DOSSIER + '/journal.txt')); } catch (e) {} }
function pause(a, b) { delay(a + Math.random() * (b - a)); }
function ecrire(chemin, texte) {
  $.NSString.alloc.initWithUTF8String(texte).writeToFileAtomicallyEncodingError(chemin, true, $.NSUTF8StringEncoding, null);
}
function nombre(s) {
  const m = String(s || '').replace(',', '.').match(/([\d.]+)\s*(K|M|k|m)?/);
  if (!m) return 0;
  return parseFloat(m[1]) * (/[Mm]/.test(m[2] || '') ? 1e6 : /[Kk]/.test(m[2] || '') ? 1e3 : 1);
}

const safari = Application('Safari');
let fenetreId = null;
// ---------- progression : bande noire en haut de la fenêtre Safari ----------
const PROG = { debut: Date.now(), base: 0, part: 0, pct: 0, texte: 'Démarrage' };
function phase(base, part) { PROG.base = base; PROG.part = part; }
function progres(fraction, texte) {
  PROG.pct = Math.max(PROG.pct, Math.min(99, Math.round(PROG.base + PROG.part * Math.min(1, fraction))));
  PROG.texte = texte;
  bandeau();
}
function bandeau() {
  // barre de progression dans la fenêtre du programme
  try { Progress.totalUnitCount = 100; Progress.completedUnitCount = PROG.pct; Progress.description = TITRE + ' · ' + PROG.pct + ' %'; } catch (e) {}
  const ecoule = (Date.now() - PROG.debut) / 60000;
  const reste = PROG.pct >= 5 ? Math.max(1, Math.round(ecoule * (100 - PROG.pct) / PROG.pct)) : null;
  const t = TITRE + ' · ' + PROG.pct + ' % · ' + PROG.texte + (reste ? ' · encore ~' + reste + ' min' : '');
  try { Progress.additionalDescription = PROG.texte + (reste ? ' · encore ~' + reste + ' min' : ''); } catch (e) {}
  js(`(function(){let b=document.getElementById('veille-bandeau');if(!b){b=document.createElement('div');b.id='veille-bandeau';
b.style.cssText='position:fixed;top:0;left:0;right:0;height:34px;z-index:2147483647;background:#000;color:#fff;font:600 15px -apple-system,Helvetica,sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:none;';
const barre=document.createElement('div');barre.id='veille-barre';barre.style.cssText='position:absolute;left:0;bottom:0;height:5px;background:#fff;transition:width .4s;';
const txt=document.createElement('span');txt.id='veille-texte';txt.style.cssText='position:relative';b.appendChild(barre);b.appendChild(txt);document.documentElement.appendChild(b);}
document.getElementById('veille-barre').style.width=${JSON.stringify(PROG.pct + '%')};document.getElementById('veille-texte').textContent=${JSON.stringify(t)};return 'ok';})()`);
}
// date de mise en ligne lue dans l'identifiant TikTok (id >> 32 = secondes Unix)
function dater(v) {
  const m = /\/video\/(\d{15,})/.exec(v.lien || '');
  if (!m) { v.age_jours = null; return v; }
  const ms = Math.floor(Number(m[1]) / 4294967296) * 1000;
  v.date_video = new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  v.age_jours = Math.round((Date.now() - ms) / 8640000) / 10;
  return v;
}
function frais(v) { return v.age_jours !== null && v.age_jours !== undefined && v.age_jours <= ACTU_JOURS_MAX; }
function onglet() { return safari.windows.byId(fenetreId).currentTab; }
function js(code) {
  try { const r = safari.doJavaScript(code, { in: onglet() }); return r === undefined || r === null ? '' : String(r); }
  catch (e) { log('JS erreur ' + e); return ''; }
}
// coupe le son de toutes les vidéos de la page, en continu (rien ne sort des haut-parleurs)
const JS_MUET = `(function(){const m=()=>document.querySelectorAll('video,audio').forEach(v=>{v.muted=true;v.volume=0;});m();if(!window.__muet){window.__muet=setInterval(m,250);}return 'muet';})()`;
// ---------- blocage TikTok (« Access Denied ») : on s'arrête tout de suite au lieu d'insister ----------
function verifierBlocage() {
  let t = '';
  try { t = js("document.title + ' ' + (document.body ? document.body.innerText.slice(0, 300) : '')") || ''; } catch (e) {}
  if (/Access Denied|errors\.edgesuite|You don't have permission/i.test(t)) {
    ecrire(DOSSIER + '/bloque.txt', String(Date.now()));
    log('BLOQUÉ par TikTok (Access Denied) : arrêt immédiat');
    throw new Error('BLOQUE_TIKTOK');
  }
}

function ouvrir(url, attente) {
  onglet().url = url;
  pause(2, 3);
  js(JS_MUET);
  for (let i = 0; i < 20; i++) {
    if (js('document.readyState') === 'complete') break;
    delay(1);
  }
  verifierBlocage();
  js(JS_MUET);
  bandeau();
  pause(attente || 3, (attente || 3) + 2);
  js(JS_MUET);
  bandeau();
}

// ouverture rapide : on attend l'élément voulu au lieu d'une pause fixe
function ouvrirVite(url, sel, max) {
  onglet().url = url;
  delay(1);
  for (let i = 0; i < 20; i++) { if (js('document.readyState') === 'complete') break; delay(0.5); }
  verifierBlocage();
  js(JS_MUET);
  const ok = attendre(sel, max || 10);
  js(JS_MUET); bandeau();
  return ok;
}
// défilement rapide : on redescend dès que de nouvelles vidéos sont arrivées, on s'arrête quand plus rien ne vient
function defiler(sel, max) {
  let n = compte(sel);
  for (let k = 0; k < max; k++) {
    js('window.scrollBy(0, 2200)');
    let plus = false;
    for (let t = 0; t < 8; t++) { delay(0.4); const m = compte(sel); if (m > n) { n = m; plus = true; break; } }
    if (!plus) break;
    delay(0.6);
  }
  return n;
}
function compte(sel) { return parseInt(js('document.querySelectorAll(' + JSON.stringify(sel) + ').length') || '0', 10) || 0; }
function attendre(sel, secondes) { for (let i = 0; i < secondes * 2; i++) { if (compte(sel) > 0) return true; delay(0.5); } return false; }
function diag(etiquette) {
  log('DIAG ' + etiquette + ' ' + js(`JSON.stringify({url:location.href,titre:document.title.slice(0,80),largeur:innerWidth,
   e2e:[...new Set([...document.querySelectorAll('[data-e2e]')].map(e=>e.getAttribute('data-e2e')))].slice(0,80),
   texte:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,300)})`));
}

// ---------- morceaux de JavaScript injectés dans TikTok ----------
const JS_VIDEO_EN_COURS = `(function(){
 const H=innerHeight, mid=H/2;
 const items=[...document.querySelectorAll('[data-e2e="recommend-list-item-container"],article')];
 let cur=null, bd=1e9;
 items.forEach(it=>{const r=it.getBoundingClientRect(); if(!r.height) return; const d=(r.top<=mid&&r.bottom>=mid)?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid)); if(d<bd){bd=d;cur=it;}});
 if(!cur) return '';
 if(cur.querySelector('[data-e2e="ad-tag"]')) return 'pub';
 const prox=k=>{ let e=cur.querySelector('[data-e2e="'+k+'"]'); if(!e){ let best=null,b2=1e9; document.querySelectorAll('[data-e2e="'+k+'"]').forEach(x=>{const r=x.getBoundingClientRect(); if(!r.height) return; const d=Math.abs((r.top+r.bottom)/2-mid); if(d<b2){b2=d;best=x;}}); e=best; } return e?e.innerText.trim():''; };
 let compte=''; const lienCompte=cur.querySelector('a[href*="/@"]')||(function(){const av=document.querySelector('[data-e2e="cinema-creator-avatar"],[data-e2e="cinema-creator-identity"]'); return av?(av.closest('a[href*="/@"]')||av.querySelector('a[href*="/@"]')):null;})();
 if(lienCompte) compte=lienCompte.getAttribute('href').split('@')[1].split(/[/?]/)[0];
 if(!compte){const idt=cur.querySelector('[data-e2e="video-author-uniqueid"],[data-e2e="browse-username"]'); if(idt) compte=idt.innerText.trim().split('\\n')[0];}
 const poignee=/^[\\w.]+$/.test(compte)?compte:'tiktok';
 const v=cur.querySelector('a[href*="/video/"]'); const m=cur.querySelector('[data-more-menu-item-id]'); let id=m?m.getAttribute('data-more-menu-item-id'):'';
 if(!id){ for(const el of [cur,...cur.querySelectorAll('*')]){ for(const at of el.attributes||[]){ const mm=String(at.value).match(/\\b(7\\d{18})\\b/); if(mm){id=mm[1];break;} } if(id) break; } }
 const desc=cur.querySelector('[data-e2e="video-desc"]')||(function(){let best=null,b2=1e9; document.querySelectorAll('[data-e2e="video-desc"]').forEach(x=>{const r=x.getBoundingClientRect(); if(!r.height) return; const d=Math.abs((r.top+r.bottom)/2-mid); if(d<b2){b2=d;best=x;}}); return best;})();
 const quand=((cur.innerText||'').match(/Il y a [^\\n·]+|\\b\\d{1,2}-\\d{1,2}(-\\d{4})?\\b/)||[''])[0];
 return JSON.stringify({compte:compte,quand:quand,texte:(desc?desc.innerText:'').replace(/\\s+/g,' ').slice(0,300),likes:prox('like-count'),coms:prox('comment-count'),partages:prox('share-count'),lien:v?v.href:(id&&/^\\d+$/.test(id)?'https://www.tiktok.com/@'+poignee+'/video/'+id:'')});
})()`;

const JS_SUIVANTE = `(function(){
 const b=document.querySelector('[data-e2e="feed-navigation-next"]'); if(b){b.click();return 'bouton';}
 const H=innerHeight; let best=null,bd=1e9;
 document.querySelectorAll('[data-e2e="like-count"]').forEach(e=>{const r=e.getBoundingClientRect(); if(!r.height) return; const d=Math.abs(r.top-H*0.6); if(d<bd){bd=d;best=e;}});
 let el=best; while(el){ const s=getComputedStyle(el); if(/(auto|scroll)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+50){ el.scrollBy({top:el.clientHeight,behavior:'smooth'}); return 'conteneur'; } el=el.parentElement; }
 const c=document.getElementById('column-list-container'); if(c){c.scrollBy({top:c.clientHeight,behavior:'smooth'});return 'colonne';}
 window.scrollBy({top:innerHeight,behavior:'smooth'}); return 'page';
})()`;

const JS_RECHERCHE = `JSON.stringify([...document.querySelectorAll('[data-e2e="search_video-item"]')].map(it=>{
 const box=it.parentElement; const a=box.querySelector('a[href*="/video/"]');
 const t=box.innerText.split('\\n').map(s=>s.trim()).filter(s=>s&&s!=='Les plus aimées');
 const likes=/^[\\d.,]+\\s*[KM]?$/.test(t[0]||'')?t.shift():'';
 const u=box.querySelector('[data-e2e="search-card-user-unique-id"]');
 return {likes:likes,texte:(t[0]||'').slice(0,300),compte:u?u.innerText.trim():'',quand:t.find(s=>/Il y a|^\\d{1,2}-\\d{1,2}/.test(s))||'',lien:a?a.href:''};
}))`;

const JS_PROFIL = `JSON.stringify([...document.querySelectorAll('[data-e2e="user-post-item"]')].map(it=>{
 const a=it.querySelector('a[href*="/video/"]'); const v=it.querySelector('[data-e2e="video-views"]'); const img=it.querySelector('img');
 return {vues:v?v.innerText.trim():'',texte:((img&&img.alt)||'').replace(/\\s+/g,' ').slice(0,300),lien:a?a.href:''};
}))`;

const JS_ABONNES = `(document.querySelector('[data-e2e="followers-count"]')||{}).innerText||''`;

const JS_OUVRIR_COMS = `(function(){
 if(document.querySelector('[data-e2e="comment-level-1"]')) return 'deja';
 const clic=el=>['pointerdown','mousedown','pointerup','mouseup','click'].forEach(ev=>el.dispatchEvent(new MouseEvent(ev,{bubbles:true,cancelable:true,view:window})));
 const tab=[...document.querySelectorAll('[role="tab"]')].find(t=>/Commentaires|Comments/.test(t.innerText)); if(tab) clic(tab);
 const b=document.querySelector('[data-e2e="comment-icon"]'); if(b) clic(b.closest('button')||b);
 return 'clic';
})()`;

const JS_COMS = `JSON.stringify({
 likes:(document.querySelector('[data-e2e="like-count"],[data-e2e="browse-like-count"]')||{}).innerText||'',
 coms:(document.querySelector('[data-e2e="comment-count"],[data-e2e="browse-comment-count"]')||{}).innerText||'',
 partages:(document.querySelector('[data-e2e="share-count"]')||{}).innerText||'',
 texte:((document.querySelector('[data-e2e="browse-video-desc"],[data-e2e="video-desc"]')||{}).innerText||document.title).replace(/\\s+/g,' ').slice(0,300),
 commentaires:[...document.querySelectorAll('[data-e2e="comment-level-1"]')].slice(0,15).map(c=>{let box=c; for(let i=0;i<5&&box.parentElement;i++){box=box.parentElement; if(box.querySelector('[data-e2e="comment-reply-1"]')) break;}
   const n=(box.innerText.match(/\\n(\\d[\\d.,]*\\s*[KM]?)\\n?/g)||[]).map(s=>s.trim()); return {texte:c.innerText.replace(/\\s+/g,' ').slice(0,250),likes:n.slice(-1)[0]||''};})
})`;

// ---------- étapes ----------
function fil(url, n, source) {
  ouvrir(url, 5);
  if (!attendre('[data-e2e="like-count"]', 15)) diag(source + ' pas de vidéo');
  const vus = {}; const out = [];
  let vides = 0;
  for (let i = 0; i < n * 1.4 && out.length < n; i++) {
    js(JS_MUET);
    progres(out.length / n, (source === 'pour toi' ? 'Pour toi ' : 'Abonnements ') + out.length + '/' + n);
    const r = js(JS_VIDEO_EN_COURS);
    if (r && r !== 'pub') {
      try {
        const v = JSON.parse(r); const cle = v.lien || (v.compte + '|' + v.texte.slice(0, 50));
        const valide = v.lien && /\/video\/\d+/.test(v.lien) && !/live/.test(v.lien);
        if (valide && !vus[cle]) { vus[cle] = 1; v.source = source; out.push(dater(v)); vides = 0; } else vides++;
      } catch (e) { vides++; }
    } else vides++;
    if (vides === 3 || vides === 8) diag(source + ' vide (' + r.slice(0, 80) + ')');
    if (vides > 12) { log(source + ' : bloqué, arrêt'); break; }
    const av = js(JS_SUIVANTE); if (i < 3) log(source + ' avance : ' + av);
    pause(1.3, 2);
  }
  log(source + ' : ' + out.length + ' vidéos dont ' + out.filter(frais).length + ' de moins de ' + ACTU_JOURS_MAX + ' jours');
  return out;
}

function recherches(liste, defilements) {
  const out = [];
  liste.forEach((ligne, iq) => {
    progres(iq / liste.length, 'Recherche ' + (iq + 1) + '/' + liste.length);
    const famille = /^famille\s*:/i.test(ligne);
    const evergreen = famille || /^evergreen\s*:/i.test(ligne);
    const q = ligne.replace(/^(evergreen|famille)\s*:\s*/i, '');
    ouvrirVite('https://www.tiktok.com/search/video?q=' + encodeURIComponent(q), SEL_RECHERCHE, 10);
    // l'actu demande plus de défilement, car on jette tout ce qui a plus de 2 jours
    defiler(SEL_RECHERCHE, evergreen ? defilements : defilements * 2);
    let l = []; try { l = JSON.parse(js(JS_RECHERCHE) || '[]'); } catch (e) {}
    l.forEach(dater);
    // pour les pépites : on garde de côté tout ce qui a moins d'une semaine (même ce que l'actu jette)
    l.forEach(v => { if (v.age_jours !== null && v.age_jours <= PEPITE_JOURS_MAX) (recherches.semaine = recherches.semaine || []).push(Object.assign({}, v, { source: 'recherche : ' + q })); });
    const gardees = evergreen ? l : l.filter(frais);
    gardees.forEach(v => { v.source = 'recherche : ' + q; v.type = evergreen ? 'evergreen' : 'actu'; if (famille || MOTS_FAMILLE.test(v.texte || '')) v.theme = 'famille'; out.push(v); });
    log('recherche ' + q + (famille ? ' (famille)' : evergreen ? ' (evergreen)' : ' (actu)') + ' : ' + l.length + ' trouvées, ' + gardees.length + ' gardées');
    pause(0.5, 1);
  });
  return out;
}

function profils(liste, defilements) {
  const out = {};
  liste.forEach((c, ic) => {
    progres(ic / liste.length, 'Compte ' + (ic + 1) + '/' + liste.length + ' (@' + c.replace(/^@/, '') + ')');
    c = c.replace(/^@/, '');
    let ok = false;
    for (const suffixe of (profils.bloques ? [] : ['', '?lang=fr', '?is_from_webapp=1&sender_device=pc'])) {
      ouvrir('https://www.tiktok.com/@' + c + suffixe, 4);
      if (attendre('[data-e2e="user-post-item"]', 12)) { ok = true; break; }
      log('profil ' + c + suffixe + ' : page vide (' + js('(document.documentElement.outerHTML||"").length') + ')');
    }
    if (!ok) {
      profils.bloques = true;
      // repli : la recherche TikTok, en ne gardant que les vidéos de ce compte
      ouvrirVite('https://www.tiktok.com/search/video?q=' + encodeURIComponent(c), SEL_RECHERCHE, 10);
      defiler(SEL_RECHERCHE, defilements + 1);
      let l = []; try { l = JSON.parse(js(JS_RECHERCHE) || '[]'); } catch (e) {}
      l = l.filter(v => (v.lien || '').indexOf('/@' + c + '/') > -1).map(v => dater({ vues: '', likes: v.likes, texte: v.texte, lien: v.lien, quand: v.quand }));
      out[c] = { abonnes: '', videos: l, via: 'recherche' };
      log('profil ' + c + ' via recherche : ' + l.length);
      pause(0.5, 1);
      return;
    }
    const vus = {};
    for (let i = 0; i <= defilements; i++) {
      let l = []; try { l = JSON.parse(js(JS_PROFIL) || '[]'); } catch (e) {}
      l.forEach(v => { if (v.lien && !vus[v.lien]) vus[v.lien] = v; });
      js('window.scrollBy(0, 2500)'); pause(1, 1.5);
    }
    out[c] = { abonnes: js(JS_ABONNES), videos: Object.values(vus).map(dater) };
    log('profil ' + c + ' : ' + out[c].videos.length);
    pause(0.5, 1);
  });
  memoireComptes(out);
  return out;
}

// ---------- mémoire des comptes : si TikTok bloque une page de profil, on garde les vidéos vues aux passages précédents ----------
function memoireComptes(out) {
  const f = DOSSIER + '/memoire-comptes.json';
  const mem = lireJSON(f, {});
  Object.keys(out).forEach(c => {
    const m = mem[c] || {};
    const vus = {};
    (out[c].videos || []).forEach(v => {
      if (!v.lien) return; vus[v.lien] = 1;
      const old = m[v.lien] || {};
      if (!v.vues && old.vues) v.vues = old.vues; // la recherche ne donne pas les vues : on reprend celles du profil
      m[v.lien] = { vues: v.vues || old.vues || '', likes: v.likes || old.likes || '', texte: v.texte || old.texte || '', lien: v.lien };
    });
    let ajoutees = 0;
    Object.keys(m).forEach(l => {
      const d = dater({ lien: l });
      if (d.age_jours === null || d.age_jours === undefined || d.age_jours > 30) { delete m[l]; return; }
      if (!vus[l]) { out[c].videos.push(dater(Object.assign({}, m[l], { depuis_memoire: true }))); ajoutees++; }
    });
    mem[c] = m;
    if (ajoutees) log('mémoire @' + c + ' : ' + ajoutees + ' vidéos reprises des passages précédents');
  });
  ecrire(f, JSON.stringify(mem));
}

function commentaires(lien) {
  // TikTok renvoie parfois une page blanche dans Safari : on recharge jusqu'à 2 fois
  for (let essai = 0; essai < 3; essai++) {
    ouvrir(lien + (essai === 1 ? '?lang=fr' : essai === 2 ? '?is_from_webapp=1' : ''), 4 + essai * 2);
    if (compte('[data-e2e]') > 0) break;
    log('vidéo vide, nouvel essai ' + (essai + 1) + ' : ' + lien);
  }
  if (!attendre('[data-e2e="comment-level-1"]', 6)) {
    log('commentaires : clic ' + js(JS_OUVRIR_COMS));
    if (!attendre('[data-e2e="comment-level-1"]', 8) && !commentaires.diag) { commentaires.diag = 1; diag('commentaires'); }
  }
  try { const r = JSON.parse(js(JS_COMS) || '{}'); r.lien = lien; return r; } catch (e) { return { lien: lien, commentaires: [] }; }
}

// ---------- commentaires rapides : demandés directement à TikTok depuis la page, sans ouvrir la vidéo ----------
// (si TikTok refuse, on repasse à l'ancienne méthode, plus lente)
const SEL_RECHERCHE = '[data-e2e="search_video-item"]';
function jsApiComs(id) {
  return `(function(){try{const x=new XMLHttpRequest();x.open('GET','/api/comment/list/?aid=1988&app_language=fr&count=50&cursor=0&aweme_id=${id}',false);x.send();
 if(x.status!==200) return JSON.stringify({erreur:'statut '+x.status});
 if(!x.responseText) return JSON.stringify({erreur:'réponse vide'});
 const d=JSON.parse(x.responseText);
 return JSON.stringify({total:d.total||0,commentaires:(d.comments||[]).map(c=>({texte:(c.text||'').replace(/\\s+/g,' ').slice(0,250),likes:c.digg_count||0,reponses:c.reply_comment_total||0}))});
}catch(e){return JSON.stringify({erreur:String(e).slice(0,100)});}})()`;
}
// nombre total de commentaires d'une vidéo, demandé directement à TikTok (null si impossible)
function totalComsRapide(lien) {
  const m = /\/video\/(\d+)/.exec(lien || '');
  if (!m || commentairesRapides.refus) return null;
  let r = {}; try { r = JSON.parse(js(jsApiComs(m[1]).replace('count=50', 'count=1')) || '{}'); } catch (e) { return null; }
  if (r.erreur) { log('total commentaires impossible (' + r.erreur + ')'); return null; }
  return r.total || 0;
}

// ---------- PÉPITES : peu de likes mais beaucoup de commentaires = un débat qui démarre ----------
const PEPITE_MIN_COMS = 100;      // au moins 100 commentaires
const PEPITE_MAX_LIKES = 50000;   // encore « petite » vidéo
const PEPITE_JOURS_MAX = 7;     // une pépite peut dater d'une semaine
const PEPITE_RATIO = 0.08;        // 8 commentaires pour 100 likes ou plus (une vidéo normale tourne autour de 1 à 3)
const PEPITE_VERIF_MAX = 30;      // nombre max de vidéos dont on demande le total de commentaires
function pepites(videos, nMax) {
  const vus = {}; const cand = [];
  videos.forEach(v => {
    if (!v.lien || vus[v.lien]) return; vus[v.lien] = 1;
    const likes = nombre(v.likes);
    if (!likes || likes >= PEPITE_MAX_LIKES || v.age_jours === null || v.age_jours === undefined || v.age_jours > PEPITE_JOURS_MAX) return;
    cand.push(v);
  });
  // on vérifie d'abord celles dont on connaît déjà les commentaires, puis les plus likées
  cand.sort((a, b) => (b.coms ? 1 : 0) - (a.coms ? 1 : 0) || nombre(b.likes) - nombre(a.likes));
  let demandes = 0; const out = [];
  cand.forEach(v => {
    let coms = nombre(v.coms);
    if (!v.coms && demandes < PEPITE_VERIF_MAX) { demandes++; const t = totalComsRapide(v.lien); if (t !== null) { coms = t; v.coms = String(t); } pause(0.2, 0.5); }
    const ratio = coms / nombre(v.likes);
    if (coms >= PEPITE_MIN_COMS && ratio >= PEPITE_RATIO) { v.ratio_commentaires = Math.round(ratio * 100) + ' commentaires pour 100 likes'; v.ratio = ratio; out.push(v); }
  });
  out.sort((a, b) => b.ratio - a.ratio);
  log('pépites : ' + cand.length + ' vidéos récentes à moins de ' + PEPITE_MAX_LIKES + ' likes, ' + demandes + ' totaux demandés, ' + out.length + ' pépites');
  return out.slice(0, nMax);
}

function commentairesRapides(lien) {
  const m = /\/video\/(\d+)/.exec(lien || '');
  if (m && !commentairesRapides.refus) {
    if (!/tiktok\.com/.test(js('location.hostname'))) ouvrirVite('https://www.tiktok.com/', 'body', 5);
    let r = {}; try { r = JSON.parse(js(jsApiComs(m[1])) || '{}'); } catch (e) { r = { erreur: 'lecture' }; }
    if (r.commentaires && r.commentaires.length) {
      r.commentaires.sort((a, b) => b.likes - a.likes);
      pause(0.3, 0.8);
      return { lien: lien, total_commentaires: r.total, commentaires: r.commentaires.slice(0, 20), methode: 'rapide' };
    }
    log('commentaires rapides impossibles (' + (r.erreur || '0 commentaire') + ') : ' + lien);
    if (r.erreur) { commentairesRapides.echecs = (commentairesRapides.echecs || 0) + 1; if (commentairesRapides.echecs >= 2) { commentairesRapides.refus = true; log('→ TikTok refuse la méthode rapide, retour à la méthode lente'); } }
    if (!r.erreur) return { lien: lien, total_commentaires: r.total || 0, commentaires: [], methode: 'rapide' };
  }
  const c = commentaires(lien); c.methode = 'lente'; pause(1.5, 3); return c;
}

// ---------- programme ----------
// ---------- fin bien visible : son, programme au premier plan, fichier montré, fenêtre qui reste jusqu'au clic ----------
// ---------- analyse du compte AJ+ français : ce qui cartonne et ce qui fait un flop ----------
function analyseAJ(infos, nom) {
  nom = nom || 'ajplusfrancais';
  const tout = ((infos && infos.videos) || []).filter(v => v.lien);
  // une seule mesure à la fois (jamais des vues mélangées avec des likes)
  const avecVues = tout.filter(v => nombre(v.vues) > 0);
  const unite = avecVues.length >= 5 ? 'vues' : 'likes';
  const mesure = v => unite === 'vues' ? nombre(v.vues) : nombre(v.likes);
  let vids = unite === 'vues' ? avecVues : tout.filter(v => nombre(v.likes) > 0);
  // la « normale » se calcule sur le dernier mois (la recherche ramène parfois des vidéos de 2024)
  const dernierMois = vids.filter(v => v.age_jours !== null && v.age_jours !== undefined && v.age_jours <= 30);
  if (dernierMois.length >= 5) vids = dernierMois;
  const valeurs = vids.map(mesure).filter(x => x > 0).sort((a, b) => a - b);
  if (!valeurs.length) { log('analyse AJ+ : aucune vidéo lue'); return { erreur: 'compte AJ+ français pas lu cette fois', videos: [] }; }
  const mediane = valeurs[Math.floor(valeurs.length / 2)];
  const fiche = v => ({ [unite]: mesure(v), fois_la_normale: Math.round(mesure(v) / mediane * 10) / 10, texte: v.texte, date_video: v.date_video, lien: v.lien });
  const tries = vids.filter(v => mesure(v) > 0).sort((a, b) => mesure(b) - mesure(a));
  const r = {
    compte: '@' + nom, abonnes: (infos && infos.abonnes) || '', mesure: unite, videos_analysees: tries.length, mediane: mediane,
    tops: tries.filter(v => mesure(v) >= mediane * 1.5).slice(0, 6).map(fiche),
    flops: tries.filter(v => mesure(v) <= mediane * 0.6).slice(-6).reverse().map(fiche),
    // ce qui cartonne cette semaine (pour repérer un sujet avant qu'il arrive en France)
    tops_recents: tries.filter(v => mesure(v) >= mediane * 1.5 && v.age_jours !== null && v.age_jours !== undefined && v.age_jours <= 7).slice(0, 5).map(fiche)
  };
  log('analyse @' + nom + ' : ' + tries.length + ' vidéos, médiane ' + mediane + ' ' + unite + ', ' + r.tops.length + ' tops, ' + r.flops.length + ' flops');
  return r;
}

// ---------- le réseau AJ+ / Al Jazeera, analysé à chaque veille ----------
const RESEAU_AJ = ['ajplusespanol', 'ajplus', 'ajplusarabi', 'aljazeera', 'aljazeeraenglish'];
function analyseReseau(defilements) {
  const infos = profils(RESEAU_AJ, defilements);
  return RESEAU_AJ.map(c => analyseAJ(infos[c], c));
}

function finir(resume, fichier, titreCourt) {
  log('Terminé : ' + resume.replace(/\n+/g, ' '));
  try { app.doShellScript('afplay /System/Library/Sounds/Glass.aiff > /dev/null 2>&1 &'); } catch (e) {}
  try { app.displayNotification(titreCourt + ' Fichier dans Téléchargements > Veille TikTok.', { withTitle: TITRE, soundName: 'Glass' }); } catch (e) {}
  try { app.doShellScript('open -R ' + JSON.stringify(fichier)); } catch (e) {}
  // la fenêtre revient toutes les 100 s (sinon macOS la coupe avec l'erreur -1712), pendant 1 h max, jusqu'à ce que tu cliques OK
  for (let i = 0; i < 36; i++) {
    try { app.activate(); } catch (e) {}
    let r = null;
    try { r = app.displayDialog('✅ ' + resume, { buttons: ['OK'], defaultButton: 'OK', withTitle: '✅ ' + titreCourt + ' · ' + TITRE, givingUpAfter: 100 }); } catch (e) { break; }
    if (!r || !r.gaveUp) break;
  }
}

// ---------- mode « Sujet précis » : toutes dates, les plus likées d'abord, puis élargi aux hashtags du sujet ----------
// hashtags trop vagues : jamais utilisés pour élargir
const TAGS_BANALS = /^(fyp.*|foryou.*|pourtoi.*|viral.*|tiktok.*|trend.*|xyz.*|fy|fyy|explore.*|capcut|humour|humor|drole|droles|funny|france|francais|français|french|actu|actualite|actualité|actualites|news|info|infos|pov|storytime|blowup|parati|duo|stitch|greenscreen|video|vidéo|abonnetoi|pourvous|algorithme|algo)$/i;
const ELARGIR = 5;     // nombre de hashtags ajoutés en 2e tour
const N_COMS_SUJET = 15; // vidéos dont on lit les commentaires

function chercherSujet(q, etiquette, vus, videos, defilements) {
  ouvrirVite('https://www.tiktok.com/search/video?q=' + encodeURIComponent(q), SEL_RECHERCHE, 10);
  defiler(SEL_RECHERCHE, defilements);
  let l = []; try { l = JSON.parse(js(JS_RECHERCHE) || '[]'); } catch (e) {}
  let n = 0;
  l.forEach(v => { if (v.lien && !vus[v.lien]) { vus[v.lien] = 1; v.source = etiquette + q; videos.push(dater(v)); n++; } });
  log('sujet « ' + q + ' » : ' + l.length + ' trouvées, ' + n + ' nouvelles');
  pause(0.5, 1);
  return n;
}

function hashtagsDuSujet(videos, requetes) {
  const deja = requetes.map(x => x.toLowerCase().replace(/^#/, ''));
  const compte = {};
  videos.forEach(v => {
    const dansCetteVideo = {};
    ((v.texte || '').match(/#[^\s#]+/g) || []).forEach(h => {
      const t = h.slice(1).toLowerCase().replace(/[.,!?;:…'"()«»]+$/, '');
      if (t.length < 3 || TAGS_BANALS.test(t) || dansCetteVideo[t] || deja.indexOf(t) > -1) return;
      dansCetteVideo[t] = 1; compte[t] = (compte[t] || 0) + 1;
    });
  });
  // un hashtag doit revenir dans au moins 2 vidéos différentes
  const tags = Object.keys(compte).filter(t => compte[t] >= 2).sort((a, b) => compte[b] - compte[a]).slice(0, ELARGIR);
  log('hashtags trouvés : ' + JSON.stringify(compte).slice(0, 400) + ' → gardés : ' + tags.join(', '));
  return tags;
}

function sujetPrecis(requetes, debut) {
  const vus = {}; const videos = [];
  // 1er tour : tes recherches, en défilant plus loin qu'avant
  phase(0, 25);
  requetes.forEach((q, i) => {
    progres(i / requetes.length, 'Recherche ' + (i + 1) + '/' + requetes.length + ' : ' + q);
    chercherSujet(q, 'sujet : ', vus, videos, 6);
  });
  const premierTour = videos.length;
  // 2e tour : les hashtags qui reviennent dans les vidéos trouvées
  const tags = hashtagsDuSujet(videos, requetes);
  phase(25, 15);
  tags.forEach((t, i) => {
    progres(i / tags.length, 'Élargissement ' + (i + 1) + '/' + tags.length + ' : #' + t);
    chercherSujet('#' + t, 'élargi : ', vus, videos, 4);
  });
  videos.sort((a, b) => nombre(b.likes) - nombre(a.likes));
  const top = videos.slice(0, N_COMS_SUJET);
  phase(40, 60);
  const coms = [];
  top.forEach((v, i) => {
    progres(i / Math.max(1, top.length), 'Commentaires ' + (i + 1) + '/' + top.length);
    const c = commentairesRapides(v.lien); c.source = v.source; c.date_video = v.date_video; c.compte = v.compte; c.likes_video = v.likes; c.texte = c.texte || v.texte; coms.push(c);
  });
  // retour sur le compte AJ+ français pour la branche « potentiel AJ+ »
  progres(1, 'Analyse du compte AJ+ français');
  const aj = analyseAJ(profils(['ajplusfrancais'], 2)['ajplusfrancais']);
  const stamp = debut.toISOString().slice(0, 16).replace('T', '-').replace(':', '');
  const slug = requetes[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 30);
  const fichier = DOSSIER + '/sujet-' + slug + '-' + stamp + '.json';
  ecrire(fichier, JSON.stringify({ consignes_pour_l_ia: CONSIGNES_SUJET, version: VERSION, mode: 'sujet', date: debut.toISOString(), recherches: requetes, analyse_ajplus: aj, hashtags_elargis: tags.map(t => '#' + t), videos: videos, commentaires: coms }, null, 1));
  try { safari.windows.byId(fenetreId).close(); } catch (e) {}
  const minutes = Math.round((new Date() - debut) / 60000);
  const resume = 'Sujet terminé en ' + minutes + ' min : ' + videos.length + ' vidéos trouvées (dont ' + (videos.length - premierTour) + ' grâce aux hashtags' + (tags.length ? ' ' + tags.map(t => '#' + t).join(' ') : '') + '), commentaires de ' + coms.length + ' vidéos.\n\nFichier : Téléchargements > Veille TikTok > ' + fichier.split('/').pop() + '\nDis à Claude « analyse le sujet ».';
  finir(resume, fichier, 'SUJET TERMINÉ');
}

// ---------- VEILLE ÉCLAIR : repérer les pépites avant tout le monde ----------
// recherches courtes (modifiables dans Téléchargements > Veille TikTok > recherches-eclair.txt)
const RECHERCHES_ECLAIR = ['polémique', 'polémique cnews', 'cnews', 'tendance actu', 'buzz france', 'halal', 'musulmans france', 'racisme', 'extrême droite', 'violences policières', 'immigration'];
// comptes « sentinelles » qui reprennent les polémiques en premier (modifiables dans sentinelles.txt)
const SENTINELLES = ['flashinfosoff'];
// ADN d'AJ+ français : ce qui cartonne chez eux
const ADN_AJ = /(islam|musulman|halal|voile|hijab|abaya|mosqu[ée]e|ramadan|a[iï]d\b|cnews|praud|zemmour|bardella|le pen|\brn\b|reconqu[êe]te|extr[êe]me[- ]droite|ultra ?droite|facho|racis|discrimin|police|policier|bavure|faci[eè]s|immigr|migrant|sans[- ]papiers|titre de s[ée]jour|naturalisation|retailleau|banlieue|quartiers?\b|gaza|palestin|isra[ëe]l|colonis|double standard|deux poids|arabe|\bnoirs?\b|africain|maghr[ée]bin|alg[ée]ri|maroc|s[ée]n[ée]gal|comor)/i;
// collage (stitch) : « #collage avec @compte » dans la description = quelqu'un réagit à la vidéo de @compte
const RE_COLLAGE = /#(collage|stitch|duo)\s+(avec|with)\s+@([\w.]+)/i;
// comptes officiels de politiques : leurs commentaires sont des guerres de partis, pas des pépites (modifiables dans comptes-ignores.txt)
const COMPTES_IGNORES = ['nathaliearthaud', 'fhollandeofficiel', 'jlmelenchon'];
const ECLAIR_VITE = 300;          // 300 likes par heure ou plus = ça accélère
const ECLAIR_MAX_LIKES = 200000;  // au-dessus, le sujet a déjà explosé
const ECLAIR_VERIF_MAX = 40;      // vidéos dont on demande le total de commentaires
// ---------- sujets déjà traités par AJ+ français : on ne les propose pas ----------
const MOTS_VIDES = new Set(('ajplusfrancais ajplusfrançais ajplus france francais français française vidéo video cette comme apres après avant aussi encore toujours depuis entre contre leurs notre votre faire avoir etait était etaient étaient quand alors plus moins tres très tout tous toutes toute meme même sont dans avec pour mais elle elles nous vous ils des les une sur par pas qui que quoi dont ont ete été fait dit ainsi chez selon sans sous deux trois jour jours ans annee année cree créé original son avec cela ceci celle celui ceux leur peut veut faut voici voila voilà sinformersurtiktok fyp foryou pourtoi viral actu actualite actualité news info infos polemique polémique tiktok trend trending abonne abonnez').split(' '));
// mots trop larges pour dire que deux vidéos parlent du MÊME sujet (« extrême droite », « musulmans »…)
const MOTS_LARGES = new Set('extre droit gauch musul islam polic racis franc gaza israe pales immig imagi femme homme enfan jeune monde parle pourq quand avoir faire apres encor toujo contr dange debat polit elect vote voter pays ville gouve minis presi parti'.split(' '));
function motsCles(t) {
  const propre = String(t || '').replace(/créé par .*$/i, '').replace(/#\S*(fyp|pourtoi|foryou|ajplus)\S*/gi, '')
    .toLowerCase().replace(/0/g, 'o').replace(/3/g, 'e').replace(/!/g, 'i').replace(/€/g, 'e').replace(/@/g, 'a')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');
  // on compare le début des mots (« filmé » = « filment ») et on enlève les mots trop larges
  return new Set(propre.split(/[^a-z0-9]+/).filter(m => m.length >= 4 && !MOTS_VIDES.has(m)).map(m => m.slice(0, 5)).filter(m => !MOTS_LARGES.has(m)));
}
// renvoie le texte de la vidéo AJ+ qui a déjà traité ce sujet, sinon ''
function dejaFaitParAJ(v, sujetsAJ) {
  if (/^@?ajplusfran/i.test(v.compte || '') || /@ajplusfrancais\//.test(v.lien || '')) return 'vidéo d\'AJ+ français';
  const m = motsCles(v.texte);
  if (m.size < 2) return '';
  for (const aj of sujetsAJ) {
    let communs = 0; aj.mots.forEach(x => { if (m.has(x)) communs++; });
    if (communs >= 3 || (communs >= 2 && Math.min(m.size, aj.mots.size) <= 5)) return aj.texte;
  }
  return '';
}
function sujetsAJ(infos) {
  return ((infos && infos.videos) || []).filter(v => v.age_jours !== null && v.age_jours !== undefined && v.age_jours <= 10)
    .map(v => ({ texte: (v.texte || '').replace(/créé par .*$/i, '').slice(0, 120), mots: motsCles(v.texte) }));
}

// ADN AJ+ sans compter le nom du compte lui-même (CNEWS qui parle d'impôts n'est pas un sujet CNews)
function adnAJ(v) {
  const nom = String(v.compte || '').toLowerCase().replace(/[^a-z]/g, '');
  let t = String(v.texte || '');
  if (nom.length >= 3) t = t.replace(new RegExp(nom, 'ig'), '');
  return ADN_AJ.test(t);
}
function enFrancais(t) { return /[éèêàùç]/i.test(t || '') || /\b(le|la|les|des|une|est|pour|pas|qui|avec|dans|sur|ça|c'est|on|il|elle)\b/i.test(t || ''); }
function lireJSON(chemin, defaut) {
  try { const ns = $.NSString.stringWithContentsOfFileEncodingError(chemin, $.NSUTF8StringEncoding, null); return ns && !ns.isNil() ? JSON.parse(ns.js) : defaut; } catch (e) { return defaut; }
}

function eclair(debut) {
  const vus = {}; const videos = [];
  const liste = lireListe('recherches-eclair.txt', RECHERCHES_ECLAIR);
  const sentinelles = lireListe('sentinelles.txt', SENTINELLES);
  phase(0, 40);
  liste.forEach((q, i) => { progres(i / liste.length, 'Éclair ' + (i + 1) + '/' + liste.length + ' : ' + q); chercherSujet(q, 'éclair : ', vus, videos, 1); });
  phase(40, 15);
  const sent = profils(sentinelles, 1);
  progres(0.5, 'Réseau AJ+ et Al Jazeera');
  const reseau = analyseReseau(1);
  Object.keys(sent).forEach(c => (sent[c].videos || []).forEach(v => { if (v.lien && !vus[v.lien]) { vus[v.lien] = 1; v.source = 'sentinelle : @' + c; v.compte = v.compte || c; videos.push(v); } }));
  // sujets déjà faits par AJ+ français ces 10 derniers jours : exclus du rapport
  progres(1, 'Sujets déjà faits par AJ+');
  const dejaAJ = sujetsAJ(profils(['ajplusfrancais'], 1)['ajplusfrancais']);
  const dejaTraites = [];
  const ignores = lireListe('comptes-ignores.txt', COMPTES_IGNORES).map(x => x.toLowerCase().replace(/^@/, ''));
  const poignee = v => ((/\/@([^/]+)\/video/.exec(v.lien || '') || [])[1] || '').toLowerCase();
  const recentes = videos.filter(v => v.age_jours !== null && v.age_jours !== undefined && v.age_jours <= PEPITE_JOURS_MAX && enFrancais(v.texte) && ignores.indexOf(poignee(v)) < 0)
    .filter(v => { const d = dejaFaitParAJ(v, dejaAJ); if (d) { dejaTraites.push({ texte: (v.texte || '').slice(0, 100), deja_fait_par_aj: d, lien: v.lien }); return false; } return true; });
  log('déjà traités par AJ+ : ' + dejaTraites.length + ' vidéos écartées (sur ' + dejaAJ.length + ' vidéos AJ+ lues)');
  // COLLAGES : qui se fait coller, et combien de fois
  const colles = {};
  videos.forEach(v => {
    const m = RE_COLLAGE.exec(v.texte || ''); if (!m) return;
    if (v.age_jours !== null && v.age_jours !== undefined && v.age_jours > 3) return; // seulement les collages récents
    const cible = m[3].toLowerCase(); v.collage_de = '@' + cible;
    (colles[cible] = colles[cible] || []).push({ par: v.compte, texte: (v.texte || '').slice(0, 150), lien: v.lien, date_video: v.date_video });
  });
  recentes.forEach(v => {
    v.adn_aj = adnAJ(v);
    v.nb_collages = (colles[String(v.compte || '').replace(/^@/, '').toLowerCase()] || []).length;
  });
  log('collages : ' + Object.keys(colles).map(c => '@' + c + ' ×' + colles[c].length).join(', '));
  // d'abord l'ADN AJ+, puis les plus récentes
  recentes.sort((a, b) => (b.adn_aj ? 1 : 0) - (a.adn_aj ? 1 : 0) || a.age_jours - b.age_jours);
  const fichierHist = DOSSIER + '/historique.json';
  const hist = lireJSON(fichierHist, {});
  const maintenant = Date.now();
  phase(55, 30);
  let demandes = 0; let dejaVues = 0;
  recentes.forEach((v, i) => {
    progres(i / Math.max(1, recentes.length), 'Vitesse et commentaires ' + (i + 1) + '/' + recentes.length);
    const likes = nombre(v.likes), vues = nombre(v.vues);
    if (!v.coms && demandes < ECLAIR_VERIF_MAX) { demandes++; const t = totalComsRapide(v.lien); if (t !== null) v.coms = String(t); pause(0.2, 0.4); }
    const coms = nombre(v.coms);
    // on compare au dernier passage d'il y a au moins 1 h où les likes étaient connus
    let avant = null; const histo = hist[v.lien] || [];
    for (let k = histo.length - 1; k >= 0; k--) { if (maintenant - histo[k].t >= 3600000 && histo[k].likes > 0) { avant = histo[k]; break; } }
    const hAvant = avant ? (maintenant - avant.t) / 3600000 : 0;
    if (avant) {
      dejaVues++;
      const h = hAvant;
      v.depuis_le_passage_precedent = Math.round(h * 10) / 10 + ' h';
      if (likes && avant.likes) v.likes_par_heure = Math.round((likes - avant.likes) / h);
      if (coms && avant.coms) v.coms_par_heure = Math.round((coms - avant.coms) / h);
      if (vues && avant.vues) v.vues_par_heure = Math.round((vues - avant.vues) / h);
    }
    v.likes_par_heure_moyenne = Math.round(likes / Math.max(0.5, v.age_jours * 24));
    v.ratio = likes && coms ? Math.round(coms / likes * 1000) / 10 : 0; // commentaires pour 100 likes
    const vite = v.likes_par_heure !== undefined ? v.likes_par_heure >= ECLAIR_VITE : (v.age_jours <= 1 && v.likes_par_heure_moyenne >= ECLAIR_VITE);
    const debat = coms >= PEPITE_MIN_COMS && v.ratio >= PEPITE_RATIO * 100 && v.age_jours <= 1.5; // un vieux débat qui ne bouge plus n'est pas une pépite
    v.score = Math.round((coms >= 50 ? v.ratio * Math.log10(10 + coms) : 0) + v.nb_collages * 15 + (v.collage_de ? 10 : 0) + (v.likes_par_heure !== undefined ? Math.max(0, v.likes_par_heure) : v.likes_par_heure_moyenne) / 50 + (v.adn_aj ? 30 : 0));
    v.alerte = v.adn_aj && (vite || debat || v.nb_collages >= 1 || !!v.collage_de) && likes < ECLAIR_MAX_LIKES;
    hist[v.lien] = (hist[v.lien] || []).concat([{ t: maintenant, likes: likes, coms: coms, vues: vues }]).slice(-12);
  });
  // on oublie ce qui n'a pas été revu depuis 8 jours
  Object.keys(hist).forEach(k => { const l = hist[k]; if (!l.length || maintenant - l[l.length - 1].t > 8 * 86400000) delete hist[k]; });
  ecrire(fichierHist, JSON.stringify(hist));
  const fiche = v => ({ score: v.score, likes: v.likes, vues: v.vues, commentaires: v.coms, ratio: v.ratio, likes_par_heure: v.likes_par_heure, coms_par_heure: v.coms_par_heure, vues_par_heure: v.vues_par_heure, depuis_le_passage_precedent: v.depuis_le_passage_precedent, likes_par_heure_moyenne: v.likes_par_heure_moyenne, adn_aj: v.adn_aj, nb_collages: v.nb_collages, collage_de: v.collage_de, date_video: v.date_video, age_jours: v.age_jours, compte: v.compte, texte: v.texte, source: v.source, lien: v.lien });
  const alertes = recentes.filter(v => v.alerte).sort((a, b) => b.score - a.score);
  const aSurveiller = recentes.filter(v => !v.alerte).sort((a, b) => b.score - a.score).slice(0, 15);
  phase(85, 15);
  const coms = [];
  alertes.slice(0, 6).forEach((v, i) => { progres(i / 6, 'Commentaires des alertes ' + (i + 1)); const c = commentairesRapides(v.lien); c.texte = v.texte; coms.push(c); });
  log('éclair : ' + videos.length + ' vidéos, ' + dejaVues + ' déjà vues au passage précédent, ' + recentes.length + ' récentes, ' + demandes + ' totaux demandés, ' + alertes.length + ' alertes, historique ' + Object.keys(hist).length);
  const stamp = debut.toISOString().slice(0, 16).replace('T', '-').replace(':', '');
  const resumeNom = alertes.length ? (alertes[0].texte || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-+$/, '') : 'rien-de-chaud';
  const fichier = DOSSIER + '/eclair-' + resumeNom + '-' + stamp + '.json';
  ecrire(fichier, JSON.stringify({ consignes_pour_l_ia: CONSIGNES_ECLAIR, version: VERSION, mode: 'éclair', date: debut.toISOString(), alertes: alertes.map(fiche), reseau_aj: reseau, comptes_colles: Object.keys(colles).sort((a, b) => colles[b].length - colles[a].length).map(c => ({ compte: '@' + c, nb_collages: colles[c].length, collages: colles[c].slice(0, 5) })), a_surveiller: aSurveiller.map(fiche), deja_traite_par_aj: dejaTraites.slice(0, 15), commentaires_des_alertes: coms }, null, 1));
  try { safari.windows.byId(fenetreId).close(); } catch (e) {}
  const minutes = Math.round((new Date() - debut) / 60000);
  const premier = !dejaVues ? '\n\n(Aucun passage d\'il y a plus d\'1 h : la vitesse sera mesurée au prochain passage, au moins 1 h après celui-ci.)' : '';
  const resume = (alertes.length ? '🔥 ' + alertes.length + ' ALERTE(S) :\n' + alertes.slice(0, 3).map(v => '• ' + (v.texte || '').slice(0, 90)).join('\n') : 'Rien de chaud pour l\'instant.') +
    '\n\nÉclair terminé en ' + minutes + ' min : ' + recentes.length + ' vidéos récentes analysées.' + premier + '\n\nFichier : Téléchargements > Veille TikTok > ' + fichier.split('/').pop() + '\nDis à Claude « analyse l\'éclair ».';
  finir(resume, fichier, alertes.length ? '🔥 ' + alertes.length + ' ALERTE(S)' : 'ÉCLAIR TERMINÉ');
}

function principal() {
  // lancé directement (Dock, Spotlight) sans passer par la vraie app ? on relance la vraie app, qui fait la mise à jour
  try {
    const base = $.NSHomeDirectory().js + '/Library/Application Support/Veille TikTok';
    const lire = f => { const ns = $.NSString.stringWithContentsOfFileEncodingError(base + '/' + f, $.NSUTF8StringEncoding, null); return ns && !ns.isNil() ? ns.js.trim() : ''; };
    const chemin = lire('chemin.txt'); const lance = Number(lire('lance.txt')) || 0;
    if (chemin && Date.now() / 1000 - lance > 60) {
      app.doShellScript('(sleep 2; /usr/bin/open ' + JSON.stringify(chemin) + ') > /dev/null 2>&1 &');
      return;
    }
  } catch (e) {}
  app.doShellScript('mkdir -p ' + JSON.stringify(DOSSIER));
  // macOS coupe une fenêtre restée ouverte plus de 2 min (erreur -1712) : on la ferme proprement avant
  let choix = 'Annuler';
  const MODES = ['Veille éclair : pépites avant tout le monde (environ 3 min)', 'Veille complète (environ 10 min)', 'Test rapide (environ 2 min)', 'Sujet précis (recherches + vidéos proches + commentaires, environ 4 min)'];
  const NOMS = ['Éclair', 'Veille complète', 'Test rapide', 'Sujet précis'];
  try {
    const r = app.chooseFromList(MODES, { withTitle: TITRE, withPrompt: 'Version ' + VERSION + ' · compte « le roi du nord » dans Safari.\nLaisse la fenêtre Safari tranquille pendant la veille.\n\nQue veux-tu faire ?', defaultItems: [MODES[0]], okButtonName: 'Lancer', cancelButtonName: 'Annuler' });
    if (r && r.length) choix = NOMS[MODES.indexOf(r[0])] || 'Annuler';
  } catch (e) { choix = 'Annuler'; }
  if (choix === 'Annuler') return;
  // garde-fous : TikTok bloque si on revient trop souvent
  const lireNombre = f => { try { const ns = $.NSString.stringWithContentsOfFileEncodingError(DOSSIER + '/' + f, $.NSUTF8StringEncoding, null); return ns && !ns.isNil() ? Number(ns.js.trim()) || 0 : 0; } catch (e) { return 0; } };
  const hBloque = (Date.now() - lireNombre('bloque.txt')) / 3600000;
  const minDerniere = (Date.now() - lireNombre('derniere-veille.txt')) / 60000;
  let alerte = '';
  if (hBloque < 24) alerte = 'TikTok a bloqué le robot il y a ' + Math.round(hBloque) + ' h (« Access Denied »).\nMieux vaut attendre encore ' + Math.ceil(24 - hBloque) + ' h, sinon le blocage risque de durer plus longtemps.';
  else if (minDerniere < 60) alerte = 'La dernière veille date d\'il y a ' + Math.round(minDerniere) + ' min.\nAttends au moins 1 h entre deux veilles, sinon TikTok bloque le robot.';
  if (alerte) {
    try {
      const r = app.displayDialog(alerte, { buttons: ['Lancer quand même', 'Annuler'], defaultButton: 'Annuler', cancelButton: 'Annuler', withTitle: TITRE, withIcon: 'caution', givingUpAfter: 100 });
      if (r.buttonReturned !== 'Lancer quand même' || r.gaveUp) return;
    } catch (e) { return; }
  }
  let requetesSujet = [];
  if (choix === 'Sujet précis') {
    let defaut = '';
    try { const ns = $.NSString.stringWithContentsOfFileEncodingError(DOSSIER + '/sujet.txt', $.NSUTF8StringEncoding, null); if (ns && !ns.isNil()) defaut = ns.js.trim(); } catch (e) {}
    try {
      const rep = app.displayDialog('Tape une ou plusieurs recherches TikTok, séparées par des virgules :', { defaultAnswer: defaut, buttons: ['Annuler', 'Lancer'], defaultButton: 'Lancer', withTitle: TITRE, givingUpAfter: 100 });
      if (rep.buttonReturned !== 'Lancer' || rep.gaveUp) return;
      requetesSujet = rep.textReturned.split(',').map(x => x.trim()).filter(x => x);
      ecrire(DOSSIER + '/sujet.txt', requetesSujet.join(', '));
    } catch (e) { return; }
    if (!requetesSujet.length) return;
  }
  const complet = choix === 'Veille complète';
  const N_FIL = complet ? 30 : 10; // le « Pour toi » de « le roi du nord » est surtout étranger : 30 suffisent
  const N_COMS_AJ = complet ? 10 : 3;
  const N_COMS_AUTRES = complet ? 12 : 3;
  const base = lireListe('recherches.txt', RECHERCHES).slice(0, complet ? 99 : 2);
  const dejaListe = base.map(x => x.replace(/^(evergreen|famille)\s*:\s*/i, '').toLowerCase());
  const recherchesListe = base.concat(RECHERCHES_FAMILLE.filter(x => dejaListe.indexOf(x.replace(/^famille\s*:\s*/i, '').toLowerCase()) < 0).slice(0, complet ? 99 : 1));
  const CORRIGES = { streetpress: 'streetpress_', brut: 'brutofficiel', mediapart: 'mediapartfr' };
  const comptesListe = lireListe('comptes.txt', COMPTES).map(c => CORRIGES[c.toLowerCase()] || c).slice(0, complet ? 999 : 1);

  safari.activate();
  safari.Document().make();
  delay(1);
  fenetreId = safari.windows[0].id();
  try { safari.windows.byId(fenetreId).bounds = { x: 40, y: 40, width: 1500, height: 950 }; } catch (e) {}

  ouvrir('https://www.tiktok.com/', 3);
  if (js('1+1') !== '2') {
    app.displayDialog("Safari bloque le programme.\n\nDans Safari : menu Réglages > Avancées > coche « Afficher les fonctionnalités pour les développeurs web ».\nPuis menu Développement > coche « Autoriser JavaScript depuis les événements Apple ».\n\nEnsuite relance la veille.", { buttons: ['OK'], withTitle: TITRE });
    return;
  }
  const debut = new Date();
  ecrire(DOSSIER + '/derniere-veille.txt', String(Date.now()));
  PROG.debut = Date.now();
  log('=== ' + TITRE + ' === ' + choix);
  if (choix === 'Sujet précis') { sujetPrecis(requetesSujet, debut); return; }
  if (choix === 'Éclair') { eclair(debut); return; }
  app.displayNotification('Je regarde ton « Pour toi »…', { withTitle: TITRE });
  phase(0, 25);
  const pourToi = fil('https://www.tiktok.com/foryou', N_FIL, 'pour toi');
  app.displayNotification('Je regarde ton fil « Abonnements »…', { withTitle: TITRE });
  phase(25, 25);
  const abonnements = fil('https://www.tiktok.com/following', N_FIL, 'abonnements');
  app.displayNotification('Je fais les recherches…', { withTitle: TITRE });
  phase(50, 12);
  const resultats = recherches(recherchesListe, complet ? 2 : 1);
  app.displayNotification('Je regarde les comptes (AJ+ français et les autres)…', { withTitle: TITRE });
  phase(62, 6);
  const comptes = profils(comptesListe, complet ? 3 : 1);
  app.displayNotification('Je regarde le réseau AJ+ et Al Jazeera…', { withTitle: TITRE });
  phase(68, 4);
  const reseau = analyseReseau(complet ? 2 : 1);

  // vidéos d'AJ+ à 100 000 vues ou plus
  const aj = (comptes['ajplusfrancais'] || { videos: [] }).videos.filter(v => nombre(v.vues) >= 100000 || nombre(v.likes) >= 5000).slice(0, N_COMS_AJ);
  // les plus fortes des autres sources (likes ou compteur)
  const francais = t => /[éèêàùç]/i.test(t || '') || /\b(le|la|les|des|une|est|pour|pas|qui|avec|dans|sur|ça|c'est|on|il|elle)\b/i.test(t || '');
  // « forte » = 100 000 vues ou plus (ou 5 000 likes quand TikTok ne montre pas les vues) : prioritaire
  const forte = v => nombre(v.vues) >= 100000 || nombre(v.likes || v.compteur) >= 5000;
  [pourToi, abonnements, resultats].concat(Object.keys(comptes).map(c => comptes[c].videos)).forEach(l => l.forEach(v => { v.forte = forte(v); if (MOTS_FAMILLE.test(v.texte || '')) v.theme = 'famille'; }));
  // actu : 2 jours max ; evergreen (recherches marquées) : toutes dates
  const parForce = (a, b) => nombre(b.vues || b.likes || b.compteur) - nombre(a.vues || a.likes || a.compteur);
  const dejaVu = {};
  const dejaAJ = sujetsAJ(comptes['ajplusfrancais']);
  const dejaTraites = []; const dejaLiens = {};
  pourToi.concat(abonnements, resultats, recherches.semaine || []).forEach(v => { if (dejaLiens[v.lien]) return; const d = dejaFaitParAJ(v, dejaAJ); if (d) { dejaLiens[v.lien] = 1; dejaTraites.push({ texte: (v.texte || '').slice(0, 100), deja_fait_par_aj: d, lien: v.lien }); } });
  log('déjà traités par AJ+ : ' + dejaTraites.length + ' vidéos écartées');
  const pool = pourToi.concat(abonnements, resultats).filter(v => v.lien && !dejaLiens[v.lien] && !dejaVu[v.lien] && (dejaVu[v.lien] = 1) && francais(v.texte) && !/chatgpt/i.test(v.compte || '') && (v.type === 'evergreen' || v.theme === 'famille' || frais(v)));
  // d'abord l'actu fraîche à 100K, les sujets ADN AJ+ en tête, puis quelques evergreen seulement
  const parADN = (a, b) => (adnAJ(b) ? 1 : 0) - (adnAJ(a) ? 1 : 0) || parForce(a, b);
  const fortesActu = pool.filter(v => v.forte && v.type !== 'evergreen' && v.theme !== 'famille').sort(parADN).slice(0, complet ? 12 : 4);
  // thème famille : jusqu'à 6 vidéos fortes (toutes dates), puis 3 autres evergreen
  const fortesFamille = pool.filter(v => v.forte && v.theme === 'famille').sort(parForce).slice(0, complet ? 6 : 1);
  const fortesEver = pool.filter(v => v.forte && v.type === 'evergreen' && v.theme !== 'famille').sort(parForce).slice(0, complet ? 3 : 1);
  const fortes = fortesActu.concat(fortesFamille, fortesEver);
  const autres = fortes.concat(pool.filter(v => !v.forte).sort(parForce).slice(0, Math.max(0, N_COMS_AUTRES - fortes.length)));
  Object.keys(comptes).filter(c => c !== 'ajplusfrancais').forEach(c => {
    // les vidéos récentes les plus fortes du compte, sujets ADN AJ+ d'abord (avant : la plus vue, même un championnat d'Excel)
    comptes[c].videos.filter(v => frais(v) && v.lien && !dejaFaitParAJ(v, dejaAJ)).sort(parADN).slice(0, complet ? 3 : 1).forEach(v => autres.push(v));
  });

  app.displayNotification('Je lis les commentaires des vidéos les plus fortes…', { withTitle: TITRE });
  const coms = { ajplus: [], autres: [] };
  app.displayNotification('Je cherche les pépites (peu de likes, beaucoup de commentaires)…', { withTitle: TITRE });
  phase(72, 6);
  progres(0, 'Pépites');
  const listePepites = pepites(pourToi.concat(abonnements, resultats, recherches.semaine || []).filter(v => francais(v.texte) && !dejaLiens[v.lien]), complet ? 8 : 3);
  coms.pepites = [];
  phase(78, 22);
  const totalComs = aj.length + autres.length + listePepites.length; let faitsComs = 0;
  const avance = () => { faitsComs++; progres(faitsComs / Math.max(1, totalComs), 'Commentaires ' + faitsComs + '/' + totalComs); };
  aj.forEach(v => { avance(); const c = commentairesRapides(v.lien); c.vues = v.vues; c.texte = c.texte || v.texte; coms.ajplus.push(c); });
  const faits = {};
  listePepites.forEach(v => { faits[v.lien] = 1; avance(); const c = commentairesRapides(v.lien); c.texte = c.texte || v.texte; c.likes_video = v.likes; c.commentaires_video = v.coms; c.ratio_commentaires = v.ratio_commentaires; c.date_video = v.date_video; c.source = v.source; coms.pepites.push(c); });
  autres.forEach(v => { if (faits[v.lien]) return; faits[v.lien] = 1; avance(); const c = commentairesRapides(v.lien); c.source = v.source || 'compte'; c.texte = c.texte || v.texte; c.likes_video = c.likes_video || v.likes || v.vues; coms.autres.push(c); });

  const stamp = debut.toISOString().slice(0, 16).replace('T', '-').replace(':', '');
  const fichier = DOSSIER + '/' + stamp + '.json';
  ecrire(fichier, JSON.stringify({ consignes_pour_l_ia: CONSIGNES_VEILLE, version: VERSION, date: debut.toISOString(), mode: complet ? 'complet' : 'test', analyse_ajplus: analyseAJ(comptes['ajplusfrancais']), reseau_aj: reseau, deja_traite_par_aj: dejaTraites.slice(0, 20), pepites: listePepites.map(v => ({ likes: v.likes, commentaires: v.coms, ratio_commentaires: v.ratio_commentaires, date_video: v.date_video, compte: v.compte, texte: v.texte, lien: v.lien })), pour_toi: pourToi, abonnements: abonnements, recherches: resultats, comptes: comptes, commentaires: coms }, null, 1));
  try { safari.windows.byId(fenetreId).close(); } catch (e) {}
  const minutes = Math.round((new Date() - debut) / 60000);
  const resume = 'Veille terminée en ' + minutes + ' min.\n\n' +
    pourToi.length + ' vidéos « Pour toi », ' + abonnements.length + ' « Abonnements », ' + resultats.length + ' en recherche (actu de 2 jours max), ' +
    Object.keys(comptes).length + ' comptes, commentaires de ' + (coms.ajplus.length + coms.autres.length + coms.pepites.length) + ' vidéos, ' + coms.pepites.length + ' pépites (débat qui démarre) (dont ' + fortes.length + ' à 100K et plus).\n\n' +
    'Fichier : Téléchargements > Veille TikTok.\nDis à Claude « analyse la veille TikTok ».';
  finir(resume, fichier, 'VEILLE TERMINÉE');
}
// macOS appelle run() tout seul (une seule fois)
function run() {
  try { principal(); }
  catch (e) {
    if (String(e && e.message).indexOf('BLOQUE_TIKTOK') < 0) throw e;
    try { safari.windows.byId(fenetreId).close(); } catch (e2) {}
    app.activate();
    app.displayDialog('⛔ TikTok bloque le robot (« Access Denied »).\n\nJe me suis arrêté tout de suite pour ne pas aggraver le blocage.\n\nCe qu\'il faut faire : ne relance pas de veille pendant 24 h. En général, le blocage se lève tout seul.', { buttons: ['OK'], withTitle: TITRE, withIcon: 'stop' });
  }
}
