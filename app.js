'use strict';
const $ = id => document.getElementById(id);
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) { if (k === 'class') e.className = v || ''; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v) } for (const x of f) if (x != null) e.append(x); return e };
const ic = n => el('span', { class: 'ic ic-' + n, 'aria-hidden': 'true' });
const espera = ms => new Promise(r => setTimeout(r, ms));
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const embaralha = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const DIA = () => Math.floor(Date.now() / 864e5), prazo = () => cfg.volta === 'nunca' ? 99999 : +cfg.volta || 60;
const le = (k, d) => { try { return JSON.parse(localStorage['mo_' + k]) ?? d } catch { return d } };
const poe = (k, v) => { try { if (v == null) localStorage.removeItem('mo_' + k); else localStorage['mo_' + k] = JSON.stringify(v) } catch { diz('O navegador não deixou salvar. Suas marcações valem só até fechar esta página.') } mudouDado(k) };
const diz = t => { $('status').textContent = t };
const juntaE = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a.at(-1) : a[0] || '';
const urlOk = u => { try { return new URL(u).protocol === 'https:' ? u : null } catch { return null } };

/* ---------- vocabulário ---------- */
const TIPOS = { anime: 'Anime', filme: 'Filme', manga: 'Mangá', manhwa: 'Manhwa', manhua: 'Manhua', novel: 'Novel' };
const GEN = { Action: 'Ação', Adventure: 'Aventura', Comedy: 'Comédia', Drama: 'Drama', Ecchi: 'Ecchi', Fantasy: 'Fantasia', Horror: 'Terror', 'Mahou Shoujo': 'Garotas mágicas', Mecha: 'Mecha', Music: 'Música', Mystery: 'Mistério', Psychological: 'Psicológico', Romance: 'Romance', 'Sci-Fi': 'Ficção científica', 'Slice of Life': 'Cotidiano', Sports: 'Esportes', Supernatural: 'Sobrenatural', Thriller: 'Suspense' };
const TAG = { Cultivation: 'Cultivo', Wuxia: 'Wuxia', Isekai: 'Isekai', Reincarnation: 'Reencarnação', 'Time Manipulation': 'Volta no tempo', 'Time Loop': 'Loop temporal', Dungeon: 'Masmorras', 'Virtual World': 'Mundo de jogo', Necromancy: 'Necromantes', 'Creature Taming': 'Domadores', Magic: 'Magia', 'Martial Arts': 'Artes marciais', Swordplay: 'Espadas', 'Super Power': 'Superpoderes', Demons: 'Demônios', Dragons: 'Dragões', Vampire: 'Vampiros', Ghost: 'Fantasmas', Youkai: 'Youkai', Gods: 'Deuses', Revenge: 'Vingança', Survival: 'Sobrevivência', 'Death Game': 'Jogo mortal', 'Post-Apocalyptic': 'Pós-apocalipse', Dystopian: 'Distopia', Cyberpunk: 'Cyberpunk', Space: 'Espaço', War: 'Guerra', Military: 'Militar', Politics: 'Política', 'Kingdom Management': 'Gestão de reino', Detective: 'Detetives', Crime: 'Crime', Gore: 'Violência gráfica', 'Cosmic Horror': 'Horror cósmico', Historical: 'Histórico', Samurai: 'Samurais', Steampunk: 'Steampunk', School: 'Escola', College: 'Faculdade', Food: 'Comida', Iyashikei: 'Relaxante', 'Coming of Age': 'Amadurecimento', 'Found Family': 'Família encontrada', Tragedy: 'Tragédia', Philosophy: 'Filosofia', 'Anti-Hero': 'Anti-herói', Villainess: 'Vilã', 'Female Protagonist': 'Protagonista mulher', 'Female Harem': 'Harém', "Boys' Love": 'Yaoi', Yuri: 'Yuri', Parody: 'Paródia', 'Surreal Comedy': 'Humor absurdo' };
const NOMES = { ...GEN, ...TAG };
/* climas: atalhos que juntam gêneros e temas */
const CLIMA = { relaxar: ['Relaxar', ['Iyashikei', 'Slice of Life', 'Food'], ['Gore', 'Horror', 'Tragedy']], rir: ['Rir', ['Comedy', 'Parody', 'Surreal Comedy'], ['Tragedy']], chorar: ['Chorar', ['Tragedy', 'Drama'], ['Parody']], adrenalina: ['Adrenalina', ['Super Power', 'Martial Arts', 'Swordplay', 'Death Game'], []], pensar: ['Pensar', ['Philosophy', 'Psychological', 'Mystery'], []], arrepiar: ['Arrepiar', ['Horror', 'Cosmic Horror', 'Ghost'], []], evoluir: ['Subir de nível', ['Dungeon', 'Cultivation', 'Virtual World', 'Isekai', 'Reincarnation'], []], apaixonar: ['Se apaixonar', ['Romance'], ['Gore']] };
const ANO = new Date().getFullYear();
const EPOCA = { novas: [`Últimos 2 anos`, ANO - 1, ANO + 1], 2020: ['Anos 2020', 2020, 2029], 2010: ['Anos 2010', 2010, 2019], 2000: ['Anos 2000', 2000, 2009], 1990: ['Anos 90', 1990, 1999], 1980: ['Anos 80 e antes', 1900, 1989] };
const TEMPORADA = { WINTER: 'Inverno (jan a mar)', SPRING: 'Primavera (abr a jun)', SUMMER: 'Verão (jul a set)', FALL: 'Outono (out a dez)' }, AGORA = ['WINTER', 'SPRING', 'SUMMER', 'FALL'][Math.floor(new Date().getMonth() / 3)];
const PUBLICO = { Shounen: 'Shounen', Seinen: 'Seinen', Shoujo: 'Shoujo', Josei: 'Josei' };
const TAMANHO = { curta: 'Curta', media: 'Média', longa: 'Longa' }, FAMA = { famosas: 'Famosas', escondidas: 'Pouco conhecidas' };
const SIT = { FINISHED: 'Completa', RELEASING: 'Em andamento', NOT_YET_RELEASED: 'Ainda não saiu', CANCELLED: 'Cancelada', HIATUS: 'Em pausa' };
const SELO = { Q: 'Na minha lista', X: 'Não gostei', K: 'Já vi' };
const tipoDe = m => m.type === 'ANIME' ? (m.format === 'MOVIE' ? 'filme' : 'anime') : m.format === 'NOVEL' ? 'novel' : m.countryOfOrigin === 'KR' ? 'manhwa' : m.countryOfOrigin === 'CN' || m.countryOfOrigin === 'TW' ? 'manhua' : 'manga';
const titulo = m => { const t = m.title, o = cfg.lingua === 'romaji' ? [t.romaji, t.english] : cfg.lingua === 'nativo' ? [t.native, t.romaji, t.english] : [nomeLegivel(m)]; return o.find(Boolean) || t.native || 'Sem título' };

const vista = v => { document.body.dataset.vista = v };
const movel = () => innerWidth <= 820;
/* o botão voltar do aparelho fecha a tela de cima em vez de sair do app */
let porCima = false, ignora = 0, telaAtual = 'mesa';
function camada(n) { if (n) { history[porCima ? 'replaceState' : 'pushState']({ t: n }, ''); porCima = true } else if (porCima) { porCima = false; ignora++; history.back() } }
addEventListener('popstate', () => { if (ignora) { ignora--; return } porCima = false; if ($('tira').classList.contains('aberta') && telaAtual !== 'mesa') { folha(false, false); camada(telaAtual); return } folha(false, false); tela('mesa', false) });
function tela(n, hist = true) {
  if (!movel()) { if (n === 'lista') { aba = 'Q'; desenhaLista(); $('dlgLista').showModal() } if (n === 'perfil') { infoPerfil(); $('dlgPerfil').showModal() } return }
  if (n === telaAtual) { if (n !== 'mesa' || document.body.dataset.vista !== 'mesa') return; if (hist) scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' }); return }
  folha(false, false); telaAtual = n; document.body.dataset.tela = n; $('filtros').open = n === 'filtros'; if ($('dlgLista').open) $('dlgLista').close(); if ($('dlgPerfil').open) $('dlgPerfil').close();
  if (n === 'lista') { aba = 'Q'; desenhaLista(); $('dlgLista').show() } if (n === 'perfil') { infoPerfil(); $('dlgPerfil').show() }
  document.querySelectorAll('#navega [data-tela]').forEach(b => b.dataset.tela === n ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (hist) camada(n === 'mesa' ? null : n) }

/* ---------- estado ---------- */
const cfg = { tema: 'opus', auto: false, qtd: '12', nota: '0', completas: false, tipos: [], quer: [], evita: [], modo: 'qualquer', clima: '', epocas: [], temporadas: [], anoTemp: '', publico: [], tamanho: '', fama: '', fontes: true, ...PADRAO, ...le('cfg', {}) };
const salvaCfg = () => poe('cfg', { ...cfg, ...filtrosNormais });
let perfil = le('perfil', null), marcas = le('marcas', {}), vistos = le('vistos', {}), refs = [], gostos = [];
let aff = {}, affBase = {}, conhecidas = new Set(), malConhecidas = new Set(), amadas = [];
let mao = [], sel = 0, QTD = 12, procurando = false, giro = 0, parado = false, reserva = new Map();
const passaTipo = m => !cfg.tipos.length || cfg.tipos.includes(tipoDe(m));

/* ---------- AniList ---------- */
const token = () => { const t = le('token', null); return t && t.fim > Date.now() ? t.t : null };
class ErroApi extends Error { constructor(m, s) { super(m); this.status = s } }
let fila = Promise.resolve(), livre = 0;
/* uma chamada por vez, com folga entre elas, para respeitar a cota do AniList */
function api(query, variables = {}, usaToken = false) {
  const vai = async () => {
    for (let tent = 0; tent < 3; tent++) {
      const falta = livre - Date.now(); if (falta > 0) { if (falta > 5000) diz(`O AniList pediu uma pausa. Continuo em ${Math.ceil(falta / 1000)} segundos.`); await espera(falta) }
      const t = usaToken && token(); let r;
      try { r = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify({ query, variables }) }) }
      catch { if (navigator.onLine && tent < 1) { livre = Date.now() + 4000; continue } throw new ErroApi(navigator.onLine ? 'O AniList está ocupado ou fora do ar. Tente de novo em um minuto.' : 'Você está sem internet.', 0) }
      livre = Date.now() + 650;
      if (r.status === 429) { livre = Date.now() + (+r.headers.get('retry-after') || 60) * 1000 + 500; continue }
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.data || j.errors) throw new ErroApi(j?.errors?.[0]?.message || 'erro ' + r.status, j?.errors?.[0]?.status || r.status);
      return j.data }
    throw new ErroApi('O AniList está ocupado. Tente de novo em um minuto.', 429) };
  const p = fila.then(vai, vai); fila = p.catch(() => { }); return p }
const CAMPOS = 'id idMal type format status(version:2) countryOfOrigin episodes chapters isAdult averageScore popularity startDate{year} season seasonYear siteUrl description(asHtml:false) title{romaji english native} coverImage{extraLarge large} genres tags{name rank isMediaSpoiler} studios(isMain:true){nodes{name}} externalLinks{site url type} trailer{id site} relations{edges{relationType(version:2) node{id type format title{romaji english}}}} synonyms';
const LEVE = 'id idMal type format countryOfOrigin synonyms title{romaji english} genres tags{name rank}';

