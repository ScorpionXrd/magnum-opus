'use strict';
/* tela "Perfil e ajustes". Carrega antes do app.js e só define funções; quem liga tudo é ligaAjustes(), no fim do app.js. */
const PAINEIS = { listas: 'Suas listas', aparelhos: 'Aparelhos', gosto: 'Seu gosto', sorteio: 'Sorteio', aparencia: 'Aparência', dados: 'Dados' };
const PADRAO = { ousadia: 'meio', volta: '60', mistura: 'gosto', continua: false, anima: 'cheia', cartas: 'media', lingua: 'ingles', fundo: true, verso: '', vibra: true, ajuste: {} };
let painel = 'listas', vendo = '', ocupado = false, certeza = '', sujo = false, indicando = null, procura = '';
const infoPerfil = () => { vendo = ''; certeza = ''; recado(''); desenhaAjustes() };
const recado = t => { $('ajRecado').textContent = t };
const quando = d => { const x = new Date(d), h = new Date(), o = new Date(h - 864e5), hora = x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return x.toDateString() === h.toDateString() ? `hoje, às ${hora}` : x.toDateString() === o.toDateString() ? `ontem, às ${hora}` : `em ${x.toLocaleDateString('pt-BR')}` };
const obras = n => n === 1 ? '1 obra' : `${n} obras`;

/* ---------- peças ---------- */
const bt = (t, faz, c = 'fino', p = {}) => el('button', { type: 'button', class: c, disabled: ocupado, 'data-f': t, onclick: faz, ...p }, t);
const segmento = (ops, atual, muda, nome) => el('div', { class: 'segmento', role: 'group', 'aria-label': nome }, ...ops.map(([k, n]) => el('button', { type: 'button', 'data-f': nome + k, 'aria-pressed': String(k === atual), onclick: () => muda(k) }, n)));
const linha = (nome, dica, controle) => el('div', { class: 'ajuste' }, el('div', {}, el('strong', {}, nome), dica ? el('p', {}, dica) : null), controle);
function troca(k, v) { cfg[k] = v; salvaCfg(); if (['ousadia', 'mistura', 'continua', 'volta'].includes(k)) zeraReserva(); aplicaVisual(); if (k === 'lingua') { NM.listas = 0; recalcula(); redesenhaTitulos(); nomesDasListas() } if (k === 'qtd' || k === 'auto') desenhaFiltro(); if (k === 'auto' && v) viraProntas(); desenhaAjustes() }
const opcao = (nome, dica, k, ops) => linha(nome, dica, segmento(ops, cfg[k], v => troca(k, v), nome));
const chave = (nome, dica, k) => el('label', { class: 'ajuste' }, el('div', {}, el('strong', {}, nome), dica ? el('p', {}, dica) : null), (() => { const i = el('input', { type: 'checkbox', 'data-f': nome, onchange: e => troca(k, e.target.checked) }); i.checked = !!cfg[k]; return i })());
/* o que apaga algo pede um segundo toque */
const perigo = (t, faz) => bt(certeza === t ? 'Toque de novo para confirmar' : t, () => { if (certeza === t) { certeza = ''; faz() } else { certeza = t; desenhaAjustes() } }, certeza === t ? 'fino certeza' : 'fino', { 'data-f': 'p' + t });

function aplicaVisual() {
  const d = document.documentElement; d.dataset.anima = cfg.anima; d.dataset.cartas = cfg.cartas; d.dataset.fundo = cfg.fundo ? 'desenho' : 'liso';
  if (TEMAS[cfg.verso] && !danger) d.style.setProperty('--verso', `url(arte/${cfg.verso}.webp)`); else d.style.removeProperty('--verso') }
function redesenhaTitulos() { lugares.forEach(L => { L.chave = '' }); tiraAtual = ''; tiraDe = null; for (const m of mao) m.motivo = motivo(m); desenha() }

