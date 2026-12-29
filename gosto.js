'use strict';
/* o que ensina o sorteio: opinião sobre o que já viu, peso das marcações, mistura de várias obras e sorteio da própria lista. Carrega antes do app.js e só define coisas. */

/* ---------- opinião ---------- */
const OPINIOES = [[2, 'Amei'], [1, 'Gostei'], [0, 'Normal']];
const selo = m => { const o = OPINIOES.find(x => x[0] === marcas[m.id]?.o); return m.fim === 'K' && o ? `Já vi: ${o[1].toLowerCase()}` : SELO[m.fim] };
function opina(id, o, anda = true) {
  const a = marcas[id]; if (!a) return; if (o == null) delete a.o; else a.o = o; poe('marcas', marcas); recalcula(); const i = mao.findIndex(m => m.id === +id);
  if (anda && i >= 0 && i === sel && !avulsa && !movel()) { const p = mao.findIndex((x, k) => k > sel && x.aberta && !x.fim); if (p >= 0) sel = p } desenha() }

/* ---------- peso de cada marcação no gosto ---------- */
/* temas que quase toda obra tem não dizem nada sobre gosto */
const SEMPESO = /^(Full Color|Long Strip|Male Protagonist|Primarily .+ Cast|Ensemble Cast|Heterosexual|Achromatic|CGI|Full CGI|Episodic|Vertical Video|4-koma)$/;
const pesoMarca = a => a.f === 'Q' ? .06 : a.f === 'X' ? -.09 : a.f === 'K' ? [0, .07, .14][a.o] || 0 : 0;
function recalcula() {
  aff = { ...(perfil?.aff || {}) }; for (const k in aff) if (SEMPESO.test(k)) delete aff[k];
  const largadas = new Set(le('mihon', []).filter(e => e.w < 0 && e.m.id).map(e => e.m.id)), som = {}; for (const id in marcas) { const a = marcas[id], w = a.f === 'Q' && largadas.has(+id) ? 0 : pesoMarca(a); if (w) for (const k of a.x || []) som[k] = (som[k] || 0) + w }
  for (const k in som) if (!SEMPESO.test(k)) aff[k] = (aff[k] || 0) + .6 * Math.tanh(som[k] / .6); // muitas marcações iguais param de empurrar
  affBase = { ...aff }; for (const k in cfg.ajuste) aff[k] = cfg.ajuste[k] > 0 ? Math.max(aff[k] || 0, 0) + .45 : Math.min(aff[k] || 0, 0) - .5;
  // o que a pessoa quer ver, amou ou gostou também vira ponto de partida das recomendações
  const por = new Map((perfil?.amadas || []).map(a => [a.i, a])); for (const id in marcas) { const a = marcas[id], w = a.f === 'Q' ? .55 : a.f === 'K' ? [0, .8, 1.3][a.o] || 0 : 0; if (a.f === 'Q' && (largadas.has(+id) || por.get(+id)?.w > w)) continue; if (w) por.set(+id, { i: +id, t: a.t, k: a.k, w, x: a.x || [], q: a.f === 'Q' }); else if (a.f === 'X') por.delete(+id) }
  amadas = [...por.values()].map(a => ({ ...a, t: nomeDe(a.i, a.t) })).sort((a, b) => b.w - a.w) }

/* ---------- mistura: obras parecidas com várias das suas ao mesmo tempo (MangaBaka) ---------- */
const citadas = new Map(), cita = t => { for (const [, n] of t.matchAll(/“(.*?)”/g)) citadas.set(n, (citadas.get(n) || 0) + 1) };
const LIDA = ['manga', 'manhwa', 'manhua', 'novel'], usadasMix = new Set();
const tiposLidos = () => cfg.tipos.length ? cfg.tipos.filter(k => LIDA.includes(k)) : ['manga', 'manhwa', 'manhua'];
async function idBaka(i) { const l = le('bkid', {}); if (i in l) return l[i]; const r = await pegaBaka('source/anilist/' + i); if (!r) return 0; const s = (r.series || [r])[0]; l[i] = s?.id || 0; poe('bkid', l); return l[i] }
const TAM = { curta: [1, 50], media: [51, 150], longa: [151, 0] };
function filtroBaka(tipos, temas = []) {
  const p = new URLSearchParams(); for (const t of tipos) p.append('type', t); for (const r of ['erotica', 'pornographic']) p.append('not_content_rating', r);
  const [a, b] = TAM[cfg.tamanho] || []; if (a) p.set('chapters_lower', a); if (b) p.set('chapters_upper', b); if (cfg.completas) p.set('status', 'completed');
  if (cfg.epocas.length) { const e = EPOCA[sorteia(cfg.epocas)]; if (e) { p.set('published_start_date_lower', e[1] || 1900); p.set('published_start_date_upper', `${Math.min(e[2], 2100)}-12-31`) } }
  for (const t of temas) if (GEN[t]) p.append('genre', t.toLowerCase().replace(/ /g, '_')); else p.append('tag', t); return p }