/* ---------- perfil: transforma a lista em gosto ---------- */
const enxuga = (m, w) => ({ i: m.id, t: titulo(m), k: tipoDe(m), w: +w.toFixed(2), g: m.genres, x: m.tags.filter(t => t.rank >= 50).slice(0, 14).map(t => [t.name, t.rank]) });
function pesaEntrada(st, nota, media) {
  if (st === 'PLANNING') return 0;
  let w = nota > 0 ? (nota - media) / 14 + .45 : st === 'COMPLETED' || st === 'REPEATING' ? .6 : st === 'CURRENT' ? .55 : .1;
  if (st === 'DROPPED') w = Math.min(w, nota ? .1 : -.6) - .4; if (st === 'REPEATING') w += .5; return Math.max(-1.6, Math.min(2.2, w)) }
function fechaPerfil(p, itens) { // itens: {m, st, nota}
  itens = [...itens]; const mih = le('mihon', []), naLista = new Set([...(p.ids || []), ...(p.mal || [])]), por = new Map(itens.map(x => [x.m.id, x])); let novas = 0;
  for (const e of mih) { const y = e.m.id && por.get(e.m.id); if (!e.m.id || !naLista.has(e.m.id) && !naLista.has('M' + e.m.idMal)) novas++; if (!y) itens.push({ m: e.m, w: e.w }); else if (!y.nota) y.w = Math.abs(e.w) > .4 ? e.w : undefined }
  if (mih.length) { p.ids = [...new Set([...(p.ids || []), ...mih.map(e => e.m.id).filter(Boolean)])]; p.total = (p.total || 0) + novas; p.mihon = { n: mih.length, achadas: mih.filter(e => e.m.id).length } }
  const ns = itens.filter(x => x.nota > 0).map(x => x.nota), media = ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : 70;
  const l = itens.map(x => enxuga(x.m, x.w ?? pesaEntrada(x.st, x.nota, media))).filter(x => x.w), s = {}, tot = {}; let soma = 0;
  for (const x of l) { soma += Math.abs(x.w); for (const [k, r] of [...x.g.map(g => [g, 70]), ...x.x]) { if (/^(Full Color|Long Strip)$/.test(k)) continue; s[k] = (s[k] || 0) + x.w * r / 100; tot[k] = (tot[k] || 0) + r / 100 } }
  const n = l.length || 1; p.aff = {};
  for (const k in s) { if (l.length > 12 && tot[k] < 1.2) continue; p.aff[k] = +(s[k] / (tot[k] + 2.5) * Math.min(1.5, .55 + Math.log2(1 + tot[k]) / Math.log2(2 + n) * 1.1)).toFixed(3) }
  p.amadas = l.filter(x => x.i && x.w > .3).sort((a, b) => b.w - a.w).slice(0, 160).map(x => ({ i: x.i, t: x.t, k: x.k, w: x.w, x: [...x.g, ...x.x.filter(t => t[1] >= 65).map(t => t[0])].slice(0, 12) }));
  p.quando = Date.now(); return p }
function aplicaPerfil(p) { perfil = p; poe('perfil', p); recalcula(); conhecidas = new Set(p?.ids || []); malConhecidas = new Set(p?.mal || []); zeraReserva();
  $('nomePerfil').textContent = p ? p.nome : 'Escolher perfil'; vista(p ? 'mesa' : 'inicio') }
async function perfilAniList(nome, meu = false) {
  const q = `query($u:String,$i:Int,$t:MediaType){MediaListCollection(userName:$u,userId:$i,type:$t){user{name} lists{entries{status score(format:POINT_100) media{${LEVE}}}}}}`;
  const itens = new Map(); let dono = nome, id;
  if (meu) { const v = (await api('{Viewer{id name}}', {}, true)).Viewer; id = v.id; dono = v.name }
  for (const t of ['ANIME', 'MANGA']) { const c = (await api(q, id ? { i: id, t } : { u: nome, t }, meu)).MediaListCollection; dono = c?.user?.name || dono; for (const l of c?.lists || []) for (const e of l.entries) itens.set(e.media.id, { m: e.media, st: e.status, nota: e.score }) }
  if (!itens.size) throw new ErroApi('Essa lista está vazia. Escolha outro jeito de começar.', 1);
  return fechaPerfil({ nome: dono, de: meu ? 'login' : 'anilist', total: itens.size, ids: [...itens.keys()] }, [...itens.values()]) }
async function perfilMal(arquivos, progresso) {
  const lidos = [], backups = [];
  for (const a of arquivos) {
    let b; try { b = await a.arrayBuffer() } catch { throw new ErroApi(`Não consegui abrir “${a.name}”. Se ele está no Google Drive, baixe para o aparelho e escolha de novo.`, 1) }
    try { for (let i = 0, u = new Uint8Array(b); i < 2 && u[0] === 31 && u[1] === 139; i++, u = new Uint8Array(b)) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() } catch { throw new ErroApi(`“${a.name}” parece incompleto. Exporte ou baixe o arquivo de novo.`, 1) }
    const x = new TextDecoder().decode(b); if (!/<myanimelist/i.test(x)) { const l = leBackup(new Uint8Array(b)); if (!l?.length) throw new ErroApi(`Não reconheci “${a.name}”. Aqui entram a lista exportada do MyAnimeList e o backup do Mihon (.tachibk).`, 1); backups.push(...l); continue }
    for (const [, no, c] of x.matchAll(/<(anime|manga)>([\s\S]*?)<\/\1>/g)) { const v = t => new RegExp(`<${t}>\\s*(?:<!\\[CDATA\\[)?([^<\\]]*)`).exec(c)?.[1].trim() || '', id = +(v('series_animedb_id') || v('manga_mangadb_id') || v('series_mangadb_id')), st = v('my_status').toLowerCase(); if (id) lidos.push([no === 'anime' ? 'A' : 'M', id, (+v('my_score') || 0) * 10, /plan/.test(st) ? 'P' : /drop/.test(st) ? 'D' : /complet/.test(st) ? 'C' : /hold/.test(st) ? 'H' : 'L', (v('series_title') || v('manga_title')).slice(0, 90) || null]) } }
  if (backups.length) { await perfilMihon(backups, progresso); if (!lidos.length) return refazBase(progresso) }
  // guarda o que já veio: quem manda anime e mangá em momentos diferentes não perde o primeiro
  const tipos = new Set(lidos.map(e => e[0])), todas = [...le('mal', []).filter(e => !tipos.has(e[0])), ...lidos], ST = { P: 'PLANNING', D: 'DROPPED', C: 'COMPLETED', H: 'PAUSED', L: 'CURRENT' };
  const ent = todas.map(([t, id, nota, s]) => ({ t: t === 'A' ? 'ANIME' : 'MANGA', id, nota, st: ST[s] }));
  if (!ent.length) throw new ErroApi('Não achei nenhuma obra nesse arquivo.', 1);
  // para o gosto bastam as mais informativas; para não repetir, vale a lista inteira
  const uteis = ent.filter(e => e.st !== 'PLANNING').sort((a, b) => Math.abs(b.nota ? b.nota - 65 : 5) - Math.abs(a.nota ? a.nota - 65 : 5)).slice(0, 400), itens = [];
  for (const t of ['ANIME', 'MANGA']) { const l = uteis.filter(e => e.t === t), por = new Map(l.map(e => [e.id, e]));
    for (let i = 0; i < l.length; i += 50) { progresso(`Lendo o seu gosto: ${itens.length} de ${uteis.length} obras.`); const d = await api(`query($i:[Int],$t:MediaType){Page(perPage:50){media(idMal_in:$i,type:$t){${LEVE}}}}`, { i: l.slice(i, i + 50).map(e => e.id), t }); for (const m of d.Page.media) { const e = por.get(m.idMal); if (e) itens.push({ m, st: e.st, nota: e.nota }) } } }
  poe('mal', todas); if (tipos.size) { const e = le('envios', {}); for (const t of tipos) e[t] = Date.now(); poe('envios', e) }
  return fechaPerfil({ nome: 'Lista do MyAnimeList', de: 'mal', tipos: [...new Set(todas.map(e => e[0]))].join(''), total: ent.length, ids: itens.map(x => x.m.id), mal: ent.map(e => e.t[0] + e.id) }, itens) }

/* ---------- backup do Mihon (e de quem usa o mesmo formato, como o Suwayomi) ---------- */
const liso = s => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/* leitor mínimo de protobuf: devolve pares [campo, valor] */
function campos(b) {
  const o = [], d = new DataView(b.buffer, b.byteOffset, b.byteLength); let p = 0;
  const num = () => { let r = 0, m = 1, x; do { if (p >= b.length) throw 0; x = b[p++]; r += (x & 127) * m; m *= 128 } while (x & 128); return r };
  while (p < b.length) { const k = num(), n = Math.floor(k / 8), t = k % 8; if (!n) throw 0; if (t === 0) o.push([n, num()]); else if (t === 2) { const l = num(); if (p + l > b.length) throw 0; o.push([n, b.subarray(p, p + l)]); p += l } else if (t === 5) { o.push([n, d.getFloat32(p, true)]); p += 4 } else if (t === 1) { o.push([n, d.getFloat64(p, true)]); p += 8 } else throw 0 }
  return o }
function leBackup(b) {
  try {
    const dec = new TextDecoder(), txt = v => v instanceof Uint8Array ? dec.decode(v) : '', tudo = campos(b), cats = tudo.filter(c => c[0] === 2).map(c => { const f = campos(c[1]), g = n => f.find(x => x[0] === n)?.[1]; return { n: txt(g(1)), o: g(2) || 0 } });
    return tudo.filter(c => c[0] === 1).map(c => {
      const f = campos(c[1]), g = n => f.find(x => x[0] === n)?.[1], gs = n => f.filter(x => x[0] === n).map(x => x[1]); let lidos = 0;
      for (const h of gs(16)) if (campos(h).some(x => x[0] === 4 && x[1])) lidos++;
      const fav = g(100) !== 0, larga = gs(17).some(o => LARGOU.test(cats.find(k => k.o === o)?.n || '')), tr = gs(18).map(h => { const y = campos(h), q = n => y.find(x => x[0] === n)?.[1] || 0; return { s: q(1), id: q(100) || q(3) } });
      return { t: txt(g(3)).trim(), lidos, tem: gs(16).length, fav, larga, gen: gs(7).map(txt), al: tr.find(x => x.s === 2)?.id, ml: tr.find(x => x.s === 1)?.id } }).filter(x => x.t && (x.fav || x.lidos)) } catch { return null } }