function desenhaAjustes() {
  if (!$('dlgPerfil').open && !ocupado) { /* será desenhado ao abrir */ }
  const foco = document.activeElement?.dataset?.f, corpo = $('ajCorpo');
  $('ajAbas').replaceChildren(...Object.entries(PAINEIS).map(([k, n]) => el('button', { type: 'button', 'data-f': 'aba' + k, 'aria-pressed': String(k === painel), onclick() { fechaVista(); painel = k; vendo = ''; certeza = ''; if (!ocupado) recado(''); desenhaAjustes(); corpo.scrollTop = 0 } }, n)));
  corpo.replaceChildren(...(vendo ? vista1() : { listas: pListas, aparelhos: pAparelhos, gosto: pGosto, sorteio: pSorteio, aparencia: pAparencia, dados: pDados }[painel]()).filter(Boolean));
  if (foco) [...$('dlgPerfil').querySelectorAll('[data-f]')].find(b => b.dataset.f === foco)?.focus({ preventScroll: true }) }

/* ---------- suas listas ---------- */
async function trabalha(texto, faz) {
  if (ocupado) return; ocupado = true; recado(texto); desenhaAjustes();
  try { const r = await faz(); recado(typeof r === 'string' ? r : '') } catch (e) { recado(e.status === 404 ? 'Não achei esse usuário no AniList. Confira o nome.' : /private/i.test(e.message) ? 'Essa lista é privada. Deixe pública no AniList e tente de novo.' : e.message) }
  ocupado = false; desenhaAjustes() }
async function refaz() {
  sujo = false; const temMal = le('mal', []).length, temMih = le('mihon', []).length, de = perfil?.de;
  if (!temMih && !['anilist', 'login', 'mao'].includes(de) && !temMal) { semListas(); return }
  aplicaPerfil(await refazBase(recado)) }
