'use strict';
/* ligação entre aparelhos: cada um publica, cifrado, tudo o que sabe em servidores públicos (relays Nostr) e lê o que os outros publicaram. A chave vem do código da ligação e nunca sai dos aparelhos. Carrega antes do app.js e só define coisas. */
const RELAYS = ['wss://nos.lol', 'wss://relay.primal.net', 'wss://offchain.pub', 'wss://nostr.mom', 'wss://relay.snort.social'];
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', PARTE = 45000;
const EL = { redes: new Map(), partes: new Map(), docs: new Map(), chaves: null, relogio: 0, indo: false, denovo: false, publicou: 0, quieto: false, estado: '', convite: '', mostra: false, erro: '', refazendo: false };
const elo = () => le('elo', null), poeElo = p => { EL.quieto = true; poe('elo', { ...elo(), ...p }); EL.quieto = false };

/* ---------- código ---------- */
function novoCodigo() { const b = crypto.getRandomValues(new Uint8Array(26)); return [...b].map(x => LETRAS[x & 31]).join('') }
const limpaCodigo = t => { t = String(t || ''); const h = /elo=([^&\s]+)/i.exec(t); t = (h ? h[1] : t).toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V'); return t.length === 26 && [...t].every(c => LETRAS.includes(c)) ? t : '' };
const mostraCodigo = c => c.match(/.{1,5}/g).join('-'), linkElo = c => location.origin + location.pathname.replace(/index\.html$/, '') + '#elo=' + c;
let baseElo; const carregaBase = () => baseElo ||= new Promise((ok, nao) => { if (globalThis.EloBase) return ok(); const s = el('script', { src: 'elo-base.js' }); s.onload = ok; s.onerror = () => { baseElo = null; nao(new ErroApi('Não consegui carregar uma parte do aplicativo. Confira a internet.', 1)) }; document.head.append(s) });
async function chavesElo(c) { await carregaBase(); const sk = EloBase.sha('magnum-opus/assina/' + c), aes = await crypto.subtle.importKey('raw', EloBase.sha('magnum-opus/cifra/' + c), 'AES-GCM', false, ['encrypt', 'decrypt']); return { c, sk, pk: EloBase.publica(sk), aes } }

/* ---------- cifra ---------- */
const passa = async (b, f) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }, de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function fecha(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, EL.chaves.aes, await passa(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate-raw')))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r) }
async function abreDoc(t) { const u = de64(t); return JSON.parse(new TextDecoder().decode(await passa(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, EL.chaves.aes, u.subarray(12))), new DecompressionStream('deflate-raw')))) }
function resumo(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) }

/* ---------- o que se junta: um registro por coisa, vale o mais novo ---------- */
const ordemBase = { anilist: 4, login: 4, mal: 3, mao: 2, mihon: 1 }, chaveLida = e => e.m.id || e.m.title.romaji;
/* devolve chave -> [valor, data de quando ainda não foi ligado] */
function colhe() {
  const r = new Map(), env = le('envios', {}); for (const [id, a] of Object.entries(marcas)) r.set('a/' + id, [a, a.d || 1]);
  estantes().forEach((e, o) => r.set('c/' + e.i, [{ n: e.n, o }, 1])); const mal = le('mal', []); for (const t of ['A', 'M']) { const l = mal.filter(e => e[0] === t); if (l.length) r.set('l/' + t, [l, env[t] || 1]) }
  for (const e of le('mihon', [])) r.set('h/' + chaveLida(e), [e.h == null && e.s == null ? { ...e, h: e.w } : e, 2]); const s = suwaObras(); if (Object.keys(s).length) r.set('s', [s, env.S || 1]);
  const c = le('cfg', {}), aj = c.ajuste || {}, ev = [...(c.evita || [])].sort(); if (Object.keys(aj).length || ev.length || elo()?.som) r.set('g', [{ aj, ev }, 1]);
  const rf = elo()?.refaz, p = rf && 'p' in rf ? rf.p : le('perfil', null); if (p) r.set('p', [{ de: p.de === 'login' ? 'anilist' : p.de, nome: p.nome, ...(p.escolhas ? { escolhas: p.escolhas } : {}) }, ordemBase[p.de] || 1]); for (const k in env) r.set('e/' + k, [env[k], 1]); return r }