const LARGOU = /drop|abandon|larg|desist/i;
const ADULTA = /hentai|porn|adulto|doujin|ahegao|creampie|boquete|smut|erotic/i;
const SINAIS = [[/necromant|necromanc/, 'Necromancy'], [/\btorre\b|masmorra|dungeon|tower|ranque|\brank\b/, 'Dungeon'], [/cultiv|\bdao\b|imortal|immortal/, 'Cultivation'], [/murim|marcia|martial/, 'Martial Arts'], [/regress|retorno|return/, 'Time Manipulation'], [/reencarn|reincarn/, 'Reincarnation'], [/isekai|outro mundo|another world/, 'Isekai'], [/demoni|demon/, 'Demons'], [/\bdrag/, 'Dragons'], [/restaurante|cozinh|\bchef|restaurant|comida|culinaria/, 'Food'], [/harem/, 'Female Harem'], [/jogador|\bplayer|\bgame|\bjogo|sistema|system/, 'Virtual World'], [/\bmag[oia]|arquimago|magic/, 'Magic'], [/espada|sword/, 'Swordplay'], [/apocalip|apocalyp/, 'Post-Apocalyptic'], [/vinganca|revenge/, 'Revenge'], [/terror|horror/, 'Horror'], [/escolar|escola|school/, 'School']];
const PORNOME = Object.fromEntries(Object.entries(NOMES).flatMap(([k, v]) => [[liso(k), k], [liso(v), k]]));
/* capítulo lido vale mais que nota: quem leu 80 capítulos gostou */
const pesoLeitura = x => x.larga ? -.9 : x.lidos >= 50 ? 1.2 : x.lidos >= 20 ? .85 : x.lidos >= 8 ? .5 : x.lidos >= 3 ? .15 : 0;
const guardaObra = m => ({ id: m.id, idMal: m.idMal, type: m.type, format: m.format, countryOfOrigin: m.countryOfOrigin, title: { romaji: m.title.romaji, english: m.title.english }, genres: m.genres, tags: m.tags.filter(t => t.rank >= 50).slice(0, 14).map(t => ({ name: t.name, rank: t.rank })) });
async function baka(t) {
  for (let i = 0; i < 3; i++) { let r; try { r = await fetch('https://api.mangabaka.org/v1/series/search?limit=3&q=' + encodeURIComponent(t)) } catch { await espera(9000); continue } if (r.status === 429) { await espera((Math.min(+r.headers.get('retry-after') || 9, 20)) * 1000 + 300); continue } if (!r.ok) return null; return (await r.json().catch(() => null))?.data || null }
  return null }
/* de: 'h' veio do backup, 's' veio da biblioteca do Suwayomi; cada um guarda o seu peso */
const juntaPeso = e => e.s == null ? e.h : e.h == null || e.s < 0 ? e.s : Math.abs(e.s) >= Math.abs(e.h) ? e.s : e.h;
async function perfilMihon(lidas, progresso, de = 'h') {
  // a mesma obra em duas fontes vira uma só, com a maior leitura
  const por = new Map(); for (const x of lidas) { if (x.gen.some(g => ADULTA.test(g)) || ADULTA.test(x.t)) continue; const k = liso(x.t) || x.t, y = por.get(k); if (!y) por.set(k, x.sus ? { ...x, sus: [...x.sus] } : x); else { y.lidos = Math.max(y.lidos, x.lidos); y.larga ||= x.larga; y.al ||= x.al; y.ml ||= x.ml; y.nao &&= x.nao; if (x.sus) y.sus.push(...x.sus); if (x.gen.length > y.gen.length) y.gen = x.gen } }
  const l = [...por.values()].sort((a, b) => b.lidos - a.lidos).slice(0, 400), curto = x => x.t.replace(/\s*[\(\[].*?[\)\]]/g, '').split(/ [–-] /)[0].trim() || x.t; if (!l.length) throw new ErroApi(de === 's' ? 'Não há o que ler nessa biblioteca.' : 'Esse backup não tem nenhuma obra na biblioteca nem capítulo lido.', 1);
  const tabela = await fetch('titulos.json').then(r => r.json()).catch(() => ({})), falta = () => l.filter(x => !x.al && !x.ml && !x.nao);
  for (const x of l) x.al ||= tabela[liso(x.t)] || tabela[liso(curto(x))];
  // 1: AniList, dez títulos por chamada, só vale nome igual
  let f = falta(); for (let i = 0; i < f.length; i += 10) { progresso(`Reconhecendo as obras: ${l.length - falta().length} de ${l.length}.`); const b = f.slice(i, i + 10), d = await api(`query(${b.map((_, k) => `$s${k}:String`).join()}){${b.map((_, k) => `a${k}:Page(perPage:5){media(search:$s${k},type:MANGA){id format title{romaji english native} synonyms}}`).join(' ')}}`, Object.fromEntries(b.map((x, k) => ['s' + k, curto(x)])));
    b.forEach((x, k) => { const n = [liso(x.t), liso(curto(x))], c = d['a' + k].media.filter(m => [m.title.romaji, m.title.english, m.title.native, ...m.synonyms].some(t => t && n.includes(liso(t)))); x.al = (c.find(m => m.format !== 'NOVEL') || c[0])?.id }) }
  // 2: MangaBaka, que conhece mais nomes traduzidos; só para as mais lidas
  f = falta().filter(x => x.lidos || de === 's').slice(0, 40); let fora = 0; for (let i = 0; i < f.length && fora < 2; i++) { progresso(`Procurando títulos em português: ${i + 1} de ${f.length}.`); const x = f[i], n = [liso(x.t), liso(curto(x))], c = await baka(curto(x)); if (!c) { fora++; continue } x.al = c.find(s => s.source?.anilist?.id && [s.title, s.native_title, s.romanized_title, ...Object.values(s.secondary_titles || {}).flat().map(t => t.title)].some(t => t && n.includes(liso(t))))?.source.anilist.id }
  // o que a pessoa já indicou à mão continua valendo
  const dito = new Map(le('mihon', []).filter(e => e.nome && e.m.id).map(e => [liso(e.nome), e.m.id])); for (const x of l) x.al = dito.get(liso(x.t)) || x.al;
  // 3: gêneros e temas do AniList para as reconhecidas
  const fim = new Map(le('mihon', []).map(e => { if (e.h == null && e.s == null) e.h = e.w; if (de === 's') delete e.s; return [e.m.id || e.m.title.romaji, e] })), media = new Map(), donos = new Map();
  for (const x of l) if (x.al && fim.get(x.al)?.m.genres) media.set('al' + x.al, fim.get(x.al).m); // já conhecida: não precisa perguntar de novo
  for (const [campo, chave, arg] of [['al', 'id', 'id_in'], ['ml', 'idMal', 'idMal_in']]) { const ids = [...new Set(l.filter(x => x[campo] && (campo === 'al' || !x.al) && !media.has(campo + x[campo])).map(x => x[campo]))]; for (let i = 0; i < ids.length; i += 50) { progresso(`Lendo o seu gosto: ${media.size} obras.`); for (const m of (await api(`query($i:[Int]){Page(perPage:50){media(${arg}:$i,type:MANGA){${LEVE}}}}`, { i: ids.slice(i, i + 50) })).Page.media) media.set(campo + m[chave], m) } }
  for (const x of l) { const achada = media.get(x.al ? 'al' + x.al : 'ml' + x.ml); let m;
    if (achada) m = achada.coverImage ? achada : guardaObra(achada); else { // sem par: o gosto sai dos gêneros do backup e das palavras do título
      const ks = new Set(x.gen.map(g => PORNOME[liso(g)]).filter(Boolean)), s = liso(x.t + ' ' + x.gen.join(' ')); for (const [re, k] of SINAIS) if (re.test(s)) ks.add(k); m = { id: null, type: 'MANGA', format: 'MANGA', title: { romaji: x.t }, genres: [...ks].filter(k => GEN[k]), tags: [...ks].filter(k => TAG[k]).map(name => ({ name, rank: 70 })) } }
    const k = m.id || x.t, w = pesoLeitura(x), y = fim.get(k) || { m }; for (const s of x.sus || []) donos.set(s, m.id); y.m = m; if (y[de] == null || w < 0 || Math.abs(w) >= Math.abs(y[de])) y[de] = w; if (!y.fixo) y.w = juntaPeso(y); fim.set(k, y) }
  poe('mihon', [...fim.values()].filter(e => e.h != null || e.s != null)); poe('envios', { ...le('envios', {}), [de.toUpperCase()]: Date.now() }); return donos }
/* junta o backup ao perfil que já existia, relendo a lista de origem */
async function refazBase(progresso) {
  const p = perfil; if (p && ['anilist', 'login'].includes(p.de)) return perfilAniList(p.nome, p.de === 'login' && !!token()); if (p?.de === 'mal' && le('mal', []).length) return perfilMal([], progresso);
  if (p?.de === 'mao') { const d = await api(`query($i:[Int]){Page(perPage:50){media(id_in:$i){${LEVE}}}}`, { i: (p.escolhas || p.ids).slice(0, 50) }); return fechaPerfil({ nome: p.nome, de: 'mao', total: d.Page.media.length, ids: d.Page.media.map(m => m.id), escolhas: d.Page.media.map(m => m.id) }, d.Page.media.map(m => ({ m, st: 'REPEATING', nota: 0 }))) }
  return fechaPerfil({ nome: le('mihon', []).some(e => e.s == null) ? 'Biblioteca do Mihon' : 'Biblioteca do Suwayomi', de: 'mihon', total: 0, ids: [] }, []) }

/* ---------- busca de candidatas ---------- */
const relId = (m, tipos) => m.relations.edges.filter(e => tipos.includes(e.relationType)).map(e => e.node);
function serve(m) {
  if (m.isAdult || conhecidas.has(m.id) || malConhecidas.has(m.type[0] + m.idMal) || (marcas[m.id]) || DIA() - (vistos[m.id] ?? -999) < prazo()) return false;
  if (!passaTipo(m) || m.status === 'NOT_YET_RELEASED' || !m.coverImage || m.format === 'MUSIC') return false;
  if (+cfg.nota && (m.averageScore || 0) < +cfg.nota) return false; if (cfg.completas && m.status !== 'FINISHED') return false;
  const tem = k => m.genres.includes(k) || m.tags.some(t => t.name === k && t.rank >= 40);
  if (cfg.epocas.length && !cfg.epocas.some(e => EPOCA[e] && m.startDate?.year >= EPOCA[e][1] && m.startDate.year <= EPOCA[e][2])) return false;
  if ((cfg.temporadas.length || cfg.anoTemp) && (m.type !== 'ANIME' || cfg.temporadas.length && !cfg.temporadas.includes(m.season) || cfg.anoTemp && m.seasonYear !== +cfg.anoTemp)) return false;
  if (cfg.publico.length && !cfg.publico.some(tem)) return false;
  if (cfg.tamanho) { const an = m.type === 'ANIME', n = an ? m.episodes : m.chapters || m.caps, [a, b] = an ? [13, 26] : [50, 150]; if (!n || (cfg.tamanho === 'curta' ? n > a : cfg.tamanho === 'media' ? n <= a || n > b : n <= b)) return false }
  if (cfg.fama && (cfg.fama === 'famosas' ? m.popularity < 60000 : m.popularity > 20000)) return false;
  const cl = CLIMA[cfg.clima]; if (cl && (!cl[1].some(k => m.genres.includes(k) || m.tags.some(t => t.name === k && t.rank >= 60)) || cl[2].some(tem))) return false;
  if (danger && !pesada(m)) return false;
  if (cfg.evita.some(tem)) return false; if (cfg.quer.length && !(cfg.modo === 'todos' ? cfg.quer.every(tem) : cfg.quer.some(tem))) return false;
  // continuação de algo que a pessoa não viu não serve
  m.antes = relId(m, ['PREQUEL', 'PARENT']).filter(n => n.type === m.type && n.format !== 'MUSIC'); if (!cfg.continua && m.antes.length && !m.antes.some(n => conhecidas.has(n.id) || marcas[n.id]?.f === 'K')) return false;
  return true }
