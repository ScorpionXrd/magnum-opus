'use strict';
/* o que vem do Suwayomi: leitura da biblioteca como gosto, carta que mostra se a obra existe nas fontes da pessoa e download dos primeiros capítulos. Carrega depois do leva.js e só define coisas. */
const SW = { fila: [], andando: false, vendo: new Set(), liga: null, caiu: 0, pondo: '' };
const leEsta = m => LEITURA.includes(tipoDe(m));
const QUANTOS = [['0', 'Não baixar'], ['10', 'Os 10 primeiros'], ['25', 'Os 25 primeiros'], ['50', 'Os 50 primeiros'], ['100', 'Os 100 primeiros'], ['9999', 'Todos']];

/* ---------- ligação ---------- */
/* sem a permissão já dada, uma chamada no meio do sorteio abriria um aviso do navegador */
async function podeLocal() { if (location.protocol !== 'https:') return true; for (const name of ['loopback-network', 'local-network-access']) try { return (await navigator.permissions.query({ name })).state === 'granted' } catch { } return true }
function suVivo() {
  if (V.su) return Promise.resolve(true); if (noCelular || !cfgLeva().ligado || Date.now() - SW.caiu < 120000) return Promise.resolve(false);
  return SW.liga ||= (async () => { try { if (!await podeLocal()) throw 0; await ligaSu(); return true } catch { SW.caiu = Date.now(); return false } finally { SW.liga = null } })() }

/* ---------- biblioteca como gosto ---------- */
const suwaObras = () => le('suwa', {});
let cacheLeitura = null;
/* o que a pessoa já leu desta obra; com a obra em duas fontes, vale a mais lida */
function leituraDe(id) { if (!cacheLeitura) { cacheLeitura = new Map(); for (const [su, o] of Object.entries(suwaObras())) if (o.a) { const y = cacheLeitura.get(o.a); if (!y || o.l > y.l || o.l === y.l && o.n > y.n) cacheLeitura.set(o.a, { su, ...o }) } } return cacheLeitura.get(+id) }
function guardaSuwa(o) { poe('suwa', o); cacheLeitura = null }
const textoLeitura = r => r.l ? r.l >= r.n ? `Você leu os ${r.n} capítulos.` : `Você leu ${r.l} de ${r.n} capítulos.` : `Está na sua biblioteca, com ${r.n === 1 ? '1 capítulo' : r.n + ' capítulos'}.`;
/* lê a biblioteca e devolve se o gosto mudou */
async function leSuwa(progresso = () => { }) {
  if (!V.su) await ligaSu(); progresso('Lendo a biblioteca do Suwayomi.');
  const d = await gqSu('{mangas(condition:{inLibrary:true}){nodes{id title genre unreadCount chapters{totalCount} categories{nodes{name}} trackRecords{nodes{remoteId trackerId}}}}}', {}, 60000), velhas = suwaObras(), limite = Date.now() - 14 * 864e5;
  const l = d.mangas.nodes.map(m => { const v = velhas[m.id], tr = k => +m.trackRecords.nodes.find(x => x.trackerId === k)?.remoteId || undefined; return { t: m.title.trim(), lidos: Math.max(0, m.chapters.totalCount - m.unreadCount), tem: m.chapters.totalCount, fav: true, larga: m.categories.nodes.some(c => LARGOU.test(c.name)), gen: m.genre || [], al: tr(2) || v?.a, ml: tr(1), sus: [m.id], nao: !!v && !v.a && v.q > limite } });
  if (!l.length) throw new ErroApi('A biblioteca do Suwayomi está vazia.', 1);
  const jeito = () => JSON.stringify(le('mihon', []).map(e => [e.m.id || e.m.title.romaji, e.w]).sort((a, b) => String(a[0]).localeCompare(String(b[0])))), antes = jeito(), achou = await perfilMihon(l, progresso, 's'), novo = {};
  for (const x of l) { const v = velhas[x.sus[0]]; novo[x.sus[0]] = { a: achou.get(x.sus[0]) || 0, l: x.lidos, n: x.tem, t: x.t, q: x.nao ? v.q : Date.now(), ...(x.larga ? { x: 1 } : {}) } }
  guardaSuwa(novo); return jeito() !== antes }
async function perfilSu(progresso) { await leSuwa(progresso); return refazBase(progresso) }
/* uma vez por dia, sem avisar, se a pessoa já tinha lido a biblioteca antes */
async function atualizaSu() { const q = le('envios', {}).S; if (!q || Date.now() - q < 72e6 || !await suVivo()) return; try { if (await leSuwa()) { const p = await refazBase(() => { }), l = mao; aplicaPerfil(p); mao = l; desenha() } } catch { } }