/* mesma obra lida nos dois aparelhos antes de ligar: fica o que cada um sabe */
function somaLida(x, y) { const forte = (a, b) => a == null ? b : b == null ? a : a < 0 || b < 0 ? Math.min(a, b) : Math.max(a, b), o = { m: x.m, w: 0 }, h = forte(x.h, y.h), s = forte(x.s, y.s); if (h != null) o.h = h; if (s != null) o.s = s; const f = x.fixo ? x : y.fixo ? y : null; if (f) { o.fixo = true; o.w = f.w } else o.w = juntaPeso(o); return o }
/* compara com a última foto e carimba o que mudou neste aparelho */
function carimba() {
  const agora = colhe(), som = le('elosom', {}), novo = !elo().som, t0 = Date.now(); const est = new Map();
  for (const [k, [v, t]] of agora) { const h = resumo(JSON.stringify(v)), s = som[k]; if (!s) som[k] = [novo ? t : t0, h]; else if (s[1] !== h) som[k] = [Math.max(t0, s[0] + 1), h]; est.set(k, v) }
  for (const k in som) if (!agora.has(k)) { if (som[k][1]) som[k] = [Math.max(t0, som[k][0] + 1), 0]; else if (t0 - som[k][0] > 180 * 864e5) delete som[k] }
  const n = Object.keys(vistos).length, e = elo(), p = { som: 1, nv: n }; if (e.nv && !n) p.vz = DIA(); EL.quieto = true; poe('elosom', som); EL.quieto = false; if (e.nv !== n || !e.som) poeElo(p); return { som, est } }

/* ---------- juntar ---------- */
function junta() {
  const { som, est } = carimba(), muda = new Map(), e = elo(); let vz = e.vz || 0, mudouV = false; for (const d of EL.docs.values()) vz = Math.max(vz, d.vz || 0);
  for (const d of EL.docs.values()) for (const [k, [t, v]] of Object.entries(d.r || {})) {
    const s = som[k], h = v == null ? 0 : resumo(JSON.stringify(v)); if (s && s[1] === h) { if (t > s[0]) s[0] = t; continue }
    if (s && k.startsWith('h/') && s[1] && h && t <= 10 && s[0] <= 10) { const a = est.get(k), [x, y] = h < s[1] ? [v, a] : [a, v], o = somaLida(x, y); som[k] = [Math.max(t, s[0]) + 1, resumo(JSON.stringify(o))]; est.set(k, o); muda.set(k, o); continue }
    if (s && (s[0] > t || s[0] === t && String(s[1]) > String(h))) continue; if (k === 'g' && danger) continue; som[k] = [t, h]; est.set(k, v); muda.set(k, v) }
  if (vz > (e.vz || 0)) { for (const i in vistos) if (vistos[i] <= vz) { delete vistos[i]; mudouV = true } }
  for (const d of EL.docs.values()) for (const [i, x] of Object.entries(d.vi || {})) if (x > (vistos[i] ?? -1) && (x > vz || d.vz === vz) && DIA() - x < 400) { vistos[i] = x; mudouV = true }
  EL.quieto = true; try { if (muda.size) aplicaElo(muda); poe('elosom', som); if (mudouV) poe('vistos', vistos); poe('elo', { ...elo(), vz, nv: Object.keys(vistos).length }) } finally { EL.quieto = false }
  if (muda.size) mostraElo(muda); return muda.size }