function nota(m) {
  let s = 0, p = 0; const a = refs.length ? affRefs() : aff;
  for (const t of m.tags) { if (t.rank < 35) continue; const w = t.rank / 100; s += (a[t.name] || 0) * w; p += w * .5 } for (const g of m.genres) { s += (a[g] || 0) * .8; p += .4 }
  s = s / Math.sqrt(1 + p) * 1.7 * ({ certo: 1.35, ousado: .5 }[cfg.ousadia] || 1); if (m.rec) s += Math.min(.9, Math.log10(1 + m.rec) * .35); if (m.mist) s += .16 + .08 * m.mist.length; s += ((m.averageScore || 62) - 68) / 45; if (m.popularity > 250000) s -= .25; if (m.popularity < 1500 && cfg.fama !== 'escondidas') s -= .3; return s }
let cacheRefs = '', affR = {};
function affRefs() { const k = refs.map(r => r.id).join(); if (k !== cacheRefs) { cacheRefs = k; affR = {}; for (const r of refs) { for (const g of r.genres) affR[g] = (affR[g] || 0) + .5 / refs.length; for (const t of r.tags) if (t.rank >= 50) affR[t.name] = (affR[t.name] || 0) + t.rank / 100 / refs.length } } return affR }
const temasDe = m => [...new Set([...m.tags.filter(t => t.rank >= 55 && !t.isMediaSpoiler && NOMES[t.name]).map(t => t.name), ...m.genres])];
function motivo(m) {
  const a = refs.length ? affRefs() : aff, dela = temasDe(m), ped = cfg.quer.filter(k => dela.includes(k));
  const f = [...ped, ...dela.filter(k => !ped.includes(k) && (a[k] || 0) > .05).sort((x, y) => (a[y] || 0) * (GEN[y] ? .7 : 1) - (a[x] || 0) * (GEN[x] ? .7 : 1))].slice(0, 3), txt = f.length ? 'Tem ' + juntaE(f.map(k => NOMES[k].toLowerCase())) : '';
  const seg = m.antes?.find(n => conhecidas.has(n.id)); if (seg) return `Continuação de “${titulo(seg)}”.` + (txt ? ` ${txt}.` : '');
  const ori = relId(m, ['SOURCE', 'ADAPTATION', 'ALTERNATIVE']).find(n => conhecidas.has(n.id)); if (ori) return `Outra versão de “${titulo(ori)}”, que está na sua lista.` + (txt ? ` ${txt}.` : '');
  if (m.por) return `No AniList, quem gosta de “${m.por}” recomenda esta.` + (txt ? ` ${txt}.` : '');
  if (m.mist?.length) { const l = [...m.mist].sort((x, y) => (citadas.get(x) || 0) - (citadas.get(y) || 0)).slice(0, 2); return (l.length > 1 ? `Junta o que há em “${l[0]}” e em “${l[1]}”.` : `No mesmo estilo de “${l[0]}”.`) + (txt ? ` ${txt}.` : '') }
  const base = refs.length ? refs.map(r => ({ t: titulo(r), w: 1, x: temasDe(r) })) : amadas; let melhor = null, mv = 0; for (const b of base) { const c = b.x.filter(k => f.includes(k)).length * (1 + Math.min(b.w, 2) * .15), z = c / (1 + .25 * (citadas.get(b.t) || 0)); if (c > 1.4 && z > mv) { mv = z; melhor = b } }
  return txt ? txt + (melhor ? `, como “${melhor.t}”.` : '.') : m.averageScore >= 75 ? 'Uma das bem avaliadas no AniList.' : 'Uma surpresa fora do seu costume.' }
/* cada tipo vira um recorte da busca do AniList */
const RECORTE = { anime: { y: 'ANIME', f: ['TV', 'TV_SHORT', 'ONA', 'OVA'] }, filme: { y: 'ANIME', f: ['MOVIE'] }, ver: { y: 'ANIME', f: ['TV', 'TV_SHORT', 'ONA', 'OVA', 'MOVIE'] }, manga: { y: 'MANGA', f: ['MANGA', 'ONE_SHOT'], c: 'JP' }, manhwa: { y: 'MANGA', f: ['MANGA', 'ONE_SHOT'], c: 'KR' }, manhua: { y: 'MANGA', f: ['MANGA', 'ONE_SHOT'], c: 'CN' }, novel: { y: 'MANGA', f: ['NOVEL'] } };
const soAnime = () => cfg.temporadas.length || cfg.anoTemp;
function tipoDaVez() { if (soAnime()) { const t = cfg.tipos.filter(x => x === 'anime' || x === 'filme'); return t.length ? sorteia(t) : 'anime' } if (cfg.tipos.length) return sorteia(cfg.tipos); if (cfg.mistura === 'anime' && Math.random() < .85) return sorteia(['anime', 'anime', 'filme']); if (cfg.mistura === 'leitura' && Math.random() < .9) return sorteia(['manga', 'manga', 'manhwa', 'manhwa', 'manhua']); const g = amadas.length ? amadas.map(a => a.k) : []; return g.length && Math.random() < .55 ? sorteia(g) : sorteia(['anime', 'anime', 'filme', 'manga', 'manga', 'manhwa', 'manhua']) }
const guarda = l => { for (const m of l) if (m && serve(m)) reserva.set(m.id, { ...reserva.get(m.id), ...m }) };
const folhas = new Map(), zeraReserva = () => { reserva.clear(); folhas.clear() };
async function porTema(k = tipoDaVez()) {
  const r = RECORTE[k], a = refs.length ? affRefs() : aff, pedidos = [], v = { y: r.y, f: r.f, c: r.c, s: [sorteia(['SCORE_DESC', 'POPULARITY_DESC', 'POPULARITY_DESC', 'FAVOURITES_DESC', 'TRENDING_DESC'])] };
  const poe1 = t => { pedidos.push(t); if (GEN[t]) v.g = [...(v.g || []), t]; else v.t = [...(v.t || []), t] };
  if (cfg.quer.length) (cfg.modo === 'todos' ? cfg.quer : [sorteia(cfg.quer)]).forEach(poe1);
  else if (CLIMA[cfg.clima]) poe1(sorteia(CLIMA[cfg.clima][1]));
  else if (danger) poe1(sorteiaPesado(a));
  else { const bons = Object.entries(a).filter(([t, w]) => w > .12 && NOMES[t] && !cfg.evita.includes(t)).sort((x, y) => y[1] - x[1]).slice(0, cfg.ousadia === 'certo' ? 12 : 26); if (bons.length && !(cfg.ousadia === 'ousado' && Math.random() < .55)) { let z = Math.random() * bons.reduce((s, b) => s + b[1] ** 1.5, 0); for (const b of bons) { z -= b[1] ** 1.5; if (z <= 0) { poe1(b[0]); break } } } else if (Math.random() < .7) poe1(sorteia(Object.keys(GEN).filter(g => g !== 'Ecchi' && !cfg.evita.includes(g)))) }
  if (cfg.tamanho && r.y === 'MANGA' && await porTamanho(k, pedidos)) return true;
  if (+cfg.nota) v.n = +cfg.nota - 1; if (cfg.completas) v.st = 'FINISHED';
  if (cfg.publico.length) v.t = [...(v.t || []), sorteia(cfg.publico)];
  if (cfg.epocas.length) { const e = EPOCA[sorteia(cfg.epocas)]; if (e) { v.dg = e[1] * 10000; v.dl = (e[2] + 1) * 10000 } }
  if (cfg.temporadas.length) v.se = sorteia(cfg.temporadas); if (cfg.anoTemp) v.sy = +cfg.anoTemp;
  if (cfg.fama === 'famosas') v.pg = 59999; if (cfg.fama === 'escondidas') { v.pl = 20001; v.s = [sorteia(['SCORE_DESC', 'POPULARITY_DESC', 'FAVOURITES_DESC'])] }
  if (cfg.tamanho) { const an = r.y === 'ANIME', [x, z] = an ? [13, 26] : [50, 150], g = an ? 'eg' : 'cg', l = an ? 'el' : 'cl'; if (cfg.tamanho !== 'curta') v[g] = cfg.tamanho === 'media' ? x : z; else v[g] = 0; if (cfg.tamanho !== 'longa') v[l] = (cfg.tamanho === 'curta' ? x : z) + 1 }
  const q = `query($y:MediaType,$f:[MediaFormat],$c:CountryCode,$g:[String],$t:[String],$s:[MediaSort],$p:Int,$n:Int,$st:MediaStatus,$dg:FuzzyDateInt,$dl:FuzzyDateInt,$se:MediaSeason,$sy:Int,$pg:Int,$pl:Int,$eg:Int,$el:Int,$cg:Int,$cl:Int){Page(page:$p,perPage:40){pageInfo{hasNextPage} media(type:$y,format_in:$f,countryOfOrigin:$c,genre_in:$g,tag_in:$t,sort:$s,isAdult:false,averageScore_greater:$n,status:$st,startDate_greater:$dg,startDate_lesser:$dl,season:$se,seasonYear:$sy,popularity_greater:$pg,popularity_lesser:$pl,episodes_greater:$eg,episodes_lesser:$el,chapters_greater:$cg,chapters_lesser:$cl){${CAMPOS}}}}`;
  // omite os vazios: o AniList trata nulo como filtro
  const usa = Object.fromEntries(Object.entries(v).filter(([, x]) => x != null)), limpa = q.replace(/(\w+):\$(\w+),?/g, (t, n, x) => x === 'p' || x in usa ? t : '').replace(/\$(\w+):(\[?\w+\]?),?/g, (t, x) => x === 'p' || x in usa ? t : '');
  // recorte pequeno: percorre as páginas em ordem e não repete a que já veio
  if (nFiltros()) { delete usa.s; usa.s = [cfg.fama === 'escondidas' ? 'SCORE_DESC' : 'POPULARITY_DESC']; const ch = JSON.stringify([usa, cfg]), pg = (folhas.get(ch) ?? 0) + 1; if (pg > 90) return false; const d = await api(limpa, { ...usa, p: pg }); folhas.set(ch, d.Page.pageInfo.hasNextPage ? pg : 99); guarda(d.Page.media); return true }
  let p = 1 + Math.floor(Math.random() ** 1.5 * 6), d = await api(limpa, { ...usa, p }); if (!d.Page.media.length && p > 1) d = await api(limpa, { ...usa, p: 1 }); guarda(d.Page.media) }
let usadas = new Set();
async function porRecomendacao() {
  let base = refs.length ? refs.map(r => ({ i: r.id, t: titulo(r) })) : amadas.filter(a => !usadas.has(a.i)); if (!refs.length) { if (base.length < 5) { usadas.clear(); base = amadas } base = base.map(b => [b, b.w * Math.random() / (1 + .3 * (citadas.get(b.t) || 0))]).sort((a, b) => b[1] - a[1]).slice(0, 9).map(x => x[0]); base.forEach(b => usadas.add(b.i)) } if (!base.length) return false;
  // tudo em uma chamada só: o AniList corta depois de umas dez seguidas
  const nome = new Map(base.map(b => [b.i, b.t])), d = await api(`query($i:[Int]){Page(perPage:10){media(id_in:$i){id recommendations(sort:RATING_DESC,perPage:12){nodes{rating mediaRecommendation{${CAMPOS}}}}}}}`, { i: base.slice(0, 10).map(b => b.i) }), c = new Map();
  for (const m of d.Page.media) for (const n of m.recommendations.nodes) { const x = n.mediaRecommendation; if (!x || n.rating < 1) continue; const y = c.get(x.id) || { ...x, rec: 0, pores: [] }; y.rec = Math.max(y.rec, n.rating); y.pores.push(nome.get(m.id)); c.set(x.id, y) }
  const l = [...c.values()].filter(serve); guarda(l); return l.length > 0 }
