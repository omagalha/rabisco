from c1 import *
from PIL import Image
DEC=BOT3.replace('window.__p2=','window.__d=').replace(';rab.tick(1/120)}}','}}')
def abre(b,q='?test=1',s=None,w=844,h=390):
    p=ctx(b,s or sv(15),q=q,w=w,h=h); p.wait_for_timeout(300); 
    if p.query_selector('.acerto'): p.click('[data-a=acerto-ok]'); p.wait_for_timeout(300)
    ev(p,DEC); return p
def corre(p,semente=None):
    if semente: ev(p,"(s)=>rab.semente(s)",semente); 
    for _ in range(40):
        if ev(p,"(()=>{const t=rab.ui;return true})()"): pass
        ev(p,"()=>{for(let i=0;i<12;i++)rab.tick(1/60)}"); p.wait_for_timeout(15)
    ev(p,"()=>{rab.ui.garanteLivre();rab.ui.que='semfim';rab.ui.hk.semFim()}"); p.wait_for_timeout(200)
# avanca ate x metros; os cenarios sao desenhados com o tempo do proprio jogo
ATE="""(m)=>{const d=rab.view.draw;let n=0;rab.view.draw=()=>{};while(rab.mode==='play'&&!rab.game.over&&rab.game.percorrido<m*60&&n++<200000){__d();rab.tick(1/120)}rab.view.draw=d;rab.view.snap(rab.game.p.x,rab.game.p.y);return [rab.game.percorrido/60,rab.game.over,rab.game.errors]}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(); p=abre(b); ev(p,"rab.ui.act('semfim')"); p.wait_for_timeout(500); foto(p).save('i_menu.png'); ev(p,"rab.ui.act('semfim-classico')"); p.wait_for_timeout(300); foto(p).save('i_cl.png')
        corre(p,'viagem1'); I=[]; print(ev(p,"[rab.mode,rab.game.level.temas,rab.game.proximoPapel]"))
        for m in (60,240,420,520,760,900,1100,1300,1500,1700,1900,2100):
            r=ev(p,ATE,m); ev(p,"()=>{for(let i=0;i<50;i++){__d();rab.tick(1/120)}}"); p.wait_for_timeout(60); I.append(foto(p)); print(m,r,ev(p,"[rab.game.level.temas,rab.game.estilo,rab.game.p.st]"))
        folha_(I,3,'i1.png',2); print(p.errs); b.close()