function aplicaElo(muda) {
  const env = le('envios', {}); let mih = null, mal = null, est = null, mEnv = false;
  for (const [k, v] of muda) { const i = k.slice(2); switch (k[0]) {
    case 'a': if (v) marcas[i] = v; else delete marcas[i]; break;
    case 'c': est ||= estantes().map((e, o) => ({ ...e, o })); est = est.filter(e => e.i !== i); if (v) est.push({ i, n: v.n, o: v.o }); break;
    case 'l': mal = (mal || le('mal', [])).filter(e => e[0] !== i); if (v) mal = [...mal, ...v]; break;
    case 'h': mih ||= new Map(le('mihon', []).map(e => [String(chaveLida(e)), e])); if (v) mih.set(i, v); else mih.delete(i); break;
    case 's': guardaSuwa(v || null); break;
    case 'g': cfg.ajuste = v?.aj || {}; cfg.evita = v?.ev || []; cfg.quer = cfg.quer.filter(x => !cfg.evita.includes(x)); salvaCfg(); break;
    case 'e': mEnv = true; if (v) env[i] = v; else delete env[i] } }
  if (mal) poe('mal', mal.length ? mal : null); if (mih) poe('mihon', mih.size ? [...mih.values()] : null); if (mEnv) poe('envios', env);
  if (est) { est.sort((a, b) => a.o - b.o || a.i.localeCompare(b.i)); const por = new Map(); // categoria com o mesmo nome nos dois vira uma só
    for (const e of est) { const y = por.get(liso(e.n)); if (!y) por.set(liso(e.n), e); else { const [fica, sai] = y.i < e.i ? [y, e] : [e, y]; por.set(liso(e.n), fica); for (const a of Object.values(marcas)) if (a.p?.includes(sai.i)) a.p = [...new Set(a.p.map(x => x === sai.i ? fica.i : x))] } } poe('estantes', [...por.values()].map(({ i, n }) => ({ i, n }))) }
  poe('marcas', marcas); if ([...muda.keys()].some(k => 'lhp'.includes(k[0]))) poeElo({ refaz: { ...(elo().refaz || {}), ...(muda.has('p') ? { p: muda.get('p') } : {}), sim: 1 } }) }
function mostraElo(muda) {
  for (const m of [...mao, ...midias.values()]) m.fim = marcas[m.id]?.f || null; recalcula(); for (const id in marcas) reserva.delete(+id); desenha(); if (muda.has('g')) desenhaFiltro();
  const digita = /INPUT|SELECT/.test(document.activeElement?.tagName || ''); if ((($('dlgLista').open) || document.body.dataset.tela === 'lista') && !digita) desenhaLista(); refazElo() }
/* listas novas mudam o gosto: refaz o perfil a partir delas */
async function refazElo() {
  const r = elo()?.refaz; if (!r?.sim || EL.refazendo || ocupado) return; EL.refazendo = true;
  try {
    const mal = le('mal', []).length, mih = le('mihon', []).length; let b = 'p' in r ? r.p : perfil; if (!b && (mal || mih)) b = { de: mal ? 'mal' : 'mihon' }; if (b && mal && ['mihon', 'mal'].includes(b.de)) b = { ...b, de: 'mal' }; else if (b?.de === 'mal' && !mal) b = mih ? { de: 'mihon' } : null; else if (b?.de === 'mihon' && !mih) b = null;
    const antes = perfil; let p = null; if (b) { if (perfil?.de === 'login' && b.de === 'anilist' && b.nome === perfil.nome) b = perfil; else perfil = { nome: b.nome || '', de: b.de, ids: b.escolhas || [], escolhas: b.escolhas }; try { p = await refazBase(() => { }) } finally { perfil = antes } }
    if (!elo()) return; const l = mao, v = document.body.dataset.vista; EL.quieto = true; aplicaPerfil(p); EL.quieto = false; mao = l; if (!p && v === 'mesa' && l.length) vista('mesa'); poeElo({ refaz: null }); if (p) { diz(`Listas do outro aparelho recebidas. O sorteio conhece ${obras(p.total)} suas.`) } desenhaFiltro(); desenha(); agendaElo(1500) } catch (x) { EL.erro = x.message; EL.quieto = false; setTimeout(refazElo, 70000) } finally { EL.refazendo = false; pintaElo() } }

/* ---------- servidores ---------- */
function ligaRede(u) {
  const x = { u, ws: null, leu: false, tem: new Map(), tent: 0 }; EL.redes.set(u, x);
  const vai = () => { if (EL.redes.get(u) !== x || document.hidden) return; let ws; try { ws = new WebSocket(u) } catch { return } x.ws = ws; x.leu = false; x.tem.clear();
    ws.onopen = () => { x.tent = 0; ws.send(JSON.stringify(['REQ', 'mo', { kinds: [30078], authors: [EL.chaves.pk] }])) };
    ws.onmessage = async ev => { let m; try { m = JSON.parse(ev.data) } catch { return } if (m[0] === 'EVENT') await recebeParte(x, m[2]); else if (m[0] === 'EOSE') { x.leu = true; agendaElo(150) } else if (m[0] === 'OK' && m[2]) { EL.gravou = (EL.gravou || 0) + 1; if (EL.gravou === 1) { poeElo({ quando: Date.now() }); pintaElo() } } };
    ws.onclose = () => { x.ws = null; x.leu = false; if (EL.redes.get(u) === x && !document.hidden) setTimeout(vai, Math.min(120000, 4000 * 2 ** x.tent++)) } };
  x.vai = vai; vai() }
