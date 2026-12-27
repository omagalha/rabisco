import { conquista } from '../conquistas';
import { gravura } from '../cartaz';
import { figurinha } from '../figurinhas';
import { titulo } from '../economia/niveis';
import { pontos } from '../medidas';
// O cartão de jogador: uma folha de caderno com a foto do personagem, os carimbos e o código. É o mesmo desenho na tela e na imagem que se compartilha.
export interface Perfil { apelido: string; codigo: string; aparencia: Record<string, string>; publico: boolean; mostra?: string[]; nivel?: number; estrelas?: number; cadernos?: number; figurinhas?: string[]; escolhidas?: string[]; entrada?: string; recordes?: { tabela: string; criterio: string; valor: number }[]; fases?: number }
export const L = 1080, A = 1350; const INK = '#1c1c22', VERM = '#d6322c', CINZA = '#6b665b', PAPEL = '#f7f3e6';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const desde = (e: string | undefined) => { const q = /^(\d{4})-(\d\d)$/.exec(e ?? ''); return q ? `${MESES[+q[2] - 1]} de ${q[1]}` : ''; };
export const longe = (p: Perfil) => Math.max(0, ...(p.recordes ?? []).filter(r => r.criterio === 'distancia').map(r => r.valor));
// Só figurinhas que existem no álbum: o servidor guarda o nome, não confere se foi conquistada
export const favoritas = (p: Perfil) => (p.figurinhas ?? []).flatMap(id => { const c = conquista(id); return c ? [c] : []; }).slice(0, 3);
export async function cartao(p: Perfil, foto: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const cv = document.createElement('canvas'); cv.width = L; cv.height = A; const g = cv.getContext('2d')!; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = PAPEL; g.fillRect(0, 0, L, A); g.lineWidth = 3; g.strokeStyle = '#d5dfe2'; for (let y = 78; y < A; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); } g.strokeStyle = '#eba49e'; g.beginPath(); g.moveTo(84, 0); g.lineTo(84, A); g.stroke();
  g.fillStyle = '#e6dcc3'; g.strokeStyle = '#c9bd9c'; for (const y of [150, 675, 1200]) { g.beginPath(); g.arc(40, y, 17, 0, 7); g.fill(); g.stroke(); } // furos do fichário
  const T = (s: string, x: number, y: number, tam: number, cor: string, fam = 'Caveat Brush', max = 900, al: CanvasTextAlign = 'left') => { let k = tam; do { g.font = `${k}px '${fam}'`; k -= 2; } while (g.measureText(s).width > max && k > 18); g.textAlign = al; g.fillStyle = cor; g.fillText(s, x, y); return g.measureText(s).width; };
  T('Cartão de jogador', 128, 112, 58, CINZA, 'Patrick Hand'); T('RABISCO', 1016, 116, 84, VERM, 'Caveat Brush', 400, 'right');
  // Foto colada com fita, um pouco torta
  g.save(); g.translate(396, 478); g.rotate(-.03); g.fillStyle = 'rgba(28,28,34,.16)'; g.fillRect(-248, -288, 516, 606); g.fillStyle = '#fffdf6'; g.fillRect(-260, -300, 516, 606); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-260, -300, 516, 606); g.fillStyle = '#eef1ea'; g.fillRect(-230, -270, 456, 486);
  g.save(); g.beginPath(); g.rect(-230, -270, 456, 486); g.clip(); g.strokeStyle = '#c4cbc3'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-250 + i * 62, 216); g.quadraticCurveTo(-215 + i * 62, 60 + (i * 53) % 70, -190 + i * 62, -290); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-230, 176); g.quadraticCurveTo(0, 168, 226, 178); g.stroke();
  const e = Math.min(456 / foto.width, 486 / foto.height) * .98; g.drawImage(foto, -foto.width * e / 2 - 2, 186 - foto.height * e * .94, foto.width * e, foto.height * e); g.restore(); T(desde(p.entrada) ? `desde ${desde(p.entrada)}` : 'foto do caderno', -2, 274, 40, CINZA, 'Patrick Hand', 440, 'center'); g.restore();
  for (const [x, y, r] of [[250, 196, -.5], [560, 170, .42]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = 'rgba(243,226,160,.92)'; g.fillRect(-70, -21, 140, 42); g.restore(); }
  // Nível num carimbo
  if (p.nivel) { g.save(); g.translate(850, 306); g.rotate(.08); g.strokeStyle = VERM; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 0, 122, 116, 0, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 102, 97, 0, 0, 7); g.stroke(); T('nível', 0, -40, 40, VERM, 'Patrick Hand', 150, 'center'); T(String(p.nivel), 0, 52, 112, VERM, 'Caveat Brush', 170, 'center'); g.restore(); T(titulo(p.nivel), 850, 478, 46, INK, 'Caveat Brush', 340, 'center'); }
  // Números à direita da foto
  const n: [string, string][] = []; if (p.estrelas !== undefined) n.push([String(p.estrelas), 'estrelas']); if (p.cadernos !== undefined) n.push([String(p.cadernos), p.cadernos === 1 ? 'caderno' : 'cadernos']); const m = longe(p); if (m) n.push([`${pontos(m)} m`, 'de recorde']);
  n.forEach(([v, q], i) => { const y = (p.nivel ? 556 : 330) + i * 86, w = T(v, 712, y, 66, INK, 'Caveat Brush', 200); T(q, 724 + w, y, 36, CINZA, 'Patrick Hand', 316 - w); });
  T(p.apelido, 128, 890, 118, INK, 'Caveat Brush', 880); g.strokeStyle = VERM; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 918); g.quadraticCurveTo(360, 904, 640, 916); g.stroke();
  const F = favoritas(p); for (const [i, c] of F.entries()) { try { const im = await gravura(figurinha(c.id, c.raridade), 236); g.save(); g.translate(256 + i * 282, 1062); g.rotate([-.06, .04, -.03][i]); g.fillStyle = 'rgba(28,28,34,.14)'; g.fillRect(-110, -108, 232, 232); g.drawImage(im, -118, -118); g.restore(); } catch { /* sem o desenho, o carimbo fica de fora */ } }
  if (!F.length) T('Corre. A borracha vem atrás.', 128, 1060, 56, CINZA, 'Patrick Hand');
  g.setLineDash([14, 12]); g.strokeStyle = '#a29c8c'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 1222); g.lineTo(1030, 1222); g.stroke(); g.setLineDash([]); const w = T('código', 128, 1296, 40, CINZA, 'Patrick Hand'); T(p.codigo, 142 + w, 1298, 64, INK); T(location.host, 1016, 1296, 34, CINZA, 'Patrick Hand', 460, 'right');
  return cv;
}