function semListas() { if (movel()) tela('mesa'); else $('dlgPerfil').close(); giro++; procurando = false; mao = []; for (const k of ['token', 'mal', 'mihon', 'envios']) poe(k, null); guardaSuwa(null); aplicaPerfil(null); desenha(); diz('') }
function fonte(nome, tem, sub, botoes) { return el('div', { class: 'fonte' + (tem ? ' tem' : '') }, el('span', { class: 'marcado', 'aria-hidden': 'true' }, tem ? ic('certo') : null), el('div', {}, el('strong', {}, nome), el('p', {}, sub)), el('div', { class: 'botoes' }, ...botoes.filter(Boolean))) }
const ehLeitura = t => t === 'H' || t === 'S', ehDe = (e, t) => t === 'S' ? e.s != null : e.h != null || e.s == null;
function pListas() {
  const mal = le('mal', []), mih = le('mihon', []), env = le('envios', {}), data = k => env[k] ? `enviada ${quando(env[k])}` : perfil ? `lida ${quando(perfil.quando)}` : '', envia = () => $('arqMal').click();
  const doMal = (t, nome) => { const l = mal.filter(e => e[0] === t), n = l.length, notas = l.filter(e => e[2]).length; return fonte(nome, n, n ? `${obras(n)}, ${notas ? `${notas} com nota, ` : ''}${data(t)}.` : 'Ainda não enviada.', n ? [bt('Ver', () => abreVista(t), 'fino', { 'data-f': 'ver' + t }), bt('Trocar arquivo', envia, 'fino', { 'data-f': 'tr' + t }), perigoTira(t, nome)] : [bt('Enviar arquivo', envia, 'fino', { 'data-f': 'en' + t })]) };
  const perigoTira = (t, nome) => certeza === 'tira' + t ? bt('Confirmar', () => { certeza = ''; trabalha('Tirando a lista.', async () => { if (ehLeitura(t)) { const c = t.toLowerCase(), o = t === 'H' ? 's' : 'h'; for (const e of mih) if (e.h == null && e.s == null) e.h = e.w; poe('mihon', mih.filter(e => e[o] != null).map(e => { delete e[c]; if (!e.fixo) e.w = e[o]; return e })); if (t === 'S') guardaSuwa(null) } else poe('mal', mal.filter(e => e[0] !== t)); const e = le('envios', {}); delete e[t]; poe('envios', e); await refaz(); return `${nome}: tirada do perfil.` }) }, 'fino certeza', { 'data-f': 'ti' + t }) : bt('Tirar', () => { certeza = 'tira' + t; desenhaAjustes() }, 'fino', { 'data-f': 'ti' + t });
  const leBib = () => trabalha('Falando com o Suwayomi. Se o navegador perguntar sobre a rede local, permita.', async () => { const p = await perfilSu(recado), m = mao; aplicaPerfil(p); mao = m; return `Pronto. O perfil agora tem ${obras(p.total)}.` });
  const naAni = ['anilist', 'login'].includes(perfil?.de), doH = mih.filter(e => ehDe(e, 'H')), doS = mih.filter(e => ehDe(e, 'S')), nRec = l => { const n = l.filter(e => e.m.id).length; return n === l.length ? 'todas reconhecidas' : `${n} reconhecidas` };
  const usa = el('form', { class: 'usa', onsubmit(e) { e.preventDefault(); const u = e.target.elements[0].value.trim().replace(/^@|^https?:\/\/anilist\.co\/user\/|\/.*$/g, ''); if (u) trabalha('Lendo a lista do AniList.', async () => { const p = await perfilAniList(u); poe('mal', null); aplicaPerfil(p); return `Pronto. ${obras(p.total)} no perfil.` }) } }, el('input', { 'aria-label': 'Usuário do AniList', placeholder: 'nome de usuário', autocapitalize: 'off', spellcheck: false, disabled: ocupado }), el('button', { class: 'fino', disabled: ocupado }, 'Usar'));
  return [
    el('p', { class: 'resumo-aj' }, perfil ? `O sorteio conhece ${obras(perfil.total)} suas e não repete nenhuma delas.` : 'Nenhuma lista ainda. Envie uma para o sorteio saber do que você gosta.'),
    doMal('A', 'MyAnimeList, animes'), doMal('M', 'MyAnimeList, mangás'),
    fonte('Mihon', doH.length, doH.length ? `${obras(doH.length)}, ${nRec(doH)}, ${env.H ? `enviado ${quando(env.H)}` : data('H')}.` : 'Backup ainda não enviado.', doH.length ? [bt('Ver', () => abreVista('H'), 'fino', { 'data-f': 'verH' }), bt('Enviar novo', envia, 'fino', { 'data-f': 'trH' }), perigoTira('H', 'Mihon')] : [bt('Enviar backup', envia, 'fino', { 'data-f': 'enH' })]),
    noCelular && !doS.length ? null : fonte('Suwayomi', doS.length, doS.length ? `${obras(doS.length)}, ${nRec(doS)}, lida ${quando(env.S)}.` : 'Lê o que você já leu na biblioteca deste computador. O Suwayomi precisa estar aberto.', doS.length ? [bt('Ver', () => abreVista('S'), 'fino', { 'data-f': 'verS' }), noCelular ? null : bt('Atualizar', leBib, 'fino', { 'data-f': 'trS' }), perigoTira('S', 'Suwayomi')] : [bt('Ler a biblioteca', leBib, 'fino', { 'data-f': 'enS' })]),
    perfil?.de === 'mao' ? fonte('Escolhas à mão', true, `${obras((perfil.escolhas || perfil.ids).length)} que você indicou.`, []) : null,
    naAni ? fonte('AniList', true, `${perfil.nome}, lida ${quando(perfil.quando)}.` + (token() ? ' O que você marcar em “Quero” vai também para lá.' : ''), [bt('Atualizar agora', () => trabalha('Lendo a lista do AniList.', async () => { aplicaPerfil(await perfilAniList(perfil.nome, !!token())); return 'Lista atualizada.' }))]) : fonte('AniList', false, mal.length ? 'Se você usar, ela entra no lugar das listas do MyAnimeList.' : 'Só o nome de usuário, com a lista pública.', [usa]),
    perfil ? el('div', { class: 'pe-aj' }, perigo('Tirar todas as listas', semListas)) : null] }