const redesLidas = () => [...EL.redes.values()].filter(x => x.leu && x.ws?.readyState === 1);
async function recebeParte(x, ev) {
  if (ev?.pubkey !== EL.chaves?.pk) return; const d = ev.tags.find(t => t[0] === 'd')?.[1] || '', [, dev] = /^mo:([a-z0-9]+):\d+$/.exec(d) || []; if (!dev) return; let c; try { c = JSON.parse(ev.content) } catch { return } if (!(c.v > 0)) return;
  if (dev === elo()?.id) { x.tem.set(c.i, c.v); return } const y = EL.docs.get(dev); if (y && y.v >= c.v) return; if (!c.n) { EL.docs.delete(dev); EL.docs.set(dev, { v: c.v, fora: 1 }); pintaElo(); return }
  const k = dev + ':' + c.v, p = EL.partes.get(k) || []; p[c.i] = c.c; EL.partes.set(k, p); if (p.filter(z => z != null).length < c.n) return; EL.partes.delete(k);
  try { const o = await abreDoc(p.join('')); if ((EL.docs.get(dev)?.v || 0) < c.v) { EL.docs.set(dev, { ...o, v: c.v }); if (x.leu) agendaElo(200) } } catch { } }
/* publica tudo o que este aparelho sabe; cada um escreve só no próprio lugar */
async function publica(forca) {
  const { som, est } = carimba(), r = {}; for (const k in som) r[k] = som[k][1] ? [som[k][0], est.get(k)] : [som[k][0]]; const e = elo(), vi = {}; for (const i in vistos) if (DIA() - vistos[i] < 400) vi[i] = vistos[i];
  const corpo = { r, vi, vz: e.vz || 0 }, marca = resumo(JSON.stringify(corpo)), falta = redesLidas().filter(x => { const n = e.partes || 0; if (!e.v || !n) return true; for (let i = 0; i < n; i++) if (x.tem.get(i) !== e.v) return true; return false }); if (marca === e.marca && !falta.length && !forca) return;
  const v = Math.max(Date.now(), (e.v || 0) + 1000), c = await fecha({ ...corpo, nome: nomeAparelho() }), ps = c.match(new RegExp(`.{1,${PARTE}}`, 'g')), quem = redesLidas(); if (!elo()) return; EL.gravou = 0;
  ps.forEach((p, i) => { const ev = EloBase.assina(EL.chaves.sk, { kind: 30078, created_at: Math.floor(v / 1000), tags: [['d', `mo:${e.id}:${i}`]], content: JSON.stringify({ v, i, n: ps.length, c: p }) }); for (const x of quem) if (x.ws?.readyState === 1) { x.ws.send(JSON.stringify(['EVENT', ev])); x.tem.set(i, v) } });
  EL.publicou = Date.now(); poeElo({ v, partes: ps.length, marca }) }
function agendaElo(ms = 6000) { if (!elo() || !EL.chaves) return; const quer = Date.now() + ms; if (EL.relogio && EL.quer <= quer) return; clearTimeout(EL.relogio); EL.quer = quer; EL.relogio = setTimeout(() => { EL.relogio = 0; andaElo() }, ms) }
async function andaElo(forca) {
  if (!elo() || !EL.chaves) return; if (EL.indo) { EL.denovo = true; return } if (!redesLidas().length) { pintaElo(); return } EL.indo = true;
  try { let n = 0; while (junta() && n++ < 3); await publica(forca); EL.erro = '' } catch (e) { EL.erro = e.message || 'falha' } finally { EL.indo = false; EL.quieto = false; pintaElo(); if (EL.denovo) { EL.denovo = false; agendaElo(800) } } }
/* chamado pelo poe() a cada gravação */
function mudouDado(k) { if (['elo', 'perfil', 'marcas'].includes(k)) setTimeout(chamaElo); if (EL.quieto || !['marcas', 'estantes', 'mal', 'mihon', 'suwa', 'cfg', 'perfil', 'envios', 'vistos'].includes(k)) return; agendaElo(k === 'vistos' ? 9000 : 4000) }