/* ---------- a carta tem nas suas fontes? ---------- */
const fontesDe = () => le('fontes', {});
function fonteGuardada(id) { const f = fontesDe()[id]; return f && !(f.m && f.de == null) && DIA() - f.d < (f.m ? 21 : 5) ? f : null }
function guardaFonte(id, f) { const o = fontesDe(); o[id] = { ...f, d: DIA() }; const ks = Object.keys(o); if (ks.length > 500) for (const k of ks.sort((a, b) => o[a].d - o[b].d).slice(0, 100)) delete o[k]; poe('fontes', o) }
/* texto curto para a carta */
function etiqueta(m) { if (noCelular || !leEsta(m)) return ''; const r = leituraDe(m.id); if (r) return 'Na sua biblioteca'; const f = V.su && fonteGuardada(m.id); return f?.m ? doMeio(f) ? `Só do ${f.de} em diante` : `Tem em ${V.su.por.get(f.s)?.name || 'uma fonte sua'}` : '' }
const comFonte = r => { const o = r?.ops.find(x => x.id === r.esc); return o ? { m: o.id, s: o.sourceId, t: o.title, c: o.caps || 0, u: o.url, de: o.de || 0 } : { m: 0 } };
function olhaFonte(m) { if (noCelular || !leEsta(m) || !cfgLeva().ligado || cfg.fontes === false || leituraDe(m.id) || fonteGuardada(m.id) || SW.vendo.has(m.id)) return; SW.vendo.add(m.id); SW.fila.push(m); andaFila() }
async function andaFila() {
  if (SW.andando) return; SW.andando = true;
  try { while (SW.fila.length) { const m = SW.fila.shift(); if (!await suVivo()) { SW.vendo.clear(); SW.fila = []; break } try { const r = await achaUma(m.id, { m, rapida: true }); if (r.falhas < r.total) guardaFonte(m.id, { ...comFonte(r), n: r.total }) } catch { } SW.vendo.delete(m.id); mostraFonte(m); await espera(400) } } finally { SW.andando = false; const t = obraNaTela(); if (t) pintaFonte(t) } }
function mostraFonte(m) { if (mao.includes(m) && !cena) desenhaGrade(); if (obraNaTela()?.id === m.id) pintaFonte(m) }

/* ---------- pôr na biblioteca e baixar ---------- */
/* um capítulo por número: fontes com vários grupos repetem o mesmo capítulo */
function primeiros(caps, quantos) {
  const grupo = {}, por = new Map(); for (const c of caps) { grupo[c.scanlator || ''] = (grupo[c.scanlator || ''] || 0) + 1; const k = c.chapterNumber >= 0 ? c.chapterNumber : 'x' + c.name; por.set(k, [...(por.get(k) || []), c]) }
  return [...por.values()].filter(l => !l.some(c => c.isRead)).sort((a, b) => a[0].chapterNumber - b[0].chapterNumber || a[0].sourceOrder - b[0].sourceOrder).slice(0, quantos).filter(l => !l.some(c => c.isDownloaded)).map(l => l.sort((a, b) => grupo[b.scanlator || ''] - grupo[a.scanlator || ''])[0].id) }
async function baixaPrimeiros(id) {
  const q = +cfgLeva().baixar; if (!q) return 0; const pede = async () => (await gqSu('query($i:Int!){manga(id:$i){chapters{nodes{id name chapterNumber scanlator sourceOrder isRead isDownloaded}}}}', { i: id })).manga.chapters.nodes; let c = await pede();
  if (!c.length) { await gqSu('mutation($i:Int!){fetchMangaAndChapters(input:{id:$i,fetchManga:false,fetchChapters:true}){chapters{id}}}', { i: id }, 40000); c = await pede() }
  const ids = primeiros(c, q); if (ids.length && (await gqSu('mutation($x:[Int!]!){enqueueChapterDownloads(input:{ids:$x}){downloadStatus{state}}}', { x: ids }, 45000)).enqueueChapterDownloads.downloadStatus.state === 'STOPPED') await gqSu('mutation{startDownloader(input:{}){downloadStatus{state}}}', {}, 45000).catch(() => { }); return ids.length }
const textoBaixa = n => n ? ` ${n === 1 ? '1 capítulo foi' : n + ' capítulos foram'} para a fila de downloads.` : '';
async function guardaNoSu(manga, id, a, cat) {
  const cs = []; for (const n of catsDe(a)) { const k = liso(n); if (!cat.has(k)) cat.set(k, (await gqSu('mutation($n:String!){createCategory(input:{name:$n}){category{id}}}', { n })).createCategory.category.id); cs.push(cat.get(k)) }
  await gqSu('mutation($i:Int!){updateManga(input:{id:$i,patch:{inLibrary:true}}){manga{id}}}', { i: manga.id }); await gqSu('mutation($i:Int!,$c:[Int!]){updateMangaCategories(input:{id:$i,patch:{addToCategories:$c}}){manga{id}}}', { i: manga.id, c: cs });
  const o = suwaObras(); o[manga.id] ||= { a: +id, l: 0, n: manga.caps || 0, t: manga.title, q: Date.now() }; guardaSuwa(o); try { return await baixaPrimeiros(manga.id) } catch { return -1 } }
