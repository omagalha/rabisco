from lib24 import *
from g1b import espera
I=[]
P2="""()=>{const g=rab.game,p=g.p,o=p.nextObs();if(!o)return;}"""
BOT2="""()=>{let q=null,f=0,s=0;window.__p2=()=>{const g=rab.game,p=g.p,o=p.nextObs();if(o!==q){q=o;f=0;s=0}if(o){const t=p.timeTo(o);if(o.tipo==='grampo'){if(!f&&p.st==='run'&&t<.2){f=1;g.swipe('up')}if(p.st==='balanco'&&!p.bal.volta&&p.bal.a>.52&&!s){s=1;g.swipe('up')}}else if(o.tipo==='ladeira'){const S=g.level.floors.find(k=>k.desce&&k.x1===o.x0);if(!s&&p.x>S.x0-60){s=1;g.swipe('down')}if(!f&&p.st==='descida'&&t<.05){f=1;g.swipe('up')}}else if(!f&&(p.st==='run'||p.st==='roll')){const T={h:.142,b:.185,w:.2,g:.05,m:.075,d:0};if(o.kind!=='d'&&t<T[o.kind]){f=1;g.swipe(o.kind==='b'?'down':'up')}}}rab.tick(1/120)}}"""
if __name__=='__main__':
  import sys
  with sync_playwright() as pw:
    b=pw.chromium.launch(); p=ctx(b,sv(15),q='?test=1&lab2'); p.wait_for_timeout(300); print(ev(p,"rab.ui.screen")); I.append(foto(p)); ev(p,BOT2)
    for f,ks in (('grampo',(1.05,1.25,1.35,1.42,1.5,1.58,1.66,1.74,1.85,2.0,2.15)),('descida',(1.0,1.6,1.9,2.2,2.6,2.75,2.9,3.1,3.4))):
        ev(p,"rab.ui.show('lab')"); p.wait_for_timeout(300); p.click(f'[data-a="jogar:laboratorio-{f}"]'); p.wait_for_timeout(500); k0=0
        # começa perto do obstáculo
        t=0; base=ev(p,"rab.game.tempo")
        for k in ks:
            ev(p,"(k)=>{while(rab.game.tempo<k+1.1&&rab.mode==='play')__p2()}",k); p.wait_for_timeout(60); I.append(foto(p)); 
        print(f,ev(p,"[rab.game.errors,rab.game.notas,rab.game.p.st]"),p.errs)
    folha(I,3,'l1.png',2); b.close()