async function trazDoBaka(l, extra = () => ({})) {
  const por = new Map(); for (const x of l) { const s = x.series || x, i = s.source?.anilist?.id; if (!i || por.has(i) || conhecidas.has(i) || marcas[i] || DIA() - (vistos[i] ?? -999) < prazo()) continue; guardaBaka(i, s, true); if (!nomesSabidos()[i].e) { const l = (s.titles || []).filter(t => /^en/i.test(t.language || '')); const e = (l.find(t => t.is_primary) || l[0])?.title; if (e) sabe(i, { e }) } por.set(i, { caps: Math.floor(+s.total_chapters) || 0, ...extra(x) }) }
  const ids = [...por.keys()].slice(0, 45); if (!ids.length) return false; const d = await api(`query($i:[Int]){Page(perPage:50){media(id_in:$i){${CAMPOS}}}}`, { i: ids }); guarda(d.Page.media.map(m => ({ ...m, ...por.get(m.id) }))); return true }
async function porMistura() {
  const tipos = tiposLidos(); if (!tipos.length || soAnime() || danger) return false; let base = refs.length ? refs.filter(r => r.type === 'MANGA').map(r => ({ i: r.id, t: titulo(r), w: 1 })) : amadas.filter(a => LIDA.includes(a.k) && !usadasMix.has(a.i));
  if (!refs.length && base.length < 3 && usadasMix.size) { usadasMix.clear(); base = amadas.filter(a => LIDA.includes(a.k)) } if (base.length < (refs.length ? 1 : 2)) return false;
  base = base.map(b => [b, b.w * Math.random() / (1 + .3 * (citadas.get(b.t) || 0))]).sort((a, b) => b[1] - a[1]).slice(0, refs.length ? 10 : 3).map(x => x[0]); if (!refs.length) base.forEach(b => usadasMix.add(b.i));
  const nome = new Map(); for (const b of base) { const i = await idBaka(b.i); if (i) nome.set(i, b.t) } if (!nome.size) return false;
  const p = filtroBaka(tipos, cfg.modo === 'todos' ? cfg.quer : cfg.quer.length ? [sorteia(cfg.quer)] : []); for (const i of nome.keys()) p.append('series', i); p.set('limit', 50); p.set('strict', String(!!cfg.quer.length)); p.set('popularity_influence', { certo: 'balanced', ousado: 'off' }[cfg.ousadia] || 'light');
  const l = await pegaBaka('series/mix?' + p); return Array.isArray(l) && l.length ? trazDoBaka(l, x => ({ mist: (x.matched_seed_ids || []).map(i => nome.get(i)).filter(Boolean) })) : false }
/* tamanho de obra em andamento: o AniList não informa, o MangaBaka sim */
async function porTamanho(k, temas) {
  const p = filtroBaka([k], temas); p.set('limit', 45); p.set('sort_by', cfg.fama === 'escondidas' ? 'random' : 'popularity_asc'); const ch = 'bk' + p + JSON.stringify(cfg.evita), pg = (folhas.get(ch) ?? 0) + 1; if (pg > 90) return false;
  p.set('page', pg); const l = await pegaBaka('series/search?' + p); if (!Array.isArray(l)) return false; folhas.set(ch, l.length < 45 ? 99 : pg); return trazDoBaka(l) }

/* ---------- sortear da própria lista ---------- */
const S1 = { de: 'Q', tipo: '', cat: '', vez: null, virada: false, passou: new Set() };
const planejadas = () => le('mal', []).filter(e => e[3] === 'P');
function monte() {
  if (S1.de === 'M') return planejadas().filter(e => !S1.tipo || (S1.tipo === 'ver') === (e[0] === 'A')).map(e => ({ chave: e[0] + e[1], mal: e }));
  return Object.entries(marcas).filter(([, a]) => a.f === 'Q' && (!S1.cat || naEstante(a, S1.cat)) && (!S1.tipo || (S1.tipo === 'ver') === ['anime', 'filme'].includes(a.k))).map(([id, a]) => ({ chave: id, id: +id, a })) }