/* sem tipo escolhido, a mão sempre tem coisa para assistir e para ler */
const doisLados = () => !cfg.tipos.length && cfg.mistura === 'gosto' && !refs.length && !danger && !soAnime() && !cfg.publico.length;
/* tira da reserva uma mão variada */
function escolhe(n, ja, folga = false) {
  const l = [...reserva.values()].filter(serve).map(m => ({ m, v: nota(m) + Math.random() * ({ certo: .3, ousado: 1.8 }[cfg.ousadia] || .8) + (cfg.mistura !== 'gosto' && (m.type === 'ANIME') === (cfg.mistura === 'anime') ? 1 : 0) })).sort((a, b) => b.v - a.v), mista = !folga && cfg.tipos.length !== 1 && !soAnime(), out = [], usa = new Set(ja.map(m => m.id)), cont = {}, forte = {}, org = {}, tetoO = Math.max(2, Math.ceil((n + ja.length) / 6)); for (const m of ja) { if (m.por) org[m.por] = (org[m.por] || 0) + 1; }
  const dois = !folga && doisLados(), tetoG = Math.ceil((n + ja.length) * .7), tetoM = Math.ceil((n + ja.length) * .35), gr = { ANIME: 0, MANGA: 0 }; let mix = 0; for (const m of ja) { gr[m.type]++; if (m.mist) mix++ } ja.forEach(m => { cont[tipoDe(m)] = (cont[tipoDe(m)] || 0) + 1 });
  const lig = new Set(ja.flatMap(m => m.relations.edges.map(e => e.node.id))), teto = Math.ceil((n + ja.length) / Math.max(2, Math.min(3, cfg.tipos.length || 3))) + 1;
  const minimo = refs.length || !perfil || nFiltros() || danger || cfg.ousadia === 'ousado' ? -9 : -.15;
  for (const { m, v } of l) { if (out.length >= n) break; if (v < minimo) break; if (usa.has(m.id) || lig.has(m.id)) continue; const k = tipoDe(m), f = temasDe(m)[0]; if (mista && (cont[k] || 0) >= teto) continue; if (!folga && !nFiltros() && !danger && (forte[f] || 0) >= 3) continue;
    if (dois && (gr[m.type] >= tetoG || m.mist && mix >= tetoM || k === 'filme' && (cont.filme || 0) >= tetoO)) continue;
    if (m.pores) { const p = [...m.pores].sort((a, b) => (org[a] || 0) - (org[b] || 0) || (citadas.get(a) || 0) - (citadas.get(b) || 0))[0]; if (!refs.length && !folga && (org[p] || 0) >= tetoO) continue; m.por = p; org[p] = (org[p] || 0) + 1 }
    gr[m.type]++; if (m.mist) mix++;
    cont[k] = (cont[k] || 0) + 1; forte[f] = (forte[f] || 0) + 1; usa.add(m.id); m.relations.edges.forEach(e => lig.add(e.node.id)); out.push(m) }
  return out }
async function girar() {
  soltaAvulsa(); if (movel()) tela('mesa'); else $('filtros').open = false;
  const eu = ++giro, vivo = () => eu === giro, leva = +cfg.qtd; for (const m of mao) if (!m.aberta && !m.fim && !refs.length) { delete m.img; delete m.pronta; reserva.set(m.id, m) }
  mao = []; sel = 0; QTD = leva; procurando = true; parado = false; embaralhaCena(vivo); desenha();
  const poeNaMao = (folga, max = leva) => { for (const m of escolhe(Math.max(0, max - mao.length), mao, folga)) { reserva.delete(m.id); m.motivo = motivo(m); cita(m.motivo); mao.push(m) } desenha(); return mao.length >= leva };
  // se o AniList mandar esperar e a reserva der conta, fecha a mão com ela
  const passo = async p => { let fim = false; const f = p.finally(() => { fim = true }); f.catch(() => { }); while (!fim && vivo()) { await Promise.race([f, espera(300)]); if (!fim && livre - Date.now() > 4000 && [...reserva.values()].filter(serve).length >= leva - mao.length) return true } await f; return false };
  const conta = () => diz(`${mao.length} de ${leva} cartas. Procurando mais.`);
  try {
    if ([...reserva.values()].filter(serve).length >= leva * 1.6) poeNaMao();
    for (let i = 0, vazias = 0; i < 9 && vazias < 5 && mao.length < leva && vivo() && !parado; i++) { conta(); const antes = mao.length; const tem = refs.length || amadas.length;
      const pausou = await passo((async () => { if (!tem || soAnime() && i) await porTema(); else if (!i && !mao.length) { const [a, b] = await Promise.all([porRecomendacao(), porMistura()]); if (!a && !b) await porTema() } else if (doisLados() && mao.some(m => m.type === 'MANGA') && mao.filter(m => m.type === 'ANIME').length < leva * .3) await porTema('ver'); else if (doisLados() && mao.filter(m => m.type === 'MANGA').length < leva * .3) await porTema(sorteia(['manga', 'manhwa', 'manhua'])); else if (nFiltros() > 1 ? i % 2 : i % 3 === 1) await porTema(); else if (!(await (i % 3 === 2 ? porMistura() : porRecomendacao()))) await porTema() })());
      if (!vivo()) return; if (pausou) break; if (poeNaMao(false, !i && tem ? Math.ceil(leva * .6) : leva)) break; vazias = mao.length > antes ? 0 : vazias + 1 }
    if (!vivo()) return; if (mao.length < leva && !parado) { poeNaMao(); poeNaMao(true) } procurando = false; QTD = mao.length || leva;
    diz(mao.length ? `${mao.length} cartas na mesa.` + (mao.length < leva && !parado ? ' Não achei mais com esses filtros agora.' : cfg.volta === 'nunca' ? ' As que você virar não voltam mais.' : ` As que você virar não voltam por ${prazo()} dias.`) : parado ? 'Busca parada.' : 'Nada novo passou nos filtros. Tire algum e gire de novo.');
  } catch (e) { if (!vivo()) return; procurando = false; QTD = mao.length || leva; diz(e.message) }
  desenha(); setTimeout(() => adianta(eu), 4000) }
/* deixa a próxima mão meio pronta */
async function adianta(eu) { try { for (let i = 0; i < 3 && eu === giro && !document.hidden && !procurando && [...reserva.values()].filter(serve).length < +cfg.qtd * 2.5; i++) if (!i && doisLados()) { const n = t => [...reserva.values()].filter(m => m.type === t).length; await porTema(n('ANIME') < 8 ? 'ver' : n('MANGA') < 8 ? sorteia(['manga', 'manhwa', 'manhua']) : undefined) } else await [porTema, porRecomendacao, porMistura][i % 3]() || i % 3 && await porTema() } catch { } }

/* ---------- marcações ---------- */
const guardaMarca = (m, f, extra = {}) => { marcas[m.id] = { f, t: titulo(m), k: tipoDe(m), c: m.coverImage.large, u: m.siteUrl, d: Date.now(), x: temasDe(m).slice(0, 8), ...extra }; poe('marcas', marcas) };
const soltaMarca = id => { delete marcas[id]; poe('marcas', marcas) };
async function marca(m, f) {
  if (!m?.aberta) return; const antes = m.fim; if (antes) { const id = marcas[m.id]?.e; soltaMarca(m.id); m.fim = null; if (id && token()) api('mutation($i:Int){DeleteMediaListEntry(id:$i){deleted}}', { i: id }, true).catch(() => diz('Tirei daqui, mas o AniList não confirmou a remoção.')) }
  if (antes !== f) {
    m.fim = f; guardaMarca(m, f);
    if (f === 'Q' && token()) api('mutation($i:Int){SaveMediaListEntry(mediaId:$i,status:PLANNING){id}}', { i: m.id }, true).then(d => { if (marcas[m.id]?.f === 'Q') { marcas[m.id].e = d.SaveMediaListEntry.id; poe('marcas', marcas) } }).catch(() => diz(`“${titulo(m)}” ficou na lista deste aparelho, mas o AniList não salvou.`));
    if (f === 'X' && m !== avulsa) { const p = mao.findIndex((x, i) => i > sel && x.aberta && !x.fim); if (p >= 0) sel = p } }
  recalcula(); desenha() }

/* ---------- cartas ---------- */
const toque = matchMedia('(pointer:coarse)').matches, semMov = matchMedia('(prefers-reduced-motion:reduce)'), quieto = () => semMov.matches || cfg.anima === 'sem', ritmo = () => cfg.anima === 'rapida' ? .45 : 1;
let lugares = [], soVerso = false, cena = 0;
const prepara = m => { if (m.img) return; m.img = el('img', { alt: '' }); const ok = () => { if (!m.pronta) { m.pronta = true; desenha(); if (cfg.auto) viraProntas() } }; m.img.onload = ok; m.img.onerror = () => { m.img.style.visibility = 'hidden'; ok() }; setTimeout(ok, 6000); m.img.src = m.coverImage.extraLarge || m.coverImage.large };
const fechadas = () => mao.filter(m => m.pronta && !m.aberta);
function abre(m, escolheEsta = true) { if (!m || m.aberta || !m.pronta) return; m.aberta = true; if (toque && escolheEsta && cfg.vibra) navigator.vibrate?.(9); vistos[m.id] = DIA(); const ks = Object.keys(vistos); if (ks.length > 3000) for (const k of ks) if (DIA() - vistos[k] >= prazo()) delete vistos[k]; poe('vistos', vistos); olhaFonte(m); const i = mao.indexOf(m); if (escolheEsta || !mao[sel]?.aberta) sel = i; desenha() }
let virando = false; async function viraProntas() { if (virando) return; virando = true; while (!soVerso && !cena && fechadas().length) { abre(fechadas()[0], false); await espera(quieto() ? 0 : 130 * ritmo()) } virando = false }
function lugar(i) {
  const verso = el('span', { class: 'verso' }), capa = el('span', { class: 'capa' }), nome = el('span', { class: 'nome' }), rap = el('div', { class: 'rapidos' }),
    btn = el('button', { class: 'carta', 'data-i': i, onclick() { const m = mao[i]; if (!m || soVerso) return; soltaAvulsa(); if (!m.aberta) { abre(m); return } sel = i; desenha(); folha(true) } }, el('span', { class: 'giro' }, verso, capa), nome);
  return { li: el('li', { class: 'lugar', style: '--n:' + i }, btn, rap), btn, capa, nome, rap, chave: '' } }