/* ---------- ver o que veio em cada lista ---------- */
const JEITO = [[1.2, 'Gostei muito'], [.7, 'Gostei'], [0, 'Tanto faz'], [-.9, 'Não gostei']], faixa = w => w >= 1 ? 1.2 : w >= .1 ? .7 : w > -.1 ? 0 : -.9;
const fechaVista = () => { indicando = null; procura = ''; if (sujo) trabalha('Refazendo o seu gosto.', async () => { await refaz(); return 'Pronto, o sorteio já usa as mudanças.' }) };
async function abreVista(t) {
  vendo = t; procura = ''; indicando = null; recado(''); desenhaAjustes(); $('ajCorpo').scrollTop = 0; $('dlgPerfil').scrollTop = 0; if (ehLeitura(t)) return;
  // listas enviadas antes da versão 8 não guardaram os nomes: busca uma vez e guarda
  const faltam = le('mal', []).filter(e => e[0] === t && e[4] == null).map(e => e[1]); if (!faltam.length || ocupado) return;
  try { for (let i = 0; i < faltam.length && vendo === t; i += 50) { recado(`Buscando os nomes: ${i} de ${faltam.length}.`); const ids = faltam.slice(i, i + 50), d = await api('query($i:[Int],$t:MediaType){Page(perPage:50){media(idMal_in:$i,type:$t){idMal synonyms title{romaji english native}}}}', { i: ids, t: t === 'A' ? 'ANIME' : 'MANGA' }), nomes = new Map(d.Page.media.map(m => [m.idMal, titulo(m)])), tudo = le('mal', []); for (const e of tudo) if (e[0] === t && ids.includes(e[1])) e[4] = nomes.get(e[1]) || ''; poe('mal', tudo); if (vendo === t) pintaVista() } if (vendo === t) recado('') } catch (e) { if (vendo === t) recado(e.message) } }
const NOMEVISTA = { A: 'MyAnimeList, animes', M: 'MyAnimeList, mangás', H: 'Mihon', S: 'Suwayomi' };
function vista1() {
  const busca = el('input', { type: 'search', placeholder: 'Procurar nesta lista', 'aria-label': 'Procurar nesta lista', 'data-f': 'busca', oninput(e) { procura = e.target.value; pintaVista() } }); busca.value = procura;
  const cx = el('div', { id: 'ajVista' }); setTimeout(pintaVista); return [
    el('div', { class: 'topo-vista' }, bt('Voltar', () => { vendo = ''; desenhaAjustes(); fechaVista() }, 'fino volta'), el('h3', {}, NOMEVISTA[vendo])),
    ehLeitura(vendo) ? el('p', { class: 'resumo-aj' }, 'O gosto foi calculado pelos capítulos lidos. Se errou em alguma, corrija ao lado.') : null, busca, cx] }
function pintaVista() {
  const cx = $('ajVista'); if (!cx) return; const q = liso(procura), casa = t => !q || liso(t).includes(q);
  if (!ehLeitura(vendo)) { const an = vendo === 'A', ST = { C: 'Completa', L: an ? 'Vendo' : 'Lendo', P: an ? 'Quero ver' : 'Quero ler', D: 'Larguei', H: 'Parada' }, l = le('mal', []).filter(e => e[0] === vendo && casa(e[4] || '')).sort((a, b) => b[2] - a[2] || (a[4] || '~').localeCompare(b[4] || '~'));
    cx.replaceChildren(...l.slice(0, 400).map(e => el('div', { class: 'obra' }, el('a', { href: `https://myanimelist.net/${an ? 'anime' : 'manga'}/${e[1]}`, target: '_blank', rel: 'noopener' }, e[4] || (e[4] == null ? 'Buscando o nome' : `Obra ${e[1]} do MyAnimeList`)), el('span', {}, ST[e[3]] + (e[2] ? `, nota ${e[2] / 10}` : '')))), ...(l.length > 400 ? [el('p', {}, `Mostrando 400 de ${l.length}. Use a busca para achar as outras.`)] : l.length ? [] : [el('p', {}, 'Nenhuma obra com esse nome.')])); return }
  const tudo = le('mihon', []), l = tudo.map((e, i) => ({ e, i, t: titulo(e.m) })).filter(x => ehDe(x.e, vendo) && casa(x.t)).sort((a, b) => !!a.e.m.id - !!b.e.m.id || b.e.w - a.e.w || a.t.localeCompare(b.t));
  cx.replaceChildren(...l.slice(0, 400).map(({ e, i, t }) => {
    const s = el('select', { 'aria-label': 'O que achei de ' + t, onchange(v) { const a = le('mihon', []); a[i].w = +v.target.value; a[i].fixo = true; poe('mihon', a); sujo = true } }, ...JEITO.map(([w, n]) => el('option', { value: w }, n))); s.value = String(faixa(e.w));
    const cel = el('div', { class: 'obra' + (e.m.id ? '' : ' sem') }, el('div', {}, e.m.id ? el('a', { href: 'https://anilist.co/manga/' + +e.m.id, target: '_blank', rel: 'noopener' }, t) : el('b', {}, t), e.m.id ? null : el('p', {}, 'Não reconhecida: conta só pelos gêneros. ', el('button', { type: 'button', class: 'lisa', onclick() { indicando = indicando === i ? null : i; pintaVista(); $('qualE')?.focus() } }, indicando === i ? 'Deixar assim' : 'Dizer qual é'))), s);
    if (indicando === i) { const c = el('input', { id: 'qualE', type: 'search', placeholder: 'nome em inglês ou original', 'aria-label': 'Nome da obra no AniList' }), a = el('ul', { class: 'achados' }); buscador(c, a, m => { if (m.type !== 'MANGA') { recado('Essa é a versão em anime. Escolha a de leitura.'); return } const v = le('mihon', []), dupla = v.findIndex((x, k) => k !== i && x.m.id === m.id); if (dupla >= 0) { v[dupla].w = Math.max(v[dupla].w, v[i].w); v.splice(i, 1) } else { v[i].nome = t; v[i].m = guardaObra(m) } poe('mihon', v); sujo = true; indicando = null; recado(`“${t}” agora é “${titulo(m)}”.`); pintaVista() }); cel.append(el('div', { class: 'indica' }, c, a)) }
    return cel }), ...(l.length ? [] : [el('p', {}, 'Nenhuma obra com esse nome.')])) }

