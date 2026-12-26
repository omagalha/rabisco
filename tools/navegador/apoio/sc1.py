import sys,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
# uma corrida com gestos no compasso, quadro a quadro
SET="""([per,cor,niv,taxa,up])=>{const V=rab.view;V.setNivel(niv||0);rab.start(new rab.game.constructor(false,false,{percurso:per,temas:[cor||0]}));rab.begin('play');rab.game.hints=false;window.__u=up??.05;window.__q=1/(taxa||6);window.__p=0;
 window.__passo=()=>{const g=rab.game,p=g.p,o=p.nextObs();if(p.naPista&&o){window.__p-=1/60;const t=p.timeTo(o);if(t<window.__u&&!window.__f){window.__f=1;g.swipe('up')}else if(p.imp.t>.7&&window.__p<=0&&t>window.__u+.1){g.swipe('right');window.__p=window.__q}}else window.__f=0; if(p.st==='air'&&p.move==='longleap'&&p.vy<-600&&g.level.floors[p.fi+1].y<p.floor.y)g.swipe('down');rab.tick(1/60)}}"""
def abre(b,w=844,h=390,d=1.5,q='?test=1&lab',porta=4199):
    c=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=d); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto(f'http://localhost:{porta}/{q}'); p.wait_for_function('window.rab'); p.wait_for_timeout(1300); p.evaluate("()=>{for(let i=0;i<260;i++)rab.tick(1/60)}"); return p
def foto(p): return Image.open(io.BytesIO(p.screenshot()))
EST="()=>{const g=rab.game,p=g.p;return [p.st,+p.imp.v.toFixed(2),p.imp.toques,Math.round(g.level.obs[0].x0-p.x),Math.round(g.era.gap),g.over,+g.scale.toFixed(2)]}"
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); p=abre(b); p.screenshot(path='sl.png'); p.evaluate(SET,['520 s620 1500',int(sys.argv[1]) if len(sys.argv)>1 else 0,0,6]); I=[]
    for k in range(400):
        p.evaluate("__passo()"); 
        if k in (70,100,125,150,180,210,240,262,276,290,300,310,320,330,345,360) : I.append(foto(p)); print(k,p.evaluate(EST))
    w,h=I[0].size; S=Image.new('RGB',(w*4,h*4)); [S.paste(m,((i%4)*w,(i//4)*h)) for i,m in enumerate(I)]; S.resize((w*4//3,h*4//3)).save('sc1.png'); print(p.errs); b.close()