function pinta(L, i) {
  const m = soVerso ? null : mao[i], est = !m?.pronta ? 'vazia' : m.aberta ? 'virada' : 'pronta';
  L.li.className = 'lugar ' + est + (procurando && est === 'vazia' ? ' busca' : '') + (i === sel ? ' sel' : '') + (m && (m.fim === 'X' || m.fim === 'K') ? ' fora' : ''); L.btn.disabled = est === 'vazia'; L.btn.setAttribute('aria-pressed', String(est === 'virada' && i === sel));
  if (est === 'virada') L.btn.removeAttribute('aria-label'); else L.btn.setAttribute('aria-label', est === 'pronta' ? `Virar a carta ${i + 1}` : `Carta ${i + 1}`);
  const et = est === 'virada' && !m.fim ? etiqueta(m) : '', k = est + (m ? m.id + (m.fim || '') + (marcas[m.id]?.o ?? '') + et : procurando), julga = m?.fim === 'K' && marcas[m.id]?.o == null; if (k === L.chave) return; L.chave = k; const tinha = L.rap.contains(document.activeElement);
  L.nome.textContent = est === 'virada' ? titulo(m) : est === 'pronta' ? toque ? 'Toque para virar' : 'Clique para virar' : procurando ? 'Buscando' : '';
  L.capa.replaceChildren(...(m?.pronta ? [m.img, el('span', { class: 'tipo ' + tipoDe(m) }, TIPOS[tipoDe(m)]), m.fim ? el('span', { class: 'selo' }, selo(m)) : et ? el('span', { class: 'tem-fonte' }, et) : null].filter(Boolean) : []));
  L.rap.replaceChildren(...(est !== 'virada' ? [] : m.fim ? [[m.fim, 'Desfazer']] : [['K', 'Já vi'], ['X', 'Não gostei']]).map(([f, n]) => el('button', { 'aria-label': n + ': ' + titulo(m), onclick() { sel = i; marca(m, f) } }, m.fim ? ic('volta') : null, n)));
  if (est === 'virada' && julga) L.rap.replaceChildren(...OPINIOES.map(([o, n]) => el('button', { 'aria-label': `${n}: ${titulo(m)}`, onclick() { sel = i; opina(m.id, o) } }, n)));
  if (tinha) (L.rap.querySelector('button') || L.btn).focus({ preventScroll: true }) }
function desenhaGrade() { nomeia(mao); const g = $('grade'), total = mao.length || procurando ? QTD : 0; while (lugares.length > total) lugares.pop().li.remove(); while (lugares.length < total) { const L = lugar(lugares.length); lugares.push(L); g.append(L.li) } lugares.forEach(pinta) }
function desenha() {
  const foco = document.activeElement?.dataset?.i; $('girar').textContent = procurando ? 'Parar' : 'Girar'; $('giraNav').lastElementChild.textContent = procurando ? 'Parar' : 'Girar'; $('giraNav').classList.toggle('girando', procurando); mao.forEach(prepara);
  if (!cena) desenhaGrade(); const n = cena || soVerso ? 0 : fechadas().length; $('virar').hidden = !n; $('virar').textContent = n > 1 ? `Virar as ${n} prontas` : 'Virar a pronta';
  if (foco != null && !cena && +foco !== sel) lugares[sel]?.btn.focus({ preventScroll: true }); tira() }
const centro = () => { const r = $('grade').getBoundingClientRect(), h = lugares[0]?.li.offsetHeight || 300; return { x: r.left + r.width / 2, y: Math.max(r.top, 0) + h / 2 + 20 } };
const ate = (li, c) => { const r = li.getBoundingClientRect(); return [c.x - r.left - r.width / 2, c.y - r.top - r.height / 2] };
/* junta, embaralha e distribui; a busca corre por baixo */
async function embaralhaCena(vivo) {
  const eu = Date.now() + Math.random(), rt = ritmo(), g = $('grade'), vale = () => cena === eu && vivo(); cena = eu; g.classList.add('cena'); lugares.forEach(L => L.li.getAnimations().forEach(a => a.cancel()));
  if (quieto() || document.hidden) { cena = 0; g.classList.remove('cena'); g.replaceChildren(); lugares = []; desenha(); if (cfg.auto) viraProntas(); return }
  if (innerWidth > 820) document.querySelector('.esq').scrollTop = 0; else if (lugares.length) document.querySelector('.mesa').scrollIntoView();
  try {
    if (lugares.length) {
      lugares.forEach(L => { L.li.classList.remove('virada', 'pronta', 'sel'); L.li.classList.add('vazia'); L.btn.disabled = true; L.rap.replaceChildren() }); await espera(340 * rt); if (!vale()) return;
      const c = centro(), l = lugares.slice(0, 18); lugares.slice(18).forEach(L => L.li.style.visibility = 'hidden'); const pos = l.map(L => ate(L.li, c));
      await Promise.race([espera(1100), Promise.all(l.map((L, i) => L.li.animate([{ transform: 'none' }, { transform: `translate(${pos[i][0]}px,${pos[i][1]}px) rotate(${(i % 5 - 2) * 3}deg)` }], { duration: 380 * rt, delay: i * 16 * rt, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).finished))]); if (!vale()) return;
      if (rt === 1) await Promise.race([espera(1100), Promise.all(l.map((L, i) => { const b = `translate(${pos[i][0]}px,${pos[i][1]}px)`, d = (i % 2 ? 1 : -1) * (innerWidth <= 820 ? 36 : 70 + i % 4 * 16), p = s => `translate(${pos[i][0] + s * d}px,${pos[i][1] - 10}px) rotate(${s * d / 9}deg)`; return L.li.animate([{ transform: b + ' rotate(0)' }, { transform: p(1), offset: .28 }, { transform: b + ' rotate(0)', offset: .5 }, { transform: p(-1), offset: .78 }, { transform: b + ' rotate(0)' }], { duration: 760, easing: 'ease-in-out', fill: 'both' }).finished }))]); if (!vale()) return }
    g.replaceChildren(); lugares = []; soVerso = true; desenhaGrade(); const c = centro();
    await Promise.race([espera(2200), Promise.all(lugares.map((L, i) => { const [x, y] = ate(L.li, c); return L.li.animate([{ transform: `translate(${x}px,${y}px) rotate(${(i % 7 - 3) * 4}deg)`, opacity: i < 18 ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 460 * rt, delay: Math.min(i, 18) * 48 * rt, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }).finished }))])
  } catch { } finally { if (cena === eu) { cena = 0; soVerso = false; g.classList.remove('cena'); if (vivo()) { desenha(); if (cfg.auto) viraProntas() } } } }

/* ---------- painel ---------- */
/* trailer: mostra só a imagem e carrega o vídeo quando a pessoa clica */
function trailer(m) {
  const id = m.trailer?.id, yt = m.trailer?.site === 'youtube'; if (!id || !/^[\w-]{5,24}$/.test(id) || !yt && m.trailer.site !== 'dailymotion') return null;
  const fora = yt ? 'https://www.youtube.com/watch?v=' + id : 'https://www.dailymotion.com/video/' + id, caixa = el('div', { class: 'video' });
  caixa.append(el('button', { 'aria-label': 'Tocar o trailer de ' + titulo(m), onclick() { caixa.replaceChildren(el('iframe', { src: yt ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : `https://www.dailymotion.com/embed/video/${id}?autoplay=1`, title: 'Trailer de ' + titulo(m), allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })); caixa.firstChild.focus() } }, el('img', { src: yt ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : 'https://www.dailymotion.com/thumbnail/video/' + id, alt: '', onerror() { this.remove() } }), el('span', {}, ic('toca'), 'Tocar trailer')));
  return el('div', { class: 'trailer' }, caixa, el('p', {}, el('a', { href: fora, target: '_blank', rel: 'noopener' }, `Abrir no ${yt ? 'YouTube' : 'Dailymotion'}`))) }
const acoes = m => { const b = (f, i, n, c) => el('button', { class: c, onclick: () => marca(m, f) }, ic(m.fim === f ? 'volta' : i), m.fim === f ? (f === 'Q' ? 'Tirar da minha lista' : 'Desfazer') : n); return el('div', { class: 'acoes' }, m.fim === 'K' ? el('div', { class: 'opiniao' }, el('p', {}, 'O que você achou?'), segmento(OPINIOES, marcas[m.id]?.o, o => opina(m.id, o, false), 'Opinião ')) : null, b('Q', 'guarda', m.type === 'ANIME' ? 'Quero assistir' : 'Quero ler', 'quero'), b('X', 'nao', 'Não gostei'), b('K', 'certo', 'Já vi')) };
const folha = (v, hist = true) => { if (v && !movel()) return; const t = $('tira'); if (v === t.classList.contains('aberta')) return; t.style.transform = ''; t.classList.toggle('aberta', v); $('veu').classList.toggle('aberta', v); if (hist) camada(v ? 'folha' : telaAtual === 'mesa' ? null : telaAtual); if (v) { t.scrollTop = 0; t.focus({ preventScroll: true }) } else { t.querySelector('iframe')?.remove(); soltaAvulsa(); tiraAtual = ''; tiraDe = null; tira(); if ($('dlgLista').open) desenhaLista(); else lugares[sel]?.btn.focus({ preventScroll: true }) } };
/* gestos na folha: arrasta para baixo fecha, para os lados troca de carta */
{ const t = $('tira'); let x0, y0, eixo; t.addEventListener('touchstart', e => { if (!t.classList.contains('aberta') || e.touches.length > 1 || e.target.closest('iframe')) { eixo = 'nao'; return } if (e.target.closest('.trilho')) { eixo = 'nao'; return } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; eixo = '' }, { passive: true });
  t.addEventListener('touchmove', e => { if (eixo === 'nao' || x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!eixo) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; eixo = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : dy > 0 && t.scrollTop <= 0 ? 'y' : 'nao' } if (eixo === 'nao') return; e.preventDefault(); t.style.transition = 'none'; t.style.transform = eixo === 'y' ? `translateY(${Math.max(0, dy)}px)` : `translateX(${dx * .45}px)` }, { passive: false });
  t.addEventListener('touchend', e => { if (eixo !== 'x' && eixo !== 'y') return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; t.style.transition = 'transform .2s'; t.style.transform = ''; if (eixo === 'y' && dy > 110) folha(false); if (eixo === 'x' && !avulsa && Math.abs(dx) > 70) { const ab = mao.map((m, i) => m.aberta ? i : -1).filter(i => i >= 0), k = ab.indexOf(sel) + (dx < 0 ? 1 : -1); if (ab[k] != null) { sel = ab[k]; desenha(); t.scrollTop = 0 } } eixo = 'nao' }) }

/* ---------- telas do celular ---------- */
let tiraAtual = '', tiraDe = null;
function tira() {
  const t = $('tira'), m = avulsa || (cena || !mao[sel]?.aberta ? null : mao[sel]), tem = !m && !cena && fechadas().length > 0, k = m ? m.id + (m.fim || '') + (marcas[m.id]?.o ?? '') : 'v' + procurando + tem + !!cena; if (k === tiraAtual) return; tiraAtual = k;
  // ao marcar, troca só os botões, para não parar o trailer
  if (m && tiraDe === m) { const a = t.querySelector('.acoes'), bs = [...a.querySelectorAll('button')], at = document.activeElement, i = bs.length - bs.indexOf(at), f = at?.dataset?.f; a.replaceWith(acoes(m)); if (bs.includes(at)) { const n = [...t.querySelectorAll('.acoes button')]; (n.find(x => f && x.dataset.f === f) || n[n.length - i])?.focus({ preventScroll: true }) } pintaEstante(m); return }
  tiraDe = m; clearTimeout(relogio); t.replaceChildren();
  if (!m) { t.append(el('div', { class: 'vazio' }, el('i'), el('h2', {}, tem ? 'Vire uma carta' : procurando ? 'Embaralhando' : 'Sua próxima obra'), el('p', {}, tem ? 'As cartas acesas já têm uma obra. Escolha qualquer uma para virar, enquanto as outras chegam.' : procurando ? 'Procurando no AniList o que combina com você.' : 'Gire para receber as cartas. Cada uma esconde uma obra que você ainda não viu.'))); return }
  $('ambiente').style.backgroundImage = `url("${m.coverImage.large.replace(/["\\\n]/g, '')}")`; montaFicha(m, t) }

async function partilha(m, b) { const d = { title: titulo(m), text: `${titulo(m)}, que saiu para mim no Magnum Opus`, url: urlOk(m.siteUrl) || location.href }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.text + ': ' + d.url); b.textContent = 'Copiado' } } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Não consegui copiar' } }

