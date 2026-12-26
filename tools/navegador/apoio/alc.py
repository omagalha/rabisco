from alb import *
from inf import CORRE
JOGA="""(modo)=>{const g=rab.game,q=g.p,T={h:.142,b:.185,w:.2,g:.05,m:.075};g.hints=false;let n=0;while(rab.mode==='play'&&!g.over&&n++<200000){const o=q.nextObs();if(modo==='robo'){if(q.st==='hang'||(q.st==='fall'&&q.chance&&q.t>.05))g.swipe('up');else if(q.st==='wall'&&q.t>.3)g.swipe('up');else if(o&&!o._f){if(q.st==='air'){if(o.kind==='d'&&q.x>o.x0){const h=q.y-(o.y-o.h),v=q.vy;if((v+Math.sqrt(Math.max(0,v*v+3400*h)))/1700<.085){o._f=1;g.swipe('down')}}}else if(q.st==='run'&&o.kind!=='d'&&q.timeTo(o)<(o.tipo==='lapis-rolante'?.145:T[o.kind])){o._f=1;g.swipe(o.kind==='b'?'down':'up')}}}g.update(1/120)}return [g.over,g.errors,g.notas]}"""
FIM="()=>{for(let i=0;i<400&&rab.mode==='play';i++)rab.tick(1/60)}"
def pag(b,sv,w=844,h=390,ofi=True):
    p=abre2(b,sv,w,h); 
    if ofi: p.evaluate("rab.oficial=true")
    return p
def abre2(b,sv,w,h):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,device_scale_factor=2)
    if sv: c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(sv))+";localStorage['rabisco.visto']='1'")
    p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto('http://localhost:4199/?test=1'); p.wait_for_timeout(900); p.evaluate("()=>{for(let i=0;i<260;i++)rab.tick(1/60)}"); p.wait_for_timeout(200); return p
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); p=pag(b,None)
    p.click('[data-a=comecar]'); p.wait_for_timeout(100); print(p.evaluate(JOGA,'robo')); p.evaluate(FIM); 
    for i in range(5): p.wait_for_timeout([600,900,2600,2600,2600][i]); p.screenshot(path=f'av{i}.png'); print(p.evaluate("document.getElementById('aviso').innerText"))
    s=ls(p)['slots'][0]['conquistas']; print(len(s['desbloqueadas']),s['desbloqueadas'].keys()); print(p.errs)
    b.close()
