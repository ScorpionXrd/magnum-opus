'use strict';
/* nome legível: quando o AniList não tem o título em inglês, procura entre os nomes alternativos e no MangaBaka antes de usar o original romanizado. Carrega antes do app.js e só define coisas. */
const PALAVRAS = new Set('the a an of my is i am you your to in with and for at on from as after not no be her his he she they we our it this that who what how why when was are can will into by all but so up out one two only new world life hero god king queen demon martial sword love school girl boy master lord player level max system soul heaven heavens immortal cultivation legend story chronicles tale tales magic dragon war evil emperor empress princess prince return reincarnated reborn rebirth strongest dungeon season part first last never always me us im dont cant lets day days night time era age peerless ultimate supreme invincible apocalypse apocalyptic doctor city fox spirit record mortal journey'.split(' '));
const ALHEIAS = new Set('de la el los las del una un que por para con mi soy der die das und ein eine ist mit im les le des du et est dans une mon il gli della di che per yang dan aku ang mga sa ng ve bir ile bu nie na jest w z o os do da dos em um uma meu minha no não é và của người những'.split(' '));
const SILABA = /^(?:(?:zh|ch|sh|ts|[bpmfdtnlgkhjqxrzcswyv])?y?(?:iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|ai|ei|ao|ou|an|en|in|un|ia|ie|iu|ua|ue|ui|uo|er|aa|ii|uu|ee|oo|[aeiouü])(?:n(?![aeiouy]))?)+$/;
/* quanto um nome parece inglês: positivo serve, zero ou menos não */
function ponto(t) {
  if (!t || /[^\u0000-\u024f\u2010-\u2027\u2605\u2606\u266a]/.test(t) || /[ăâđêôơưạảãầấậẩẫắằặẳẵẹẻẽềếệểễịỉĩọỏồốộổỗờớợởỡụủũừứựửữỳỵỷỹşğıłąęśźżćń]/i.test(t)) return -9;
  const ps = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').split(/[^a-z]+/).filter(Boolean); if (!ps.length) return -9; let n = 0;
  for (const p of ps) n += p === 'no' || p === 'a' || p === 'i' || p === 'me' || p === 'he' || p === 'to' ? .2 : PALAVRAS.has(p) ? 1.6 : ALHEIAS.has(p) ? -1.4 : SILABA.test(p) ? -.8 : p.length > 2 ? .9 : -.1;
  return n / Math.sqrt(ps.length) - (/[^\u0000-\u007f\u2010-\u2027\u00d7]/.test(t) ? .8 : 0) - (ps.length > 14 ? .5 : 0) }
const semSinal = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
/* parecido com o romanizado: é só outra grafia, não uma tradução */
function mesmaGrafia(a, b) { a = semSinal(a); b = semSinal(b); if (!a || !b) return true; if (a.startsWith(b) || b.startsWith(a)) return true; const g = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1) } return m }, x = g(a), y = g(b); let c = 0; for (const [k, n] of x) c += Math.min(n, y.get(k) || 0); return 2 * c / Math.max(1, a.length + b.length - 2) > .6 }
/* melhor nome em inglês entre os alternativos do AniList */
function traduzNome(m) {
  const ro = m.title.romaji || ''; let achou = '', n = .3; for (const t of m.synonyms || []) { if (mesmaGrafia(t, ro)) continue; const p = ponto(t) + .75; if (p > n + .15) { n = p; achou = t.trim() } }
  if (achou) return achou; // continuação sem nome próprio: usa o inglês da obra de origem
  for (const e of m.relations?.edges || []) { const r = e.node?.title; if (r?.english && r.romaji?.length > 4 && ro.startsWith(r.romaji) && ro.length > r.romaji.length) return r.english + ro.slice(r.romaji.length) } return '' }