function abreSorte(cat = '') { S1.cat = cat && cat !== 'sem' ? cat : ''; S1.vez = null; S1.virada = false; if (!Object.values(marcas).some(a => a.f === 'Q')) S1.de = 'M'; else if (!planejadas().length) S1.de = 'Q'; pintaSorte(); $('dlgSorte').showModal(); novaCarta() }
function novaCarta() {
  const l = monte(), livres = l.filter(x => !S1.passou.has(x.chave)), de = livres.length ? livres : l; if (!livres.length) S1.passou.clear(); S1.virada = false; const vez = de.length ? sorteia(de) : null, troca = () => { S1.vez = vez; pintaSorte() };
  if (S1.vez && !quieto()) { pintaSorte(); setTimeout(troca, 420 * ritmo()) } else troca() }
async function viraSorte() {
  const x = S1.vez; if (!x || S1.virada) { if (x && S1.virada && x.id) fichaSorte(); return } S1.passou.add(x.chave);
  if (x.mal && !x.id) { $('sorteTxt').textContent = 'Buscando a obra.'; try { const m = (await api(`query($i:Int,$t:MediaType){Media(idMal:$i,type:$t){${CAMPOS}}}`, { i: x.mal[1], t: x.mal[0] === 'A' ? 'ANIME' : 'MANGA' })).Media; m.aberta = m.pronta = true; midias.set(m.id, m); x.id = m.id; x.a = { t: titulo(m), k: tipoDe(m), c: m.coverImage.extraLarge, x: temasDe(m) } } catch (e) { $('sorteTxt').textContent = e.status === 404 ? 'Essa obra não está no AniList. Sorteie outra.' : e.message; return } if (S1.vez !== x) return }
  S1.virada = true; if (toque && cfg.vibra) navigator.vibrate?.(9); pintaSorte() }
function fichaSorte() { const x = S1.vez; $('dlgSorte').close(); abreObra(x.id, true) }
function pintaSorte() {
  const l = monte(), x = S1.vez, v = S1.virada, foco = document.activeElement?.dataset?.f, muda = (k, val) => { S1[k] = val; S1.vez = null; novaCarta() }, est = estantes().filter(e => Object.values(marcas).some(a => a.f === 'Q' && naEstante(a, e.i)));
  const cat = est.length && S1.de === 'Q' ? el('select', { 'aria-label': 'Categoria', 'data-f': 'sorteCat', onchange: e => muda('cat', e.target.value) }, el('option', { value: '' }, 'Todas as categorias'), ...est.map(e => el('option', { value: e.i }, e.n))) : null; if (cat) cat.value = S1.cat;
  $('sorteOps').replaceChildren(...[planejadas().length && Object.values(marcas).some(a => a.f === 'Q') ? segmento([['Q', 'Meu Quero'], ['M', 'Planejadas no MyAnimeList']], S1.de, k => muda('de', k), 'De onde') : null, segmento([['', 'Tudo'], ['ver', 'Assistir'], ['ler', 'Ler']], S1.tipo, k => muda('tipo', k), 'Tipo'), cat].filter(Boolean));
  $('sorteLugar').className = 'lugar ' + (!x ? 'vazia' : v ? 'virada' : 'pronta'); const b = $('sorteCarta'); b.disabled = !x; b.setAttribute('aria-label', !x ? 'Nenhuma carta' : v ? 'Ver a ficha de ' + nomeDe(x.id, x.a.t) : 'Virar a carta'); b.onclick = viraSorte;
  if (v && x.a) b.querySelector('.capa').replaceChildren(el('img', { src: x.a.c, alt: '' }), el('span', { class: 'tipo ' + x.a.k }, TIPOS[x.a.k]));
  const dias = x?.a?.d ? DIA() - Math.floor(x.a.d / 864e5) : 0; $('sorteNome').textContent = v ? nomeDe(x.id, x.a.t) : '';
  $('sorteTxt').textContent = !x ? l.length ? 'Embaralhando.' : 'Nenhuma obra com essa escolha.' : v ? [(x.a.x || []).slice(0, 4).map(k => nomeTema(k).toLowerCase()).join(', '), dias > 1 ? `na sua lista há ${dias} dias` : ''].filter(Boolean).join('. ').replace(/^./, c => c.toUpperCase()) + '.' : `${l.length === 1 ? '1 obra' : l.length + ' obras'} no monte. ${toque ? 'Toque' : 'Clique'} na carta.`;
  $('sorteOutra').hidden = !v || l.length < 2; $('sorteFicha').hidden = !v; if (foco) [...$('dlgSorte').querySelectorAll('[data-f]')].find(e => e.dataset.f === foco)?.focus({ preventScroll: true }) }
function ligaSorte() { $('sorteOutra').onclick = novaCarta; $('sorteFicha').onclick = fichaSorte; $('sorteFecha').onclick = () => $('dlgSorte').close() }
