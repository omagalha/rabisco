import { aparenciaDe } from '../conta/regras';
import { ITENS, item } from '../cosmeticos/catalogo';
import { VAGAS } from '../cosmeticos/tipos';
import { vagaDe } from '../estojo';
import { ACESSORIOS, CORES, PADRAO, TRACOS, type Skin } from '../skins';
// A aparência de outra pessoa: só peças que este jogo conhece, cada uma no seu lugar. O resto é ignorado
export function veste(a: unknown): Skin {
  const q = aparenciaDe(a && typeof a === 'object' ? a : {}), tem = (l: readonly { id: string }[], id: string | undefined, d: string) => l.some(i => i.id === id) ? id! : d, s: Skin = { acc: tem(ACESSORIOS, q.acc, PADRAO.acc), cor: tem(CORES, q.cor, PADRAO.cor), traco: tem(TRACOS, q.traco, PADRAO.traco) };
  if (q.preset && ITENS.some(i => i.id === q.preset && i.classe === 'personagem')) s.preset = q.preset; for (const v of VAGAS) { const i = item(q[v]); if (i && vagaDe(i) === v) s[v] = i.id; } return s;
}
