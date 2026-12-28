'use strict';
/* levar a lista para outros aplicativos: Suwayomi (ligação direta no computador), Mihon (arquivo ou busca) e MyAnimeList ou AniList (arquivo XML). Só define coisas; usa o que o app.js cria. */
const LEITURA = ['manga', 'manhwa', 'manhua'], noCelular = /android|iphone|ipad|ipod/i.test(navigator.userAgent);
const V = { para: 'su', cat: '', novas: true, fora: new Set(), tipo: 'anime', vi: false, su: null, mortas: new Map(), ach: new Map(), ocupado: '', aviso: '', feito: '' };
const cfgLeva = () => ({ porta: 4567, cats: 'minhas', ingles: true, ligado: false, baixar: '25', boas: {}, ...le('leva', {}) }), salvaLeva = p => poe('leva', { ...cfgLeva(), ...p });
const CASA = 'Magnum Opus';

/* quem entra em cada caminho */
function daVez() {
  const xml = V.para === 'xml', tipos = xml ? V.tipo === 'anime' ? ['anime', 'filme'] : [...LEITURA, 'novel'] : LEITURA, sinal = xml ? 'x' : null;
  return Object.entries(marcas).filter(([, a]) => (a.f === 'Q' || xml && V.vi && a.f === 'K') && tipos.includes(a.k) && (!V.cat || naEstante(a, V.cat)) && (!V.novas || !(sinal ? a.l?.x : a.l?.s || a.l?.m))).sort((a, b) => b[1].d - a[1].d) }
const marcadas = () => daVez().filter(([id]) => !V.fora.has(id));
function anota(ids, k) { for (const id of ids) if (marcas[id]) marcas[id].l = { ...marcas[id].l, [k]: Date.now() }; poe('marcas', marcas) }
function baixaArquivo(nome, conteudo, tipo = 'application/octet-stream') { const u = URL.createObjectURL(new Blob([conteudo], { type: tipo })), a = el('a', { href: u, download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000) }
const dataArq = () => new Date().toLocaleDateString('sv');
/* nomes de cada obra: AniList e a tabela de títulos em português */
const infos = new Map(); let ptDe = null;
async function carregaPt() { if (ptDe) return; ptDe = new Map(); try { for (const [n, i] of Object.entries(await (await fetch('titulos.json')).json())) ptDe.set(i, [...(ptDe.get(i) || []), n]) } catch { } }
async function buscaInfos(ids) {
  const f = ids.map(Number).filter(i => !infos.has(i)); await carregaPt();
  for (let i = 0; i < f.length; i += 50) for (const m of (await api('query($i:[Int]){Page(perPage:50){media(id_in:$i){id idMal episodes chapters volumes format title{romaji english native} synonyms coverImage{large}}}}', { i: f.slice(i, i + 50) })).Page.media) infos.set(m.id, m) }

/* ---------- Suwayomi ---------- */
const enderecoSu = () => `http://localhost:${cfgLeva().porta}`;
async function gqSu(query, variables = {}, ms = 20000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(enderecoSu() + '/api/graphql', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) }); if (r.status === 401) throw new ErroApi('O Suwayomi está com senha. Desligue a autenticação dele para usar a ligação direta.', 401); const j = await r.json(); if (j.errors) throw new ErroApi(j.errors[0].message.split('\n')[0], 1); return j.data } finally { clearTimeout(t) } }
const nomeFonte = s => s.name + (s.lang && s.lang !== 'all' ? ` (${s.lang})` : '');
async function ligaSu() {
  let d; try { d = await gqSu('{aboutServer{version} sources{nodes{id name lang contentWarning}} categories{nodes{id name}} mangas(condition:{inLibrary:true}){nodes{sourceId}}}', {}, 60000) } catch (e) { if (e.status) throw e; throw new ErroApi('Não consegui falar com o Suwayomi. Confira se ele está aberto neste computador, na versão 2.4 ou mais nova, e se você permitiu o acesso quando o navegador perguntou.', 1) }
  const uso = new Map(); for (const m of d.mangas.nodes) uso.set(m.sourceId, (uso.get(m.sourceId) || 0) + 1); const todas = d.sources.nodes.map(s => ({ ...s, uso: uso.get(s.id) || 0 })).sort((a, b) => b.uso - a.uso || a.name.localeCompare(b.name));
  const conta = {}; for (const s of todas) if (s.uso && s.lang !== 'all') conta[s.lang] = (conta[s.lang] || 0) + s.uso; const lingua = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || 'pt-BR';
  V.su = { versao: d.aboutServer.version, todas, por: new Map(todas.map(s => [s.id, s])), cats: d.categories.nodes, lingua }; V.mortas.clear(); if (!cfgLeva().ligado) salvaLeva({ ligado: true }) }
