import sys,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
from sc1 import abre,foto
BOT="""()=>{const T={h:.142,b:.185,w:.2,g:.05,m:.075};window.__p=0;let ult=null,feito=false;
 window.__passo=()=>{const g=rab.game,p=g.p,o=p.nextObs();if(o!==ult){ult=o;feito=false}
  if(!g.over&&o){const t=p.timeTo(o);
   if(p.naPista){window.__p-=1/60;if(t<.05&&!feito){feito=true;g.swipe('up')}else if(p.imp.t>.5&&window.__p<=0&&t>.16){g.swipe('right');window.__p=1/6.5}}
   else if(p.st==='wall'){if(p.t>.25)g.swipe('up')}
   else if(o.kind==='d'){if(!feito&&p.st==='air'&&p.x>o.x0){const h=p.y-(o.y-o.h),v=p.vy,q=(v+Math.sqrt(Math.max(0,v*v+3400*h)))/1700;if(q<.09){feito=true;g.swipe('down')}}}
   else if(!o.pista&&!feito&&p.st!=='slam'&&t<(o.tipo==='lapis-rolante'?.145:T[o.kind])){feito=true;g.swipe(o.kind==='b'?'down':'up')}}
  if(p.st==='air'&&p.move==='longleap'&&!p.voo&&p.vy<-450&&g.level.floors[p.fi+1]&&g.level.floors[p.fi+1].y<p.floor.y-100)g.swipe('down');
  if(p.st==='hang'&&p.t>.3)g.swipe('up');rab.tick(1/60)}}"""
def fase(p,id,niv=0):
    p.evaluate("([id,n])=>{rab.view.setNivel(n);return rab.escolheFase(id)}",[id,niv]); p.wait_for_timeout(700)
    p.evaluate("()=>{for(let i=0;i<30;i++)rab.tick(1/60)}"); p.wait_for_timeout(300)
    p.evaluate("()=>{rab.start(new rab.game.constructor(false,false,rab.pista));rab.begin('play');rab.game.hints=false}"); p.evaluate(BOT)
def folha(I,cols,nome,k=3):
    w,h=I[0].size; S=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols))); [S.paste(m,((i%cols)*w,(i//cols)*h)) for i,m in enumerate(I)]; S.resize((S.width//k,S.height//k)).save(nome)
def corre(p,metros):
    I=[]
    for m in metros:
        p.evaluate("(m)=>{const d=rab.view.draw;let n=0;while(!rab.game.over&&rab.game.p.x<(m-6)*60&&n++<20000){if(rab.game.p.x<(m-12)*60)rab.view.draw=()=>{};else rab.view.draw=d;__passo()}rab.view.draw=d;for(let i=0;i<4;i++)__passo()}",m)
        for _ in range(3): p.evaluate("()=>{for(let i=0;i<12&&!rab.game.over;i++)__passo()}")
        I.append(foto(p)); print(m,p.evaluate("[rab.game.over,Math.round(rab.game.p.x/60),rab.game.errors,rab.game.p.st]"),flush=True)
    return I
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); p=abre(b,q='?test=1',d=1.5); I=[]
    for a in sys.argv[2:]:
        id,ms=a.split(':'); fase(p,id); I+=corre(p,[int(x) for x in ms.split(',')])
    folha(I,2,sys.argv[1],2); print(p.errs); b.close()
