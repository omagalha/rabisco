import type { Api } from '../main';
import { CATALOGO } from './catalogo';
import { EXPANSAO } from './expansao';
import { FAIXAS } from './faixas';
import type { Gerador } from './gerador';
// Bancada do modo sem fim: ?dev=infinito. O jogador nunca baixa este arquivo, e nada do que se corre aqui é guardado.
export function abre(api: Api) {
  const el = document.createElement('div'); el.style.cssText = 'position:absolute;right:6px;top:56px;z-index:9;width:250px;font:12px/1.35 ui-monospace,monospace;background:rgba(255,253,246,.94);border:2px solid #1c1c22;border-radius:8px;padding:6px;display:grid;gap:4px;color:#1c1c22';
  el.innerHTML = `<label>Semente <input id="f-s" value="teste" style="width:120px;font:inherit"></label><label>Faixa <select id="f-f" style="font:inherit"><option value="">pela distância</option>${FAIXAS.map((f, i) => `<option value="${i}">${f.nome}</option>`).join('')}</select></label>
    <label>Começar em <input id="f-m" value="0" style="width:60px;font:inherit"> m</label><label>Só estes trechos<select id="f-t" multiple size="4" style="font:inherit;width:100%">${[...CATALOGO, ...EXPANSAO].map(t => `<option value="${t.id}">${t.dif} ${t.id}</option>`).join('')}</select></label><label><input id="f-v" type="checkbox"> Cadernos 4 e 5 e Supercorrida (experimental)</label>
    <div><button id="f-c" style="font:inherit;padding:2px 8px;border-width:2px;min-height:0">Correr</button> <button id="f-n" style="font:inherit;padding:2px 8px;border-width:2px;min-height:0">Outra semente</button></div><pre id="f-o" style="margin:0;white-space:pre-wrap"></pre>`;
  document.getElementById('stage')!.append(el); for (const e of ['pointerdown', 'click', 'touchmove']) el.addEventListener(e, x => x.stopPropagation()); const $ = <T extends HTMLElement>(q: string) => el.querySelector<T>('#f-' + q)!;
  const corre = () => { const so = [...$<HTMLSelectElement>('t').selectedOptions].map(o => o.value), f = $<HTMLSelectElement>('f').value, m = +$<HTMLInputElement>('m').value || 0; api.ensaio($<HTMLInputElement>('s').value, { ...($<HTMLInputElement>('v').checked ? { novos: true } : {}), ...(f ? { faixa: +f } : {}), ...(so.length ? { so } : {}), ...(m ? { inicio: m } : {}) }); };
  $('c').onclick = corre; $('n').onclick = () => { $<HTMLInputElement>('s').value = Math.random().toString(36).slice(2, 8); corre(); };
  setInterval(() => {
    const g = api.game, r = api.fonte as Gerador | null; if (!r || !g.infinito) return; const m = Math.floor(g.percorrido / 60), i = r.feitos.filter(q => q.metro <= m).length - 1, mem = (performance as { memory?: { usedJSHeapSize: number } }).memory;
    $('o').textContent = `${m} m  base ${g.base / 60} m  x ${g.p.x.toFixed(0)}\n${FAIXAS[r.agora].nome}  folga ${g.era.gap.toFixed(0)}\nna memória: ${g.level.obs.length} obst., ${g.level.floors.length} pisos, ${g.level.pages.length} pág.\ngerados ${r.trechos}${mem ? `  heap ${(mem.usedJSHeapSize / 1048576).toFixed(1)} MB` : ''}\n\n${r.feitos.slice(Math.max(0, i - 1), i + 5).map((q, k) => `${k === Math.min(1, i) ? '>' : ' '}${q.metro} ${q.momento} ${q.id} (${q.dif}/${q.alvo.toFixed(1)})`).join('\n')}\n\nrecusas:\n${Object.entries(r.recusas).map(([k, v]) => ` ${v} ${k}`).join('\n')}`;
    if (r.feitos.length > 400) r.feitos.splice(0, 200);
  }, 250);
}