/* ordem automática: as fontes que a biblioteca mais usa, depois as outras no idioma da pessoa, e em inglês só se ainda não achou */
function rodadas() {
  const { todas, lingua } = V.su, { boas, ingles } = cfgLeva(), vale = s => s.id !== '0' && s.contentWarning !== 'NSFW' && !ADULTA.test(s.name) && (V.mortas.get(s.id) || 0) < 2, ponto = s => s.uso + 3 * (boas[s.id] || 0), ord = l => l.sort((a, b) => ponto(b) - ponto(a)), so = l => { const v = new Set(); return l.filter(s => !v.has(s.name) && v.add(s.name)) };
  const usadas = ord(todas.filter(s => vale(s) && ponto(s) && (s.lang === lingua || ingles && s.lang === 'en'))).slice(0, 8), tem = new Set(usadas.map(s => s.id)), resto = l => so(ord(todas.filter(s => vale(s) && s.lang === l && !tem.has(s.id)))), lotes = l => { const o = []; for (let i = 0; i < l.length; i += 12) o.push(l.slice(i, i + 12)); return o };
  return [...(usadas.length ? [usadas] : []), ...lotes(resto(lingua)), ...(ingles && lingua !== 'en' ? lotes(resto('en')) : [])] }
const palavrasDe = s => new Set(liso(s).split(' ').filter(w => w.length > 1 && !/^(the|of|a|an|o|os|as|de|do|da|dos|das|no|na|em|um|uma|to|in|and|e)$/.test(w)));
const parecido = (a, b) => { const A = palavrasDe(a), B = palavrasDe(b); let n = 0; for (const w of A) if (B.has(w)) n++; return A.size && B.size ? n / (A.size + B.size - n) : 0 };
/* compara o desenho da capa em miniatura: as fontes em português trocam o nome, mas quase sempre usam a mesma arte */
const digitais = new Map();
function digital(u) {
  if (!digitais.has(u)) digitais.set(u, new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 9000); i.onerror = () => { clearTimeout(t); ok(null) }; i.onload = () => { clearTimeout(t); try {
    const c = el('canvas', { width: 17, height: 16 }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 17, 16); const d = x.getImageData(0, 0, 17, 16).data, g = k => d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11, o = []; for (let l = 0; l < 16; l++) for (let k = 0; k < 16; k++) o.push(g(l * 17 + k) > g(l * 17 + k + 1) ? 1 : 0); ok(o) } catch { ok(null) } }; i.src = u + (u.includes('?') ? '&' : '?') + 'cor=1' })); // endereço próprio: a cópia que a lista guardou não serve para ler os pontos
  return digitais.get(u) }