/* ---------- filtros ---------- */
let pincel = 'quer';
function listaFiltros() {
  const f = (k, x) => () => { cfg[k] = Array.isArray(cfg[k]) ? cfg[k].filter(y => y !== x) : '' }, tmp = cfg.temporadas.map(x => [TEMPORADA[x].split(' (')[0], f('temporadas', x)]);
  return [...(CLIMA[cfg.clima] ? [[CLIMA[cfg.clima][0], f('clima')]] : []), ...cfg.quer.map(k => [NOMES[k], f('quer', k)]), ...cfg.evita.map(k => ['Sem ' + NOMES[k].toLowerCase(), f('evita', k), true]), ...cfg.epocas.map(k => [EPOCA[k][0], f('epocas', k)]), ...tmp, ...(cfg.anoTemp ? [['Temporadas de ' + cfg.anoTemp, f('anoTemp')]] : []), ...cfg.publico.map(k => [k, f('publico', k)]), ...(cfg.tamanho ? [[TAMANHO[cfg.tamanho], f('tamanho')]] : []), ...(cfg.fama ? [[FAMA[cfg.fama], f('fama')]] : []), ...(+cfg.nota ? [['Nota ' + cfg.nota + ' ou mais', () => { cfg.nota = '0' }]] : []), ...(cfg.completas ? [['Completas', () => { cfg.completas = false }]] : []), ...refs.map(x => ['Como ' + titulo(x), () => { refs = refs.filter(y => y !== x); zeraReserva() }])] }
const nFiltros = () => listaFiltros().length;
function mudou() { salvaCfg(); desenhaFiltro() }
function desenhaFiltro() {
  $('tipos').replaceChildren(el('b', {}, 'Sortear'), ...[['', 'Tudo'], ...Object.entries(TIPOS)].map(([k, n]) => { const on = k ? cfg.tipos.includes(k) : !cfg.tipos.length; return el('button', { class: 'ficha' + (on ? ' sim' : ''), 'aria-pressed': String(on), 'data-t': k, onclick() { cfg.tipos = !k ? [] : on ? cfg.tipos.filter(x => x !== k) : [...cfg.tipos, k]; mudou(); $('tipos').querySelector(`[data-t="${k}"]`).focus() } }, n) }));
  const st = k => cfg.quer.includes(k) ? 'sim' : cfg.evita.includes(k) ? 'nao' : '';
  $('pincel').replaceChildren(...[['quer', 'Quero'], ['evita', 'Evitar']].map(([p, n]) => el('button', { class: p + (pincel === p ? ' on' : ''), 'aria-pressed': String(pincel === p), onclick() { pincel = p; desenhaFiltro(); $('pincel').querySelector('.' + p).focus() } }, n)));
  $('dicaPincel').textContent = pincel === 'quer' ? 'Escolha o que você quer ver.' : 'Escolha o que não pode aparecer.';
  for (const [id, l] of [['fichas', GEN], ['fichasT', TAG]]) $(id).replaceChildren(...Object.entries(l).map(([k, n]) => el('button', { class: 'ficha ' + st(k), 'data-k': k, 'aria-label': n + ({ sim: ', pedido', nao: ', evitado' }[st(k)] || ''), onclick() { const ja = cfg[pincel].includes(k); cfg.quer = cfg.quer.filter(x => x !== k); cfg.evita = cfg.evita.filter(x => x !== k); if (!ja) cfg[pincel].push(k); mudou(); [...$(id).children].find(b => b.dataset.k === k).focus() } }, n)));
  $('linhaModo').hidden = cfg.quer.length < 2;
  const grupo = (id, ops, chave, varios) => $(id).replaceChildren(...ops.map(([k, n]) => { const on = varios ? cfg[chave].includes(k) : cfg[chave] === k; return el('button', { class: 'ficha' + (on ? ' sim' : ''), 'aria-pressed': String(on), 'data-k': k, onclick() { cfg[chave] = varios ? on ? cfg[chave].filter(x => x !== k) : [...cfg[chave], k] : on && chave !== 'qtd' ? '' : k; mudou(); [...$(id).children].find(b => b.dataset.k === k).focus() } }, n) }));
  const pares = o => Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]);
  grupo('gClima', pares(CLIMA), 'clima'); grupo('gEpoca', ['novas', '2020', '2010', '2000', '1990', '1980'].map(k => [k, EPOCA[k][0]]), 'epocas', true); grupo('gTemp', pares(TEMPORADA), 'temporadas', true); grupo('gPublico', pares(PUBLICO), 'publico', true); grupo('gTamanho', pares(TAMANHO), 'tamanho'); grupo('gFama', pares(FAMA), 'fama'); grupo('gQtd', ['6', '12', '18', '24'].map(n => [n, n + ' cartas']), 'qtd');
  const at = cfg.temporadas.length === 1 && cfg.temporadas[0] === AGORA && +cfg.anoTemp === ANO; $('gTemp').prepend(el('button', { class: 'ficha' + (at ? ' sim' : ''), 'aria-pressed': String(at), onclick() { cfg.temporadas = at ? [] : [AGORA]; cfg.anoTemp = at ? '' : String(ANO); mudou(); $('gTemp').firstChild.focus() } }, 'Temporada atual'));
  if (!$('anoTemp').options.length) $('anoTemp').append(el('option', { value: '' }, 'qualquer'), ...Array.from({ length: ANO - 1979 }, (_, i) => el('option', { value: ANO - i }, String(ANO - i)))); $('anoTemp').value = cfg.anoTemp; $('dicaTam').hidden = !cfg.tamanho;
  // etiquetas do que está ligado, cada uma se desliga num toque
  const l = listaFiltros(), et = ([n, tira, nao]) => el('button', { class: 'etiqueta' + (nao ? ' nao' : ''), 'aria-label': 'Tirar filtro: ' + n, onclick() { tira(); mudou() } }, n, ic('nao')); $('ativos').replaceChildren(...l.map(et)); $('resumo').textContent = l.length ? String(l.length) : ''; $('nFiltros').hidden = !l.length; $('nFiltros').textContent = l.length;
  $('refs').replaceChildren(...refs.map(r => el('button', { class: 'ficha sim', 'aria-label': 'Tirar ' + titulo(r), onclick() { refs = refs.filter(x => x !== r); zeraReserva(); desenhaFiltro() } }, titulo(r) + '  ×')));
  $('gostos').replaceChildren(...gostos.map(r => el('button', { type: 'button', class: 'ficha sim', 'aria-label': 'Tirar ' + titulo(r), onclick() { gostos = gostos.filter(x => x !== r); desenhaFiltro() } }, titulo(r) + '  ×'))); $('usaMao').disabled = gostos.length < 3; $('usaMao').textContent = gostos.length < 3 ? `Faltam ${3 - gostos.length}` : 'Usar estas';
  $('nota').value = cfg.nota; $('completas').checked = cfg.completas; $('auto').checked = cfg.auto; document.querySelectorAll('[name=modo]').forEach(x => x.checked = x.value === cfg.modo) }
function buscador(campo, lista, escolheu) {
  let t, n = 0; const some = () => lista.replaceChildren();
  campo.addEventListener('input', () => { clearTimeout(t); const q = campo.value.trim(), eu = ++n; if (q.length < 2) { some(); return } t = setTimeout(async () => { try { const d = await api(`query($q:String){Page(perPage:8){media(search:$q,isAdult:false,sort:SEARCH_MATCH){${LEVE} coverImage{medium}}}}`, { q }); if (eu !== n) return; lista.replaceChildren(...(d.Page.media.length ? d.Page.media.map(m => el('li', {}, el('button', { type: 'button', onclick() { escolheu(m); campo.value = ''; some(); campo.focus() } }, el('img', { src: m.coverImage.medium, alt: '' }), el('span', {}, titulo(m), el('small', {}, TIPOS[tipoDe(m)]))))) : [el('li', {}, 'Nada com esse nome.')])) } catch (e) { if (eu === n) lista.replaceChildren(el('li', {}, e.message)) } }, 450) });
  campo.addEventListener('keydown', e => { if (e.key === 'Escape') { some(); campo.value = '' } if (e.key === 'Enter') { e.preventDefault(); lista.querySelector('button')?.click() } }) }

/* ---------- temas ---------- */
const TEMAS = { opus: ['Opus', '#0b1f21'], sistema: ['Sistema', '#0b1330'], vitoriano: ['Vitoriano', '#16211c'], lua: ['Lua de sangue', '#16050a'], seita: ['Seita imortal', '#dce8e0'], necro: ['Necromante', '#110c1e'] };
function desenhaTemas() { const at = TEMAS[cfg.tema] ? cfg.tema : 'opus'; document.documentElement.dataset.tema = danger ? 'danger' : at; document.querySelector('meta[name=theme-color]').content = danger ? '#0c0b0a' : TEMAS[at][1]; $('nomeTema').textContent = TEMAS[at][0]; $('temas').style.setProperty('--anel', getComputedStyle(document.documentElement).getPropertyValue('--jb')); $('temas').replaceChildren(...Object.entries(TEMAS).map(([k, [n]]) => el('button', { 'data-t': k, 'aria-pressed': String(k === at), onclick() { cfg.tema = k; salvaCfg(); desenhaTemas(); $('temas').querySelector(`[data-t=${k}]`).focus() } }, el('i', { 'data-tema': k }), n))) }

/* ---------- entrada ---------- */
const avisa = t => { $('avisoEntrada').textContent = t };
async function comeca(faz) { const bs = $('inicio').querySelectorAll('button,input'); bs.forEach(b => b.disabled = true); try { aplicaPerfil(await faz()); avisa(''); desenhaFiltro(); girar(); return true } catch (e) { avisa(e.status === 404 ? 'Não achei esse usuário no AniList. Confira o nome.' : /private/i.test(e.message) ? 'Essa lista é privada. Deixe pública no AniList ou escolha outro jeito.' : e.message); return false } finally { bs.forEach(b => b.disabled = false); desenhaFiltro() } }
$('fAni').onsubmit = e => { e.preventDefault(); const u = $('uAni').value.trim().replace(/^@|^https?:\/\/anilist\.co\/user\/|\/.*$/g, ''); if (!u) { avisa('Escreva o nome de usuário.'); return } avisa('Lendo a lista.'); comeca(() => perfilAniList(u)) };
$('arqMal').multiple = !toque; // no celular, um por vez: alguns apps não deixam escolher vários
$('fMal').onsubmit = e => e.preventDefault(); $('arqMal').onchange = e => { const f = [...e.target.files]; e.target.value = ''; recebe(f) };
const recebe = f => { if (!f.length) return; if (/\.json$/i.test(f[0].name)) { restauraCopia(f[0]).catch(e => { avisa(e.message); recado(e.message); diz(e.message) }); return }
  if (!$('dlgPerfil').open) { const ja = document.body.dataset.vista === 'mesa', d = t => { avisa(t); if (ja) diz(t) }; d('Lendo o arquivo.'); comeca(() => perfilMal(f, d)).then(ok => { if (!ok && ja) diz($('avisoEntrada').textContent) }); return }
  painel = 'listas'; vendo = ''; trabalha('Lendo o arquivo.', async () => { const antes = perfil?.total || 0, p = await perfilMal(f, recado); aplicaPerfil(p); return `Pronto. O perfil agora tem ${obras(p.total)}` + (p.total > antes && antes ? `, ${p.total - antes} a mais.` : '.') }) };