const catsDoSu = async () => new Map((await gqSu('{categories{nodes{id name}}}')).categories.nodes.map(c => [liso(c.name), c.id]));
function escolheBaixa(depois = () => { }, trava = false) { const s = el('select', { 'aria-label': 'Baixar capítulos', 'data-f': 'baixar', disabled: trava, onchange(e) { salvaLeva({ baixar: e.target.value }); depois() } }, ...QUANTOS.map(([k, n]) => el('option', { value: k }, n))); s.value = String(cfgLeva().baixar); return s }

/* ---------- trecho da ficha ---------- */
function pintaFonte(m, t = $('tira'), aviso = '') {
  const s = t.querySelector('[data-p=fonte]'); if (!s) return; if (noCelular || !leEsta(m) || !cfgLeva().ligado) { s.replaceChildren(); return }
  const r = leituraDe(m.id), f = fonteGuardada(m.id), tit = el('h3', {}, 'No seu Suwayomi'), abre = id => el('a', { class: 'fino', href: `${enderecoSu()}/manga/${+id}`, target: '_blank', rel: 'noopener' }, 'Abrir no Suwayomi'), av = aviso ? el('p', { role: 'status' }, aviso) : null, B = (n, f, c = 'fino') => el('button', { class: c, onclick: f }, n);
  const oc = SW.pondo === m.id; let corpo = [];
  if (r) corpo = [el('p', {}, textoLeitura(r)), av, el('div', { class: 'botoes' }, abre(r.su))];
  else if (oc) corpo = [av || el('p', { role: 'status' }, 'Um momento.')];
  else if (SW.vendo.has(m.id)) corpo = [el('p', { role: 'status' }, 'Procurando nas suas fontes.')];
  else if (!V.su) corpo = [];
  else if (f?.m) { const fo = V.su.por.get(f.s); corpo = [el('p', {}, `Tem em ${fo ? nomeFonte(fo) : 'uma das suas fontes'}${f.c ? `, com ${f.c === 1 ? '1 capítulo' : f.c + ' capítulos'}` : ''}.${liso(f.t) !== liso(titulo(m)) ? ` Lá ela se chama “${f.t}”.` : ''}`), doMeio(f) ? el('p', { class: 'falta' }, `Essa fonte só lista do capítulo ${f.de} em diante.` + (f.tudo ? ' Não achei outra com o começo.' : '')) : null, av, el('div', { class: 'botoes baixa' }, doMeio(f) && !f.tudo ? B('Procurar outra fonte', () => procuraUma(m), 'ok') : null, escolheBaixa(), B('Pôr no Suwayomi', () => poeUma(m), doMeio(f) ? 'fino' : 'ok'), abre(f.m))] }
  else corpo = [av || (f ? el('p', {}, f.tudo ? 'Não achei em nenhuma das suas fontes.' : 'Não achei nas fontes que você mais usa.') : null), f?.tudo ? null : el('div', { class: 'botoes' }, B('Procurar em todas as fontes', () => procuraUma(m)))];
  corpo = corpo.filter(Boolean); s.replaceChildren(...(corpo.length ? [tit, ...corpo] : [])) }
async function procuraUma(m) { SW.pondo = m.id; pintaFonte(m, undefined, 'Procurando em todas as suas fontes. Pode levar um minuto.'); let e = ''; try { const r = await achaUma(m.id, { m }); guardaFonte(m.id, { ...comFonte(r), tudo: 1 }) } catch (x) { e = x.message } SW.pondo = ''; if (mao.includes(m)) desenhaGrade(); if (obraNaTela()?.id === m.id) pintaFonte(m, undefined, e) }
async function poeUma(m) {
  const f = fonteGuardada(m.id); SW.pondo = m.id; pintaFonte(m, undefined, 'Colocando na sua biblioteca.'); let aviso;
  try { if (m.fim !== 'Q') { if (m.fim) tiraDaLista(m.id); m.aberta = true; await marca(m, 'Q') } const n = await guardaNoSu({ id: f.m, title: f.t, caps: f.c }, m.id, marcas[m.id], await catsDoSu()); anota([m.id], 's'); aviso = 'Pronto, está na biblioteca.' + (n < 0 ? ' Os downloads não entraram na fila. Comece por lá.' : textoBaixa(n)) } catch (e) { aviso = 'Não deu certo: ' + e.message }
  SW.pondo = ''; if (mao.includes(m)) desenhaGrade(); if (obraNaTela()?.id === m.id) pintaFonte(m, undefined, aviso) }