const urlCapa = x => /^https?:/.test(x.thumbnailUrl || '') ? x.thumbnailUrl : enderecoSu() + (x.thumbnailUrl || '');
async function mesmaCapa(a, b) { const [p, q] = await Promise.all([digital(a), digital(b)]); if (!p || !q) return 1; let n = 0; for (let i = 0; i < 256; i++) if (p[i] !== q[i]) n++; return n / 256 }
const semArtigo = s => liso(s).replace(/^(o|a|os|as|the|um|uma) /, '');
/* algumas fontes só listam os capítulos mais novos: sem o 0, 1 ou 2, a obra vem pela metade */
const doMeio = o => o?.de > 2;
async function achaUma(id, { m = infos.get(+id), rapida = false } = {}) {
  await carregaPt(); const a = marcas[id] || { t: titulo(m), c: m.coverImage.large }, pt = ptDe?.get(+id) || [], nomes = new Set([a.t, m?.title.english, m?.title.romaji, m?.title.native, ...(m?.synonyms || []), ...pt].filter(Boolean)), vistas = new Map(), porCapa = new Map(), capa = m?.coverImage.large || a.c; let artes = [capa], ptBaka = [], falhas = 0, vistasFontes = 0;
  // o MangaBaka conhece mais nomes, inclusive em português, e as capas dos volumes
  const s0 = await pegaBaka('source/anilist/' + id), b = (s0?.series || (s0 ? [s0] : []))[0]; if (b) { ptBaka = (b.titles || []).filter(t => /^pt/.test(t.language || '')).map(t => t.title); for (const t of [...(b.titles || []), ...Object.values(b.secondary_titles || {}).flat()]) if (t?.title) nomes.add(t.title); artes = [capa, ...new Set((await pegaBaka(`series/${b.id}/images?limit=50`) || []).filter(z => z.content_rating === 'safe' && ['volume', 'season'].includes(z.type)).map(z => urlOk(z.image?.x150?.x1)).filter(Boolean))].slice(0, 14) }
  const ns = new Set([...nomes].map(semArtigo)), termos = [...new Set([...pt, ...ptBaka, m?.title.english || a.t, m?.title.romaji].filter(Boolean))], ehNovel = t => /\bnovel\b/i.test(t);
  const lotes = rapida ? [rodadas()[0].slice(0, 4)] : rodadas(), so = marcas[id] && !rapida && V.ocupado, meta = Math.max(1, (+b?.total_chapters || m?.chapters || 0) * .5); let certas = []; // fonte com menos da metade da obra não encerra a procura
  for (let k = 0; k < lotes.length && !(so && V.para2); k++) {
    const novas = []; vistasFontes += lotes[k].length;
    await Promise.all(lotes[k].map(async s => { for (const q of termos.slice(0, k || rapida ? 2 : 3)) { let l; try { l = (await gqSu('mutation($s:LongString!,$q:String){fetchSourceManga(input:{source:$s,type:SEARCH,page:1,query:$q}){mangas{id title url sourceId thumbnailUrl inLibrary}}}', { s: s.id, q }, k ? 9000 : 16000)).fetchSourceManga.mangas } catch { falhas++; V.mortas.set(s.id, (V.mortas.get(s.id) || 0) + 1); return }
      l.slice(0, k ? 4 : 10).forEach((x, i) => { if (!vistas.has(x.id)) { const y = { ...x, pos: i, unica: l.length <= 2, usual: !k, exata: ns.has(semArtigo(x.title)), nota: Math.max(...[...nomes].map(n => parecido(n, x.title))) }; vistas.set(x.id, y); novas.push(y) } }); if (l.some(x => ns.has(semArtigo(x.title)))) return } }));
    if (!novas.some(x => x.exata)) await Promise.all(novas.filter(x => x.pos < 4 && x.thumbnailUrl && !ehNovel(x.title)).slice(0, 30).map(async x => { porCapa.set(x.id, Math.min(...await Promise.all(artes.map(z => mesmaCapa(z, urlCapa(x)))))) }));
    for (const x of novas) { x.capa = porCapa.get(x.id) < .34; x.certa = !ehNovel(x.title) && (x.exata || x.capa) }
    const boas = novas.filter(x => x.certa).sort((p, q) => q.exata - p.exata || lotes[k].findIndex(s => s.id === p.sourceId) - lotes[k].findIndex(s => s.id === q.sourceId)).slice(0, rapida ? 2 : 5);
    await Promise.all(boas.map(async x => { try { const ns = (await gqSu('mutation($i:Int!){fetchMangaAndChapters(input:{id:$i,fetchManga:false,fetchChapters:true}){chapters{chapterNumber}}}', { i: x.id }, 25000)).fetchMangaAndChapters.chapters.map(y => y.chapterNumber).filter(y => y >= 0); x.caps = new Set(ns.map(Math.floor)).size; x.de = ns.length ? Math.floor(Math.min(...ns)) : 0 } catch { } })); certas.push(...boas.filter(x => x.caps)); if (certas.some(x => x.caps >= meta && !doMeio(x)) || certas.some(x => !doMeio(x)) && k >= 4) break }
  certas.sort((p, q) => doMeio(p) - doMeio(q) || q.caps - p.caps); if (certas[0] && !doMeio(certas[0]) && !rapida) { const c = cfgLeva(); c.boas[certas[0].sourceId] = Math.min(20, (c.boas[certas[0].sourceId] || 0) + 1); salvaLeva({ boas: c.boas }) }
  const talvez = [...vistas.values()].filter(x => !certas.includes(x) && (x.exata || x.nota >= .5 || porCapa.get(x.id) < .4 || x.usual && x.pos < (x.unica ? 2 : 1))).sort((p, q) => q.nota - p.nota);
  return { ops: [...certas, ...talvez].slice(0, 8), esc: certas[0]?.id ?? null, falhas, total: vistasFontes } }