/* ---------- seu gosto ---------- */
function pGosto() {
  const base = Object.entries(affBase).filter(([k]) => NOMES[k]), aj = Object.keys(cfg.ajuste), topo = base.filter(x => x[1] > .04).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]), fundo = base.filter(x => x[1] < -.04).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x[0]), mx = Math.max(.3, ...base.map(x => Math.abs(x[1])));
  const seus = aj.filter(k => NOMES[k] && !topo.includes(k) && !fundo.includes(k)), est = k => cfg.evita.includes(k) ? 'nunca' : cfg.ajuste[k] > 0 ? 'mais' : cfg.ajuste[k] < 0 ? 'menos' : 'normal';
  const muda = (k, v) => { cfg.evita = cfg.evita.filter(x => x !== k); delete cfg.ajuste[k]; if (v === 'nunca') { cfg.evita.push(k); cfg.quer = cfg.quer.filter(x => x !== k) } if (v === 'mais') cfg.ajuste[k] = 1; if (v === 'menos') cfg.ajuste[k] = -1; mudou(); recalcula(); zeraReserva(); desenhaAjustes() };
  const tema = k => { const v = affBase[k] || 0; return el('div', { class: 'tema-aj' }, el('strong', {}, NOMES[k]), el('span', { class: 'barra-aj' + (v < 0 ? ' menos' : ''), 'aria-hidden': 'true' }, el('i', { style: `width:${Math.round(Math.min(1, Math.abs(v) / mx) * 100)}%` })), segmento([['nunca', 'Nunca'], ['menos', 'Menos'], ['normal', 'Normal'], ['mais', 'Mais']], est(k), x => muda(k, x), NOMES[k])) };
  const ja = new Set([...topo, ...fundo, ...seus]), outros = Object.entries(NOMES).filter(([k]) => !ja.has(k)).sort((a, b) => a[1].localeCompare(b[1])), s = el('select', { 'aria-label': 'Ajustar outro tema', 'data-f': 'outro', onchange: e => { if (e.target.value) muda(e.target.value, 'mais') } }, el('option', { value: '' }, 'Escolher um tema'), ...outros.map(([k, n]) => el('option', { value: k }, n)));
  const conta = {}; for (const a of amadas) if (!a.q) conta[a.k] = (conta[a.k] || 0) + 1; const tipos = Object.entries(conta).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${TIPOS[k].toLowerCase()} (${n})`);
  return [el('p', { class: 'resumo-aj' }, perfil ? 'O tamanho da barra é o quanto cada tema pesa, pelas suas listas e marcações.' + (tipos.length ? ` Do que você mais gostou, o que mais aparece é ${juntaE(tipos)}.` : '') : 'Sem lista, o sorteio aprende só com o que você marcar. Ajuste os temas que quiser.'),
    topo.length ? el('h3', {}, 'O que pesa a favor') : null, ...topo.map(tema), fundo.length ? el('h3', {}, 'O que pesa contra') : null, ...fundo.map(tema), seus.length ? el('h3', {}, 'Ajustados por você') : null, ...seus.map(tema),
    linha('Puxar outro tema', 'Ele entra como “Mais”, e depois você pode mudar.', s), aj.length ? el('div', { class: 'pe-aj' }, bt('Voltar todos ao normal', () => { cfg.ajuste = {}; salvaCfg(); recalcula(); zeraReserva(); desenhaAjustes() })) : null] }

/* ---------- sorteio, aparência ---------- */
const pSorteio = () => [
  opcao('Ousadia', { certo: 'Fica bem perto do que você já gosta.', meio: 'Quase tudo no seu gosto, com alguma surpresa.', ousado: 'Mistura bastante coisa fora do seu costume.' }[cfg.ousadia], 'ousadia', [['certo', 'Certeiro'], ['meio', 'Equilibrado'], ['ousado', 'Ousado']]),
  opcao('Mistura', 'Vale quando nenhum tipo está escolhido no topo da mesa.', 'mistura', [['gosto', 'Pelo meu gosto'], ['anime', 'Mais anime'], ['leitura', 'Mais leitura']]),
  opcao('Cartas por giro', '', 'qtd', [['6', '6'], ['12', '12'], ['18', '18'], ['24', '24']]),
  opcao('Carta virada volta depois de', 'O que você marcou nunca volta.', 'volta', [['30', '30 dias'], ['60', '60 dias'], ['180', '6 meses'], ['nunca', 'Nunca']]),
  chave('Mostrar continuações', 'Inclui segundas temporadas de obras que você não viu.', 'continua'),
  noCelular || !cfgLeva().ligado ? null : chave('Ver se tem nas minhas fontes', 'Ao virar uma carta de leitura, procura nas fontes que você mais usa no Suwayomi.', 'fontes'),
  chave('Virar as cartas sozinhas', 'Elas viram assim que ficam prontas.', 'auto')];
function pAparencia() {
  const gal = (nome, itens, atual, muda, cls) => el('div', { class: 'mini ' + cls, role: 'group', 'aria-label': nome }, ...itens.map(([k, n, cor]) => el('button', { type: 'button', 'data-f': nome + k, 'aria-pressed': String(k === atual), onclick: () => muda(k) }, el('i', { 'data-tema': cor }, cls === 'cores' ? 'Aa' : null), el('span', {}, n)))), t = Object.entries(TEMAS).map(([k, [n]]) => [k, n, k]);
  return [el('h3', {}, 'Cores, letras e molduras'), gal('Cores', t, cfg.tema, k => { cfg.tema = k; salvaCfg(); desenhaTemas(); aplicaVisual(); desenhaAjustes() }, 'cores'),
    el('h3', {}, 'Verso das cartas'), gal('Verso', [['', 'Igual às cores', cfg.tema], ...t], cfg.verso, k => troca('verso', k), 'versos'),
    opcao('Tamanho das cartas', '', 'cartas', [['pequena', 'Pequenas'], ['media', 'Médias'], ['grande', 'Grandes']]),
    opcao('Nome das obras', 'Sem o nome escolhido, usa inglês; sem inglês, o original.', 'lingua', [['ingles', 'Inglês'], ['portugues', 'Português'], ['romaji', 'Romanizado'], ['nativo', 'Original']]),
    opcao('Animações', semMov.matches ? 'Seu aparelho pede menos movimento, então elas já estão desligadas.' : '', 'anima', [['cheia', 'Completas'], ['rapida', 'Rápidas'], ['sem', 'Sem']]),
    chave('Desenho no fundo', '', 'fundo'), toque ? chave('Vibrar ao virar', '', 'vibra') : null] }

/* ---------- dados ---------- */
const CHAVES = ['perfil', 'marcas', 'vistos', 'cfg', 'mal', 'mihon', 'envios', 'estantes', 'leva'];
function salvaCopia() { const d = {}; for (const k of CHAVES) { const v = le(k, null); if (v != null) d[k] = v } const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'magnum-opus', versao: 1, quando: Date.now(), dados: d })], { type: 'application/json' })), a = el('a', { href: u, download: 'magnum-opus-copia.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); recado('Cópia salva. Leve o arquivo “magnum-opus-copia.json” para o outro aparelho e use “Restaurar cópia” lá.') }
async function restauraCopia(f) {
  let j; try { j = JSON.parse(await f.text()) } catch { } const d = j?.dados, obj = x => x && typeof x === 'object' && !Array.isArray(x); if (j?.app !== 'magnum-opus' || !obj(d)) throw new ErroApi(`“${f.name}” não é uma cópia do Magnum Opus.`, 1);
  for (const k of ['perfil', 'cfg', 'envios', 'leva']) if (obj(d[k])) poe(k, d[k]); for (const k of ['mal', 'mihon']) poe(k, Array.isArray(d[k]) ? d[k] : null);
  if (Array.isArray(d.estantes)) { const l = estantes(); poe('estantes', [...l, ...d.estantes.filter(e => e?.i && e.n && !l.some(y => y.i === e.i))]) } if (obj(d.marcas)) poe('marcas', { ...marcas, ...d.marcas }); if (obj(d.vistos)) poe('vistos', { ...vistos, ...d.vistos }); location.reload(); return 'Restaurando.' }
function pDados() {
  const nm = Object.keys(marcas).length, nv = Object.keys(vistos).filter(k => DIA() - vistos[k] < prazo()).length;
  return [linha('Cópia em arquivo', 'A cópia junta listas, marcações, categorias e ajustes em um arquivo. Ao restaurar, as marcações e categorias se somam e o resto é trocado.', el('div', { class: 'botoes' }, bt('Salvar cópia', salvaCopia), bt('Restaurar cópia', () => $('arqCopia').click()))),
    linha('Celular e computador juntos', 'Para os dois ficarem sempre iguais, use a ligação em vez da cópia.', bt('Ligar aparelhos', () => { painel = 'aparelhos'; recado(''); desenhaAjustes() })),
    linha('Cartas já mostradas', nv ? `${nv} descansando até poder voltar.` : 'Nenhuma descansando.', nv ? perigo('Deixar voltar', () => { vistos = {}; poe('vistos', vistos); zeraReserva(); recado('Pronto. As que você marcou continuam de fora.'); desenhaAjustes() }) : null),
    linha('Marcações', nm ? `${obras(nm)} em Quero, Já vi e Não gostei.` : 'Nenhuma ainda.', nm ? perigo('Apagar marcações', () => { marcas = {}; poe('marcas', marcas); mao.forEach(m => { m.fim = null }); recalcula(); zeraReserva(); desenha(); recado('Marcações apagadas.'); desenhaAjustes() }) : null),
    linha('Ajustes', 'Volta sorteio, gosto e aparência ao começo. As listas ficam.', perigo('Voltar ao padrão', () => { Object.assign(cfg, structuredClone(PADRAO), { tema: 'opus', auto: false, qtd: '12' }); salvaCfg(); desenhaTemas(); aplicaVisual(); recalcula(); zeraReserva(); desenhaFiltro(); redesenhaTitulos(); recado('Ajustes no padrão.'); desenhaAjustes() })),
    linha('Começar do zero', 'Apaga tudo o que o Magnum Opus guardou neste aparelho.', perigo('Apagar tudo', () => { paraElo(); EL.quieto = true; for (const k of [...CHAVES, 'token', 'suwa', 'fontes', 'nomes', 'elo', 'elosom']) poe(k, null); location.reload() })),
    instalado ? null : linha('Aplicativo', 'Abre em janela própria, com ícone.', bt('Instalar app', () => botoes[0].click()))] }

function ligaAjustes() {
  aplicaVisual(); $('pFechar').onclick = () => $('dlgPerfil').close(); $('dlgPerfil').addEventListener('close', () => { if (vendo) { vendo = ''; fechaVista() } });
  $('arqCopia').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) trabalha('Lendo a cópia.', () => restauraCopia(f)) } }
