from ec3 import *
from n1 import folha,foto
import copy
def sv(n,est=3):
    d=dados(velho(min(n,15))); s=d['slots'][0]; f=s['fases']; m=copy.deepcopy(f['caderno-1-fase-01'])
    for k in range(15,n): f['caderno-%d-fase-0%d'%(k//5+1,k%5+1)]={**copy.deepcopy(m),'rev':1,'vitorias':1,'estrelas':est,'desafios':[]}
    return d
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); 
    for w,h in ((568,320),(667,375),(844,390),(1180,820)):
        p=ctx(b,sv(21),w=w,h=h); fecha(p); p.wait_for_timeout(300); p.evaluate("rab.ui.show('mundos')"); p.wait_for_timeout(600); p.screenshot(path=f'es{w}.png'); print(w,p.evaluate("[...document.querySelectorAll('.caderno')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom)]})"),p.errs); p.context.close()
    p=ctx(b,sv(25)); fecha(p); p.wait_for_timeout(300); p.evaluate("rab.ui.show('mundos')"); p.wait_for_timeout(500); I=[foto(p)]
    for c in (4,5): p.evaluate("rab.ui.show('mundos')"); p.wait_for_timeout(200); p.click(f'[data-a="mundo:caderno-{c}"]'); p.wait_for_selector(f'.m{c}'); p.wait_for_timeout(700); I.append(foto(p))
    p.context.close(); p=ctx(b,sv(17)); fecha(p); p.wait_for_timeout(300); p.evaluate("rab.ui.show('mundos')"); p.wait_for_timeout(400); p.click('[data-a="mundo:caderno-4"]'); p.wait_for_selector('.m4'); p.wait_for_timeout(600); I.append(foto(p)); folha(I,2,'mp.png',1); print(p.errs); b.close()
