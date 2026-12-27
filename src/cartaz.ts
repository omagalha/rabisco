import fonte from '@fontsource/caveat-brush/files/caveat-brush-latin-400-normal.woff2?url';
// Imagem para mandar aos amigos: um desenho quadrado sobre a folha pautada, com título. Usada pelo álbum e pela Corrida do Dia.
let letras: Promise<string> | null = null;
const embute = () => letras ??= fetch(fonte).then(r => r.arrayBuffer()).then(b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return `<style>@font-face{font-family:'Caveat Brush';src:url(data:font/woff2;base64,${btoa(s)})}</style>`; }).catch(() => { letras = null; return ''; });
// Um desenho em SVG virando imagem, com a letra do jogo dentro
export async function gravura(desenho: string, tam: number) { const svg = desenho.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}" `).replace(/(<svg[^>]*>)/, `$1${await embute()}`), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); await new Promise(r => setTimeout(r, 160)); return im; } // a letra embutida chega um instante depois da imagem
export async function cartaz(desenho: string, titulo: string, sub: string, cor = '#6b665b'): Promise<Blob | null> {
  const L = 1080, cv = document.createElement('canvas'); cv.width = cv.height = L; const g = cv.getContext('2d'); if (!g) return null;
  const im = await gravura(desenho, 620);
  g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, L, L); g.strokeStyle = '#d5dfe2'; g.lineWidth = 3; for (let y = 70; y < L; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); } g.strokeStyle = '#eba49e'; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, L); g.stroke();
  g.save(); g.translate(L / 2, 372); g.rotate(-.035); g.fillStyle = 'rgba(28,28,34,.18)'; g.fillRect(-292, -284, 600, 600); g.drawImage(im, -310, -310, 620, 620); g.restore();
  g.textAlign = 'center'; const T = (s: string, y: number, tam: number, c: string, fam = 'Caveat Brush', max = 900) => { let k = tam; do { g.font = `${k}px '${fam}'`; k -= 2; } while (g.measureText(s).width > max && k > 20); g.lineWidth = 18; g.lineJoin = 'round'; g.strokeStyle = '#f7f3e6'; g.strokeText(s, L / 2, y); g.fillStyle = c; g.fillText(s, L / 2, y); };
  T(titulo, 806, 92, '#1c1c22'); T(sub, 872, 50, cor, 'Patrick Hand'); T('RABISCO', 986, 92, '#d6322c'); T(location.host, 1040, 36, '#6b665b', 'Patrick Hand');
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
// Compartilha pelo sistema; sem ele, copia o texto. Devolve o recado para a tela, ou vazio se deu certo ou a pessoa desistiu
export async function manda(foto: Promise<Blob | null> | null, nome: string, texto: string): Promise<string> {
  const site = location.origin, b = await foto, arq = b ? new File([b], nome, { type: 'image/png' }) : null, nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    if (arq && nav.share && nav.canShare?.({ files: [arq] })) { await nav.share({ files: [arq], text: `${texto} ${site}` }); return ''; }
    if (nav.share) { await nav.share({ text: texto, url: site }); return ''; }
    await navigator.clipboard.writeText(`${texto} ${site}`); return 'Texto copiado. É só colar.';
  } catch (e) { return (e as Error).name === 'AbortError' ? '' : 'Não deu para compartilhar agora.'; }
}