$('fMao').onsubmit = e => { e.preventDefault(); if (gostos.length >= 3) comeca(async () => fechaPerfil({ nome: 'Minhas escolhas', de: 'mao', total: gostos.length, ids: gostos.map(m => m.id), escolhas: gostos.map(m => m.id) }, gostos.map(m => ({ m, st: 'REPEATING', nota: 0 })))) };
$('fSu').hidden = noCelular || toque && innerWidth <= 820; $('fSu').onsubmit = e => { e.preventDefault(); avisa('Falando com o Suwayomi. Se o navegador perguntar sobre a rede local, permita.'); comeca(() => perfilSu(avisa)) };
$('semPerfil').onclick = () => { vista('mesa'); girar() };
$('comecar').onclick = () => { $('jeitos').scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); if (innerWidth > 820) $('uAni').focus({ preventScroll: true }); else $('tJeitos').focus({ preventScroll: true }) };
$('marca').onclick = () => { if (tocaMarca()) return; if (!perfil && !danger) vista('inicio') };
const CLIENTE = String(self.MAGNUM_CONFIG?.anilistClientId || '').replace(/\D/g, ''); $('entrar').hidden = !CLIENTE; $('entrar').onclick = () => { location.href = `https://anilist.co/api/v2/oauth/authorize?client_id=${CLIENTE}&response_type=token` };
$('abrePerfil').onclick = () => tela('perfil'); $('faixaRecarrega').onclick = () => location.reload();
document.querySelectorAll('#navega [data-tela]').forEach(b => b.onclick = () => tela(b.dataset.tela)); $('giraNav').onclick = () => $('girar').click();
$('abreLista').onclick = () => tela('lista'); $('fechaLista').onclick = () => $('dlgLista').close();
$('abreTemas').onclick = () => $('dlgTemas').showModal(); $('fechaTemas').onclick = () => $('dlgTemas').close();
$('girar').onclick = () => { if (procurando) { parado = true; giro++; procurando = false; QTD = mao.length; cena = 0; soVerso = false; $('grade').classList.remove('cena'); lugares.forEach(L => L.li.getAnimations().forEach(a => a.cancel())); $('grade').replaceChildren(); lugares = []; diz(mao.length ? `Parei com ${mao.length} cartas.` : 'Busca parada.'); desenha() } else girar() };
$('virar').onclick = () => viraProntas(); $('auto').onchange = e => { cfg.auto = e.target.checked; salvaCfg(); if (cfg.auto) viraProntas() };
$('anoTemp').onchange = e => { cfg.anoTemp = e.target.value; mudou() }; $('nota').onchange = e => { cfg.nota = e.target.value; mudou() }; $('completas').onchange = e => { cfg.completas = e.target.checked; mudou() }; document.querySelectorAll('[name=modo]').forEach(x => x.onchange = () => { cfg.modo = x.value; mudou() });
$('limpaFiltro').onclick = () => { Object.assign(cfg, { quer: [], evita: [], nota: '0', completas: false, modo: 'qualquer', clima: '', epocas: [], temporadas: [], anoTemp: '', publico: [], tamanho: '', fama: '' }); if (refs.length) zeraReserva(); refs = []; mudou() };
buscador($('bRef'), $('achadosRef'), m => { if (!refs.some(r => r.id === m.id)) refs.push(m); zeraReserva(); desenhaFiltro() }); buscador($('bMao'), $('achadosMao'), m => { if (!gostos.some(r => r.id === m.id)) gostos.push(m); desenhaFiltro() });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('tira').classList.contains('aberta')) { folha(false); return } if (document.body.dataset.vista !== 'mesa' || telaAtual !== 'mesa' || document.querySelector('dialog[open]') || /SELECT|INPUT|SUMMARY|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.altKey || e.metaKey) return; const m = obraNaTela() || mao[sel], col = getComputedStyle($('grade')).gridTemplateColumns.split(' ').length;
  const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: col, ArrowUp: -col }[e.key]; if (mv && mao.length) { e.preventDefault(); soltaAvulsa(); sel = Math.max(0, Math.min(mao.length - 1, sel + mv)); desenha(); lugares[sel]?.btn.focus({ preventScroll: false }); return }
  const k = e.key.toLowerCase(); if (k === 'g' && !procurando) girar(); if (k === 'v') viraProntas(); if (!m?.aberta) return; if (k === 'q') marca(m, 'Q'); if (k === 'n') marca(m, 'X'); if (k === 'j') marca(m, 'K') });

addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); recebe([...e.dataTransfer.files]) });

/* ---------- instalar ---------- */
let convite; const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ua = navigator.userAgent, botoes = document.querySelectorAll('[data-instala]');
const mostraInstalar = v => botoes.forEach(b => b.hidden = !v); mostraInstalar(!instalado);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e }); addEventListener('appinstalled', () => { convite = null; mostraInstalar(false); $('dlgInst').close() });
const opera = /opr\/|opera/i.test(ua), windows = /windows/i.test(ua);
$('noEdge').hidden = !(windows && (opera || /firefox/i.test(ua))); $('noEdge').onclick = () => { location.href = 'microsoft-edge:' + location.origin + location.pathname };
function passosInstalar() {
  const ios = /iphone|ipad|ipod/i.test(ua) || /macintosh/i.test(ua) && navigator.maxTouchPoints > 1, movel = ios || /android/i.test(ua), ff = /firefox/i.test(ua), safari = /safari/i.test(ua) && !/chrome|chromium|edg|opr/i.test(ua);
  $('qr').hidden = movel;
  return ios ? ['Toque no botão Compartilhar do navegador.', 'Escolha “Adicionar à Tela de Início”.', 'Toque em Adicionar.'] : /android/i.test(ua) ? ['Abra o menu do navegador, nos três pontos.', 'Toque em “Instalar app” ou “Adicionar à tela inicial”.', 'Confirme.'] : safari ? ['No menu Arquivo do Safari, escolha “Adicionar ao Dock”.', 'Confirme.'] : ff ? ['O Firefox pode não instalar sites como app. Copie o endereço e abra no Chrome ou no Edge.', 'Lá, clique em Instalar app.'] : opera ? (windows ? ['O Opera não instala sites como app. Clique em Abrir no Edge, que já vem no Windows.', 'Quando o Edge abrir, clique em Instalar app e confirme.', 'Depois abra pelo menu Iniciar. O Opera continua sendo seu navegador.'] : ['O Opera não instala sites como app. Copie o endereço e abra no Chrome ou no Edge.', 'Lá, clique em Instalar app e confirme.']) : ['Procure o ícone de instalar no fim da barra de endereço.', 'Se ele não aparecer, copie o endereço e abra no Chrome ou no Edge.'] }
const pausa = ms => new Promise(f => setTimeout(f, ms));
botoes.forEach(b => b.onclick = async () => { for (let i = 0; !convite && !opera && 'onbeforeinstallprompt' in window && i < 10; i++) await pausa(200); if (convite) { const c = convite; convite = null; c.prompt(); if ((await c.userChoice).outcome === 'accepted') mostraInstalar(false); return } $('passos').replaceChildren(...passosInstalar().map(t => el('li', {}, t))); $('dlgInst').showModal() });
$('instFecha').onclick = () => $('dlgInst').close(); $('copia').onclick = async e => { try { await navigator.clipboard.writeText(location.origin + location.pathname); e.target.textContent = 'Copiado' } catch { e.target.textContent = location.href } };
$('veu').onclick = () => folha(false);

/* leque da entrada: vira cartas de verdade, com o que está em alta */
async function leque() {
  const f = $('leque'), g = Array.from({ length: 5 }, (_, i) => { const capa = el('span', { class: 'capa' }); return { capa, e: el('span', { class: 'giro', style: '--p:' + i }, el('span', { class: 'verso' }), capa) } }); f.replaceChildren(...g.map(x => x.e));
  if (document.body.dataset.vista !== 'inicio' || document.documentElement.hasAttribute('data-foto')) return;
  try { const d = await api('{a:Page(perPage:12){media(type:ANIME,isAdult:false,sort:TRENDING_DESC,format_in:[TV,MOVIE]){coverImage{extraLarge}}} b:Page(perPage:12){media(type:MANGA,isAdult:false,sort:TRENDING_DESC){coverImage{extraLarge}}}}'), l = embaralha([...d.a.media, ...d.b.media]).map(m => m.coverImage.extraLarge); let n = 0;
    const poeCapa = async x => { const i = el('img', { alt: '', src: l[n++ % l.length] }); await i.decode(); x.capa.replaceChildren(i); x.e.classList.add('vira') };
    for (const i of [2, 1, 3]) { await espera(550); await poeCapa(g[i]) }
    while (document.body.dataset.vista === 'inicio' && !quieto() && n < 40) { await espera(3200); if (document.hidden) continue; const x = sorteia(g); if (x.e.classList.contains('vira')) x.e.classList.remove('vira'); else await poeCapa(x) } } catch { } }
if ('serviceWorker' in navigator) {
  // com o aplicativo aberto há dias, procura versão nova e avisa
  const tinha = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(g => { const olha = () => { if (!document.hidden) g.update().catch(() => { }) }; document.addEventListener('visibilitychange', olha); setInterval(olha, 18e5) }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha) $('faixaNova').hidden = false }) }

/* ---------- início ---------- */
(async () => {
  ligaAjustes(); ligaDanger(); ligaSorte(); setTimeout(ligaElo); setTimeout(nomesDasListas, 12000); desenhaTemas(); aplicaPerfil(perfil); desenhaFiltro(); desenha(); leque(); const pede = new URLSearchParams(location.search).get('acao');
  const h = new URLSearchParams(location.hash.slice(1)); if (h.get('access_token')) { poe('token', { t: h.get('access_token'), fim: Date.now() + (+h.get('expires_in') || 31536000) * 1000 }); history.replaceState(null, '', location.pathname); vista('inicio'); $('jeitos').scrollIntoView(); avisa('Lendo a sua lista.'); comeca(() => perfilAniList(null, true)); return }
  if (pede === 'arquivo' && 'caches' in self) { history.replaceState(null, '', location.pathname); const c = await caches.open('magnum-recebido'), f = []; for (const k of await c.keys()) { const x = await c.match(k); f.push(new File([await x.blob()], decodeURIComponent(x.headers.get('x-nome') || 'arquivo'))); await c.delete(k) } if (f.length) { recebe(f); return } }
  if (perfil) { setTimeout(atualizaSu, 9000); diz(`Pronto, ${perfil.nome}. Clique em Girar.`); if (pede === 'girar') girar(); if (pede === 'lista') tela('lista'); if (pede === 'sorteio') { tela('lista'); abreSorte() } if (['anilist', 'login'].includes(perfil.de) && Date.now() - perfil.quando > 432e5) perfilAniList(perfil.nome, perfil.de === 'login' && !!token()).then(p => { const l = mao; aplicaPerfil(p); mao = l }).catch(() => { }) } })();