const escolhaDe = id => { const r = V.ach.get(id); return r?.ops.find(o => o.id === r.esc) };
const prontasSu = () => marcadas().filter(([id]) => escolhaDe(id));
const catsDe = a => { const n = cfgLeva().cats === 'minhas' ? estantes().filter(e => naEstante(a, e.i)).map(e => e.n) : []; return n.length ? n : [CASA] };
async function procuraTodas() {
  const l = marcadas().filter(([id]) => !V.ach.has(id)); await buscaInfos(l.map(x => x[0])); let n = 0;
  for (const [id, a] of l) { if (V.para2) break; avisaLeva(`Procurando ${++n} de ${l.length}: ${a.t}`); V.ach.set(id, await achaUma(id)); desenhaLeva() }
  const t = marcadas(), ok = t.filter(([id]) => escolhaDe(id)).length, talvez = t.filter(([id]) => !escolhaDe(id) && V.ach.get(id)?.ops.length).length; return `${ok} de ${t.length} encontradas.` + (talvez ? ` Em ${talvez} há opções parecidas para você escolher.` : '') }
async function poeNoSu() {
  const l = prontasSu(), cat = await catsDoSu(), feitas = [], erros = []; let baixa = 0, semFila = 0;
  for (const [id, a] of l) { avisaLeva(`Colocando no Suwayomi: ${feitas.length + erros.length + 1} de ${l.length}.`); const o = escolhaDe(id);
    try { const n = await guardaNoSu(o, id, a, cat); if (n < 0) semFila++; else baixa += n; o.inLibrary = true; feitas.push(id) } catch { erros.push(a.t) } }
  anota(feitas, 's'); return `${obras(feitas.length)} na biblioteca do Suwayomi.` + textoBaixa(baixa) + (semFila ? ` Em ${obras(semFila)} os downloads não entraram na fila.` : '') + (erros.length ? ` Não deu certo com ${juntaE(erros)}.` : '') }