/* ---------- o que já foi descoberto: e = inglês, p = português, v = já procurado ---------- */
let sabidos = null; const NM = { fila: [], andando: false, vistos: new Set(), listas: 0 };
const nomesSabidos = () => sabidos ||= le('nomes', {}), querPt = () => cfg.lingua === 'portugues', querLegivel = () => cfg.lingua === 'ingles' || querPt();
let gravaNomes = 0; function sabe(id, o) { const s = nomesSabidos(); s[id] = { ...s[id], ...o }; clearTimeout(gravaNomes); gravaNomes = setTimeout(() => { const ks = Object.keys(s); if (ks.length > 3000) for (const k of ks.slice(0, 600)) if (!marcas[k]) delete s[k]; poe('nomes', s) }, 1500) }
/* nome a mostrar para uma obra do AniList */
function nomeLegivel(m) {
  const t = m.title, s = nomesSabidos()[m.id]; if (querPt() && s?.p) return s.p; if (t.english) return t.english; if (s?.e) return s.e;
  if (m.synonyms && m.id && !m.semNome) { const e = traduzNome(m); if (e) { sabe(m.id, { e }); return e } m.semNome = true } return s?.p || t.romaji }
/* nome a mostrar quando só há o texto guardado */
function nomeDe(id, t) { if (!querLegivel()) return t; const s = nomesSabidos()[id]; return s && (querPt() && s.p || s.e || s.p) || t }

/* ---------- MangaBaka e AniList para o que faltou ---------- */
const precisaBaka = m => { const s = nomesSabidos()[m.id]; return querLegivel() && m.type === 'MANGA' && !(s?.v >= 1) && (querPt() || !m.title.english && !s?.e && !(m.synonyms && traduzNome(m))) };
function guardaBaka(id, s, temIngles) {
  const l = s?.titles || [], de = re => { const c = l.filter(t => re.test(t.language || '') && t.title && !/[^\u0000-\u024f\u2010-\u2027]/.test(t.title)); return (c.find(t => t.is_primary) || c.find(t => t.traits?.includes('official')) || c[0])?.title || '' }, o = { v: 1 }, p = de(/^pt/i), e = de(/^en/i) || (ponto(s?.title) > .3 ? s.title : ''); if (p) o.p = p; if (e && !temIngles) o.e = e; sabe(id, o); return !!(o.p || o.e) }
function nomeia(l) { for (const m of l) if (m && !NM.vistos.has(m.id + cfg.lingua) && precisaBaka(m)) { NM.vistos.add(m.id + cfg.lingua); NM.fila.push(m) } if (NM.fila.length && !NM.andando) andaNomes() }
async function andaNomes() { NM.andando = true; let mudou = false; try { while (NM.fila.length) { const m = NM.fila.shift(), r = await pegaBaka('source/anilist/' + m.id); if (!r) continue; if (guardaBaka(m.id, (r.series || [r])[0], !!m.title.english)) mudou = true; if (mudou && !NM.fila.length || mudou && !mao.some(x => x.aberta)) { mudou = false; if (!cena) redesenhaTitulos() } await espera(120) } } finally { NM.andando = false; if (mudou && !cena) redesenhaTitulos() } }
/* listas guardadas antes desta versão só têm o texto antigo: busca os alternativos, 50 por vez */
async function nomesDasListas() {
  if (!querLegivel() || NM.listas) return; NM.listas = 1; const s = nomesSabidos(), ids = [...new Set([...Object.keys(marcas), ...amadas.map(a => a.i), ...le('mihon', []).map(e => e.m.id)].map(Number))].filter(i => i && !s[i]);
  try { for (let k = 0; k < ids.length && k < 400; k += 50) { const p = ids.slice(k, k + 50), d = await api('query($i:[Int]){Page(perPage:50){media(id_in:$i){id type title{romaji english} synonyms relations{edges{relationType(version:2) node{title{romaji english}}}}}}}', { i: p }); for (const m of d.Page.media) sabe(m.id, m.title.english ? { e: m.title.english } : { e: traduzNome(m) || undefined }); for (const i of p) if (!s[i]) sabe(i, {}); NM.fila.push(...d.Page.media.filter(m => precisaBaka(m) && !m.title.english)); if (NM.fila.length && !NM.andando) andaNomes() }
    if (ids.length) { recalcula(); if ($('dlgLista').open) desenhaLista() } } catch { NM.listas = 0 } }