/* ---------- ligar e desligar ---------- */
const nomeAparelho = () => { const u = navigator.userAgent, b = /OPR\//.test(u) ? 'Opera' : /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Firefox/.test(u) ? 'Firefox' : /Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : ''; return (/android|iphone/i.test(u) ? 'Celular' : /ipad|tablet/i.test(u) ? 'Tablet' : 'Computador') + (b ? ` (${b})` : '') };
async function comecaElo() { const e = elo(); if (!e) return; try { EL.chaves = await chavesElo(e.c) } catch { setTimeout(comecaElo, 30000); return } if (elo()?.c !== e.c) return; for (const u of RELAYS) if (!EL.redes.has(u)) ligaRede(u); refazElo(); setTimeout(pintaElo, 8000) }
function paraElo() { clearTimeout(EL.relogio); EL.relogio = 0; for (const x of [...EL.redes.values()]) { EL.redes.delete(x.u); x.ws?.close() } EL.docs.clear(); EL.partes.clear(); EL.chaves = null }
async function criaElo(c) { paraElo(); EL.quieto = true; poe('elosom', null); poe('elo', { c, id: [...crypto.getRandomValues(new Uint8Array(6))].map(x => (x % 36).toString(36)).join('') }); EL.quieto = false; await comecaElo() }
async function largaElo() { const e = elo(); if (e && EL.chaves) for (let i = 0; i < (e.partes || 1); i++) { const v = Math.max(Date.now(), (e.v || 0) + 1000), ev = EloBase.assina(EL.chaves.sk, { kind: 30078, created_at: Math.floor(v / 1000), tags: [['d', `mo:${e.id}:${i}`]], content: JSON.stringify({ v, i, n: 0 }) }); for (const x of redesLidas()) x.ws.send(JSON.stringify(['EVENT', ev])) } await espera(500); paraElo(); EL.quieto = true; poe('elo', null); poe('elosom', null); EL.quieto = false }
function convidaElo(c) { EL.convite = c; const ja = elo(); if (ja?.c === c) { diz('Este aparelho já está nessa ligação.'); EL.convite = ''; return } $('eloTexto').textContent = (ja ? 'Este aparelho já tem outra ligação, que será trocada por esta. ' : '') + 'As marcações, listas, categorias e cartas já mostradas dos dois aparelhos vão se juntar. Só aceite se o código for seu.'; $('dlgElo').showModal() }
const abreElo = () => { painel = 'aparelhos'; vendo = ''; tela('perfil'); desenhaAjustes() };
/* atalho no topo e convite na mesa, enquanto não houver ligação */
function chamaElo() { const on = !!elo(); $('nomeElo').textContent = on ? 'Aparelhos' : noCelular ? 'Ligar computador' : 'Ligar celular'; $('abreElo').setAttribute('aria-label', $('nomeElo').textContent); $('faixaTexto').textContent = `Usa o Magnum Opus também no ${noCelular ? 'computador' : 'celular'}? Ligue os dois e as listas e cartas deixam de se repetir.`; $('faixaElo').hidden = on || le('semelo', false) || !perfil && !Object.keys(marcas).length }
function ligaElo() {
  $('abreElo').onclick = $('faixaLiga').onclick = abreElo; $('faixaFecha').onclick = () => { poe('semelo', true); chamaElo() }; chamaElo();
  $('eloNao').onclick = () => $('dlgElo').close(); $('eloSim').onclick = async () => { const c = EL.convite; $('dlgElo').close(); diz('Ligando os aparelhos.'); await criaElo(c); if (elo()) diz('Aparelhos ligados. As listas chegam em alguns segundos.'); pintaElo() };
  document.addEventListener('visibilitychange', () => { if (!elo() || !EL.chaves) return; if (document.hidden) { if (EL.relogio) { clearTimeout(EL.relogio); EL.relogio = 0; andaElo() } } else for (const x of EL.redes.values()) if (!x.ws) x.vai() });
  addEventListener('hashchange', veHash); veHash(); comecaElo() }
function veHash() { const h = /[#&]elo=/.test(location.hash); if (!h) return; const c = limpaCodigo(location.hash); history.replaceState(null, '', location.pathname + location.search); if (c) convidaElo(c); else diz('Esse link de ligação está incompleto.') }

/* ---------- tela ---------- */
const haQuanto = v => { const m = Math.round((Date.now() - v) / 60000); return m < 2 ? 'agora há pouco' : m < 60 ? `há ${m} minutos` : m < 1440 ? `há ${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? 'hora' : 'horas'}` : `há ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'dia' : 'dias'}` };
function pintaElo() { if (painel === 'aparelhos' && !vendo && $('ajCorpo').childElementCount && !/INPUT/.test(document.activeElement?.tagName || '')) desenhaAjustes() }
function pAparelhos() {
  const e = elo(), entra = el('form', { class: 'usa', onsubmit(ev) { ev.preventDefault(); const c = limpaCodigo(ev.target.elements[0].value); if (!c) { recado('Código incompleto. São 26 letras e números.'); return } recado(''); convidaElo(c) } }, el('input', { 'aria-label': 'Código da ligação', placeholder: 'cole o código ou o link', autocapitalize: 'characters', autocomplete: 'off', spellcheck: false }), el('button', { class: 'fino' }, 'Ligar'));
  if (!e) return [el('p', { class: 'resumo-aj' }, 'Ligue o celular e o computador uma vez, e os dois passam a ter as mesmas marcações, listas e categorias. A carta que você vira em um não volta no outro.'),
    linha('Primeiro aparelho', 'Cria a ligação e mostra um QR Code para o outro ler.', bt('Criar ligação', () => trabalha('Criando a ligação.', async () => { await criaElo(novoCodigo()); EL.mostra = true; return '' }), 'ok')), linha('Já tenho um código', 'Use o que apareceu no outro aparelho.', entra),
    el('p', { class: 'miudo' }, 'Sem conta e sem senha. Os dados passam cifrados por servidores públicos, e só quem tem o código consegue ler.')];
  const on = redesLidas().length, l = [...EL.docs.values()].filter(d => !d.fora).sort((a, b) => b.v - a.v), qr = EL.mostra && globalThis.EloBase ? el('div', { class: 'qr-elo' }) : null; if (qr) { const d = el('div', { class: 'qr-arte', role: 'img', 'aria-label': 'QR Code da ligação' }); d.innerHTML = EloBase.qr(linkElo(e.c)); qr.append(d, el('div', {}, el('p', {}, 'No outro aparelho, aponte a câmera para o QR Code e aceite a ligação. Se o aplicativo não abrir, use o código em Perfil, Aparelhos.'), el('code', {}, mostraCodigo(e.c)), el('div', { class: 'botoes' }, bt('Copiar link', async () => { try { await navigator.clipboard.writeText(linkElo(e.c)); recado('Link copiado. Mande só para você mesmo: quem tiver o link vê as suas listas.') } catch { recado('Não deu para copiar. Use o código.') } }), bt('Esconder', () => { EL.mostra = false; desenhaAjustes() })))) }
  return [el('p', { class: 'resumo-aj', role: 'status' }, EL.refazendo ? 'Recebi listas do outro aparelho. Refazendo o seu gosto.' : !on ? 'Sem contato com os servidores agora. Continuo tentando, e nada se perde.' : l.length ? `Ligado.${e.quando ? ` Última atualização ${quando(e.quando)}.` : ''}` : 'Ligação criada. Falta ligar o outro aparelho.'), qr,
    linha('Este aparelho', nomeAparelho(), null), ...l.map(d => linha(d.nome || 'Outro aparelho', `Mandou novidades ${haQuanto(d.v)}.`, null)),
    linha('Ligar mais um', 'Mostra o QR Code e o código desta ligação.', EL.mostra ? null : bt('Mostrar código', async () => { await carregaBase().catch(() => { }); EL.mostra = true; desenhaAjustes() })), linha('Atualizar', 'Acontece sozinho quando algo muda. O botão força agora.', bt('Atualizar agora', () => trabalha('Atualizando.', async () => { for (const x of EL.redes.values()) if (!x.ws) x.vai(); await espera(1500); await andaElo(true); return redesLidas().length ? 'Pronto.' : 'Sem contato com os servidores. Confira a internet.' }))),
    el('div', { class: 'pe-aj' }, perigo('Desligar este aparelho', () => trabalha('Desligando.', async () => { await largaElo(); EL.mostra = false; return 'Desligado. O que já estava aqui continua neste aparelho.' })))] }