/* ---------- arquivo do Mihon (protobuf comprimido) ---------- */
const pb = { var(n) { const o = []; n = BigInt(n); while (n > 127n) { o.push(Number(n & 127n) | 128); n >>= 7n } o.push(Number(n)); return o }, n(f, v) { return [...this.var(f * 8), ...this.var(v)] }, b(f, v) { const x = typeof v === 'string' ? new TextEncoder().encode(v) : v; return [...this.var(f * 8 + 2), ...this.var(x.length), ...x] } };
async function arquivoMihon(itens, fontes) { // itens: {fonte, url, titulo, capa, cats}
  const nomes = [...new Set(itens.flatMap(x => x.cats))], agora = Date.now(), o = [];
  for (const x of itens) o.push(...pb.b(1, [...pb.n(1, x.fonte), ...pb.b(2, x.url), ...pb.b(3, x.titulo), ...(x.capa ? pb.b(9, x.capa) : []), ...pb.n(13, agora), ...x.cats.flatMap(c => pb.n(17, nomes.indexOf(c) + 1)), ...pb.n(100, 1)]));
  nomes.forEach((n, i) => o.push(...pb.b(2, [...pb.b(1, n), ...pb.n(2, i + 1)]))); for (const f of fontes) o.push(...pb.b(101, [...pb.b(1, f.name), ...pb.n(2, f.id)]));
  return new Uint8Array(await new Response(new Blob([new Uint8Array(o)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()) }
async function mihonPronto() {
  const l = prontasSu(), f = new Map(V.su.todas.map(s => [s.id, s])), usa = [...new Set(l.map(([id]) => escolhaDe(id).sourceId))].map(i => f.get(i)).filter(Boolean);
  baixaArquivo(`magnum-opus-mihon-${dataArq()}.tachibk`, await arquivoMihon(l.map(([id, a]) => { const o = escolhaDe(id); return { fonte: o.sourceId, url: o.url, titulo: o.title, capa: a.c, cats: catsDe(a) } }), usa)); anota(l.map(x => x[0]), 'm');
  return `Arquivo com ${obras(l.length)} baixado. Passe para o celular, abra com o Mihon e toque em Restaurar. O Mihon precisa ter ${usa.length === 1 ? 'a extensão' : 'as extensões'}: ${juntaE(usa.map(nomeFonte))}.` }
/* sem o Suwayomi não dá para saber o endereço nas fontes: vai com uma fonte de passagem, e o próprio Mihon acha as obras em Migrar */
const PASSAGEM = { id: '8104250925120001', name: 'Magnum Opus' };
async function mihonPassagem() {
  const l = marcadas(); baixaArquivo(`magnum-opus-migrar-${dataArq()}.tachibk`, await arquivoMihon(l.map(([id, a]) => ({ fonte: PASSAGEM.id, url: '/manga/' + id, titulo: a.t, capa: a.c, cats: catsDe(a) })), [PASSAGEM])); anota(l.map(x => x[0]), 'm');
  return `Arquivo com ${obras(l.length)} baixado. Abra com o Mihon e toque em Restaurar. Depois, em Navegar, Migrar, escolha “Magnum Opus” e deixe o Mihon procurar cada obra nas suas fontes.` }
async function procuraNoMihon(id, a) { try { await navigator.share({ text: a.t }); anota([id], 'm'); V.feito = 'Escolhendo o Mihon, ele procura esse nome em todas as suas fontes.' } catch (e) { if (e.name !== 'AbortError') V.feito = 'Este navegador não abre o compartilhamento.' } desenhaLeva() }

/* ---------- arquivo do MyAnimeList, que o AniList também lê ---------- */
async function arquivoXml() {
  const l = marcadas(), an = V.tipo === 'anime', t = an ? 'anime' : 'manga', cd = s => `<![CDATA[${String(s).replace(/]]>/g, ']]&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')}]]>`; avisaLeva('Preparando o arquivo.'); await buscaInfos(l.map(x => x[0]));
  const vai = l.filter(([id]) => infos.get(+id)?.idMal), sem = l.filter(x => !vai.includes(x)); if (!vai.length) throw new ErroApi('Nenhuma dessas obras existe no MyAnimeList.', 1);
  const itens = vai.map(([id, a]) => { const m = infos.get(+id), viu = a.f === 'K', tags = estantes().filter(e => naEstante(a, e.i)).map(e => e.n.replace(/,/g, ' ')).join(', '), data = new Date(a.d).toLocaleDateString('sv');
    return an ? `<anime><series_animedb_id>${m.idMal}</series_animedb_id><series_title>${cd(a.t)}</series_title><series_type>${{ MOVIE: 'Movie', SPECIAL: 'Special', TV_SHORT: 'TV' }[m.format] || m.format || 'TV'}</series_type><series_episodes>${m.episodes || 0}</series_episodes><my_id>0</my_id><my_watched_episodes>${viu ? m.episodes || 0 : 0}</my_watched_episodes><my_start_date>0000-00-00</my_start_date><my_finish_date>0000-00-00</my_finish_date><my_rated></my_rated><my_score>0</my_score><my_storage></my_storage><my_status>${viu ? 'Completed' : 'Plan to Watch'}</my_status><my_comments><![CDATA[]]></my_comments><my_times_watched>0</my_times_watched><my_rewatch_value></my_rewatch_value><my_tags>${cd(tags)}</my_tags><my_rewatching>0</my_rewatching><my_rewatching_ep>0</my_rewatching_ep><update_on_import>1</update_on_import></anime>`
      : `<manga><manga_mangadb_id>${m.idMal}</manga_mangadb_id><manga_title>${cd(a.t)}</manga_title><manga_volumes>${m.volumes || 0}</manga_volumes><manga_chapters>${m.chapters || 0}</manga_chapters><my_id>0</my_id><my_read_volumes>${viu ? m.volumes || 0 : 0}</my_read_volumes><my_read_chapters>${viu ? m.chapters || 0 : 0}</my_read_chapters><my_start_date>0000-00-00</my_start_date><my_finish_date>0000-00-00</my_finish_date><my_scanalation_group><![CDATA[]]></my_scanalation_group><my_score>0</my_score><my_storage></my_storage><my_status>${viu ? 'Completed' : 'Plan to Read'}</my_status><my_comments><![CDATA[]]></my_comments><my_times_read>0</my_times_read><my_tags>${cd(tags)}</my_tags><my_reread_value></my_reread_value><update_on_import>1</update_on_import></manga>` });
  const nv = vai.filter(x => x[1].f === 'K').length, w = an ? 'watch' : 'read', topo = `<myinfo><user_id>0</user_id><user_name>magnum-opus</user_name><user_export_type>${an ? 1 : 2}</user_export_type><user_total_${t}>${vai.length}</user_total_${t}><user_total_${w}ing>0</user_total_${w}ing><user_total_completed>${nv}</user_total_completed><user_total_onhold>0</user_total_onhold><user_total_dropped>0</user_total_dropped><user_total_planto${w}>${vai.length - nv}</user_total_planto${w}></myinfo>`;
  baixaArquivo(`magnum-opus-${an ? 'animes' : 'leituras'}-${dataArq()}.xml`, `<?xml version="1.0" encoding="UTF-8" ?>\n<myanimelist>\n${topo}\n${itens.join('\n')}\n</myanimelist>\n`, 'text/xml'); anota(vai.map(x => x[0]), 'x');
  return `Arquivo com ${obras(vai.length)} baixado. Agora envie no site, pelos links abaixo.` + (sem.length ? ` Ficaram de fora, por não existirem no MyAnimeList: ${juntaE(sem.map(x => x[1].t))}.` : '') }

const LINGUAS = { 'pt-BR': 'português', pt: 'português', es: 'espanhol', 'es-419': 'espanhol', en: 'inglês', fr: 'francês' };
function textoFontes() { const l = rodadas(), u = l[0]?.filter(s => s.uso).slice(0, 4).map(s => s.name) || [], n = l.flat().filter(s => s.lang === V.su.lingua).length; return `As fontes são escolhidas sozinhas: ${u.length ? `primeiro as que você mais usa, como ${juntaE(u)}, depois as outras` : 'procuro em todas as'} em ${LINGUAS[V.su.lingua] || V.su.lingua} (${n} no total).` }

/* ---------- a janela ---------- */
const avisaLeva = t => { V.aviso = t; $('levaAviso').textContent = t };
async function fazLeva(faz) { if (V.ocupado) return; V.ocupado = true; V.para2 = false; avisaLeva(''); desenhaLeva(); try { V.feito = await faz() || '' } catch (e) { V.feito = e.message } V.ocupado = false; avisaLeva(V.feito); desenhaLeva() }
function abreLeva() { V.feito = ''; avisaLeva(''); const q = Object.values(marcas).filter(a => a.f === 'Q'); if (!q.some(a => LEITURA.includes(a.k)) && q.length) V.para = 'xml'; desenhaLeva(); $('dlgLeva').showModal() }
function desenhaLeva() {
  const foco = document.activeElement?.dataset?.f, xml = V.para === 'xml', l = daVez(), n = marcadas().length, oc = !!V.ocupado, B = (t, f, c = 'fino', p = {}) => el('button', { type: 'button', class: c, 'data-f': 'v' + t.replace(/\d+/g, ''), disabled: oc, onclick: f, ...p }, t), muda = f => { f(); desenhaLeva() };
  const sel1 = (nome, v, ops, f) => { const s = el('select', { 'aria-label': nome, 'data-f': 's' + nome, disabled: oc, onchange: e => muda(() => f(e.target.value)) }, ...ops.map(([k, t]) => el('option', { value: k }, t))); s.value = v; return s }, liga = (nome, v, f) => { const i = el('input', { type: 'checkbox', 'data-f': 'c' + nome, disabled: oc, onchange: e => muda(() => f(e.target.checked)) }); i.checked = v; return el('label', { class: 'liga' }, i, nome) };
  const topo = [segmento(noCelular ? [['su', 'Mihon'], ['xml', 'MyAnimeList, AniList']] : [['su', 'Suwayomi e Mihon'], ['xml', 'MyAnimeList e AniList']], V.para, k => { if (!oc) muda(() => { V.para = k; V.feito = ''; avisaLeva('') }) }, 'Destino'),
    xml ? segmento([['anime', 'Animes e filmes'], ['leitura', 'Leituras']], V.tipo, k => { if (!oc) muda(() => { V.tipo = k }) }, 'Conteúdo') : null,
    el('div', { class: 'barra-lista' }, estantes().length ? sel1('Categoria', V.cat, [['', 'Todas as categorias'], ...estantes().map(e => [e.i, e.n])], v => { V.cat = v }) : null, liga('Só as que ainda não levei', V.novas, v => { V.novas = v }), xml ? liga('Incluir o “Já vi” como completo', V.vi, v => { V.vi = v }) : null, l.length > 1 ? B(n ? 'Desmarcar todas' : 'Marcar todas', () => muda(() => { if (n) l.forEach(([id]) => V.fora.add(id)); else l.forEach(([id]) => V.fora.delete(id)) })) : null)];
  const S = V.su, meio = [];
  if (!xml && !noCelular) meio.push(S ? el('div', { class: 'caixa-leva' }, el('p', {}, el('strong', {}, `Ligado ao Suwayomi ${S.versao}. `), textoFontes()),
      el('div', { class: 'barra-lista' }, el('label', { class: 'liga' }, 'Ao pôr no Suwayomi, baixar ', escolheBaixa(desenhaLeva, oc))),
      el('div', { class: 'barra-lista' }, sel1('Categoria no destino', cfgLeva().cats, [['minhas', 'Usar as minhas categorias'], ['uma', `Pôr tudo em “${CASA}”`]], v => salvaLeva({ cats: v })), S.lingua !== 'en' ? liga('Aceitar em inglês se não achar', cfgLeva().ingles, v => { salvaLeva({ ingles: v }) }) : null, oc ? null : B('Procurar nas fontes', () => fazLeva(procuraTodas), 'ok', { disabled: !n || !marcadas().some(([id]) => !V.ach.has(id)) }), oc ? el('button', { type: 'button', class: 'fino', onclick() { V.para2 = true } }, 'Parar') : null))
    : el('form', { class: 'caixa-leva', onsubmit(e) { e.preventDefault(); const p = +e.target.elements[0].value; if (p > 0 && p < 65536) salvaLeva({ porta: p }); fazLeva(async () => { avisaLeva('Falando com o Suwayomi. Se o navegador perguntar sobre a rede local, permita.'); await ligaSu(); return '' }) } }, el('p', {}, 'Com o Suwayomi aberto neste computador, o Magnum Opus procura as obras nas suas fontes e põe direto na biblioteca. Também gera o arquivo certo para o Mihon.'), el('div', { class: 'barra-lista' }, el('label', { class: 'liga' }, 'Porta ', el('input', { type: 'number', min: '1', max: '65535', value: cfgLeva().porta })), el('button', { class: 'ok', disabled: oc }, 'Ligar ao Suwayomi'))));
  if (!xml && noCelular) meio.push(el('div', { class: 'caixa-leva' }, el('p', {}, el('strong', {}, 'Uma de cada vez: '), 'toque em “Procurar no Mihon” e escolha o Mihon na lista de aplicativos. Ele busca o nome em todas as suas fontes.'), el('p', {}, el('strong', {}, 'Várias juntas: '), 'baixe o arquivo, restaure no Mihon e use Migrar para ele achar as fontes. No computador com Suwayomi, o arquivo já sai com as fontes certas.')));
  if (xml) meio.push(el('div', { class: 'caixa-leva' }, el('p', {}, 'O mesmo arquivo serve para os dois. Baixe e envie em um deles:'), el('div', { class: 'botoes' }, el('a', { class: 'fino', href: 'https://myanimelist.net/import.php', target: '_blank', rel: 'noopener' }, 'Importar no MyAnimeList'), el('a', { class: 'fino', href: 'https://anilist.co/settings/import', target: '_blank', rel: 'noopener' }, 'Importar no AniList')), el('p', { class: 'miudo' }, 'No MyAnimeList, escolha “MyAnimeList Import”. As suas categorias vão como etiquetas.')));
  const item = ([id, a]) => { const r = xml ? null : V.ach.get(id), o = r && escolhaDe(id), c = el('input', { type: 'checkbox', 'data-f': 'i' + id, disabled: oc, 'aria-label': 'Levar ' + a.t, onchange: e => muda(() => { e.target.checked ? V.fora.delete(id) : V.fora.add(id) }) }); c.checked = !V.fora.has(id);
    const ja = [a.l?.s && 'já no Suwayomi', a.l?.m && 'já levada ao Mihon', xml && a.l?.x && 'já no arquivo'].filter(Boolean), sub = r ? o ? `${nomeFonte(V.su.por.get(o.sourceId) || { name: 'fonte' })}${o.caps ? `, ${o.caps} ${o.caps === 1 ? 'capítulo' : 'capítulos'}` : ''}${doMeio(o) ? `. Atenção: só tem do ${o.de} em diante` : ''}${o.inLibrary ? ', já está na biblioteca' : ''}${liso(o.title) !== liso(a.t) ? `. Lá ela se chama “${o.title}”` : ''}` : r.ops.length ? 'Nenhuma com o mesmo nome ou a mesma capa. Escolha uma abaixo ou deixe de fora.' : `Não achei em ${r.total} fontes.` + (r.falhas ? ' Algumas não responderam.' : '') : [TIPOS[a.k], ...ja].join(', ');
    return el('div', { class: 'item' + (r && !o ? ' semfonte' : '') }, c, el('img', { src: a.c, alt: '', loading: 'lazy' }), el('div', {}, el('b', {}, a.t), el('small', {}, sub), noCelular && !xml ? el('button', { type: 'button', class: 'fino', disabled: oc, onclick: () => procuraNoMihon(id, a) }, 'Procurar no Mihon') : null),
      r?.ops.length && (!o || r.ops.length > 1) ? el('div', { class: 'trilho opcoes-fonte' }, ...r.ops.map(x => el('button', { type: 'button', class: 'cartaz', disabled: oc, 'aria-pressed': String(x.id === r.esc), onclick: () => muda(() => { r.esc = r.esc === x.id ? null : x.id }) }, el('img', { src: urlCapa(x), alt: '', loading: 'lazy' }), el('b', {}, x.title), el('small', {}, (V.su.por.get(x.sourceId)?.name || '') + (x.caps != null ? `, ${x.caps} cap.` : '') + (doMeio(x) ? `, só do ${x.de} em diante` : ''))))) : null) };
  const np = xml || !S ? 0 : prontasSu().length, fim = xml ? [B(`Baixar arquivo (${n})`, () => fazLeva(arquivoXml), 'ok', { disabled: oc || !n })] : noCelular ? [B(`Baixar arquivo para o Mihon (${n})`, () => fazLeva(mihonPassagem), 'ok', { disabled: oc || !n })] : S ? [B(`Baixar para o Mihon (${np})`, () => fazLeva(mihonPronto), 'fino', { disabled: oc || !np }), B(`Pôr no Suwayomi${+cfgLeva().baixar ? ' e baixar' : ''} (${np})`, () => fazLeva(poeNoSu), 'ok', { disabled: oc || !np })] : [B(`Arquivo do Mihon sem o Suwayomi (${n})`, () => fazLeva(mihonPassagem), 'fino', { disabled: oc || !n })];
  const vazio = V.novas ? 'Nada novo para levar. Desligue “Só as que ainda não levei” para ver todas.' : xml ? 'Nenhuma obra desse tipo em Quero.' : 'Nenhum mangá, manhwa ou manhua em Quero.';
  const c = $('levaCorpo'), y = c.scrollTop; c.replaceChildren(...[...topo, ...meio, el('div', { class: 'itens' }, ...(l.length ? l.map(item) : [el('p', { class: 'nada' }, vazio)]))].filter(Boolean)); c.scrollTop = y; $('levaFim').replaceChildren(...fim); $('levaFecha').onclick = () => $('dlgLeva').close();
  if (foco) [...$('dlgLeva').querySelectorAll('[data-f]')].find(b => b.dataset.f === foco)?.focus({ preventScroll: true }) }
