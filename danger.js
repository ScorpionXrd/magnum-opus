'use strict';
/* modo Danger: cinco toques na marca. Mostra só obras pesadas (terror, violência, crime, sobrevivência) para maiores de idade. Não inclui pornografia: o catálogo não informa com segurança a idade dos personagens. */
let danger = false; const toques = [];
/* cada modo tem os seus filtros: ao entrar, os do modo normal ficam guardados e voltam na saída */
const SEM_FILTRO = () => ({ tipos: [], quer: [], evita: [], modo: 'qualquer', clima: '', epocas: [], temporadas: [], anoTemp: '', publico: [], tamanho: '', fama: '', nota: '0', completas: false });
let filtrosNormais = null, refsNormais = [], filtrosDanger = SEM_FILTRO(), refsDanger = [];
const pegaFiltros = () => Object.fromEntries(Object.keys(SEM_FILTRO()).map(k => [k, structuredClone(cfg[k])]));
function trocaFiltros(entra) { if (entra) { filtrosNormais = pegaFiltros(); refsNormais = refs; Object.assign(cfg, filtrosDanger); refs = refsDanger } else { filtrosDanger = pegaFiltros(); refsDanger = refs; Object.assign(cfg, filtrosNormais); filtrosNormais = null; refs = refsNormais } }
const PESADO = ['Gore', 'Body Horror', 'Cosmic Horror', 'Torture', 'Cannibalism', 'Human Experimentation', 'Death Game', 'Brainwashing', 'Cult', 'Assassins', 'Criminal Organization', 'Mafia', 'Yakuza', 'Noir', 'Crime', 'Revenge', 'Terrorism', 'Drugs', 'Survival', 'Battle Royale'];
const LEVE_DEMAIS = ['Kids', 'Iyashikei', 'Loli', 'Shota', 'Cute Girls Doing Cute Things', 'Cute Boys Doing Cute Things', 'Parody', 'Slapstick', 'Primarily Child Cast'];
const CHOCANTE = ['Gore', 'Body Horror', 'Torture', 'Cannibalism', 'Human Experimentation', 'Death Game', 'Cosmic Horror', 'Drugs'];
/* pesada de verdade: terror com tema pesado, tema chocante com outro ao lado, ou crime para público adulto; comédia e aventura juvenil comum ficam de fora */
function pesada(m) {
  if (m.genres.includes('Ecchi') || m.tags.some(t => LEVE_DEMAIS.includes(t.name) && t.rank >= (/Loli|Shota/.test(t.name) ? 1 : 45))) return false;
  const r = k => m.tags.find(t => t.name === k)?.rank || 0, f = PESADO.filter(k => r(k) >= 55), c = CHOCANTE.filter(k => r(k) >= 60), terror = m.genres.includes('Horror') || m.genres.includes('Psychological') && c.length > 0;
  if (m.genres.includes('Comedy') && !terror) return false; if (terror && f.length) return r('Shounen') < 60 || c.some(k => r(k) >= 75);
  return r('Shounen') < 60 && r('Shoujo') < 60 && (c.length > 0 && f.length > 1 || r('Seinen') >= 60 && f.length > 1) }
function sorteiaPesado(a) { const l = PESADO.map(k => [k, .35 + Math.max(0, a[k] || 0)]); let z = Math.random() * l.reduce((s, x) => s + x[1], 0); for (const [k, w] of l) if ((z -= w) <= 0) return k; return 'Gore' }
function tocaMarca() { const h = Date.now(); toques.push(h); while (toques[0] < h - 2600) toques.shift(); if (toques.length < 5) return false; toques.length = 0; if (danger) mudaDanger(false); else if (le('danger18', false)) mudaDanger(true); else $('dlgDanger').showModal(); return true }
async function mudaDanger(v) {
  const f = $('fitas'), troca = () => { if (v !== danger) trocaFiltros(v); danger = v; document.body.classList.toggle('modo-danger', v); $('saiDanger').hidden = !v; document.querySelector('.marca h1').textContent = v ? 'Modo Danger' : 'Magnum Opus'; soltaAvulsa(); giro++; procurando = false; cena = 0; soVerso = false; mao = []; zeraReserva(); desenhaTemas(); aplicaVisual(); desenhaFiltro(); if (v || perfil) vista('mesa'); else vista('inicio'); desenha(); diz('') };
  if (movel()) tela('mesa'); if (quieto() || !v) troca(); else { f.hidden = false; f.classList.add('lacra'); await espera(620); troca(); if (toque && cfg.vibra) navigator.vibrate?.([40, 60, 90]); await espera(380); f.classList.add('rasga'); setTimeout(() => { f.hidden = true; f.className = '' }, 650) }
  if (v) girar(); else if (perfil) diz('De volta ao Magnum Opus. Clique em Girar.') }
function ligaDanger() {
  $('saiDanger').onclick = () => mudaDanger(false); $('dangerNao').onclick = () => $('dlgDanger').close(); $('dangerSim').onclick = () => { poe('danger18', true); $('dlgDanger').close(); mudaDanger(true) } }
