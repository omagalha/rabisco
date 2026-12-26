from viag import *
import sys
LOOP="""()=>{const R=window.__R={q:[],js:[],pior:[],err:0,vir:0,over:0,m:0};let a=performance.now(),tm=null;window.__para=false;const f=t=>{if(__para)return;const dt=Math.min(.1,(t-a)/1000);R.q.push(t-a);a=t;const s=performance.now();if(rab.mode==='play'){__d();rab.tick(dt);const g=rab.game,T=g.level.temas[g.folhaAt?g.folhaAt(g.p.x):0]??0;if(tm!==null&&T!==tm)R.vir++;tm=T;R.m=g.percorrido/60;R.err=g.errors;R.over=g.over;}const c=performance.now()-s;R.js.push(c);requestAnimationFrame(f)};requestAnimationFrame(f)}"""
def q(L,p): L=sorted(L); return L[min(len(L)-1,int(len(L)*p))]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-precise-memory-info','--js-flags=--expose-gc'])
    for graf,seg in ((2,70),(0,30),(1,30),(3,30)):
        for nome,porta in (('0.26.1',4300),('0.27.0',4199)):
            p=ctx(b,sv(15),porta=porta,q='?test=1'); p.wait_for_timeout(300)
            if p.query_selector('.acerto'): p.click('[data-a=acerto-ok]'); p.wait_for_timeout(300)
            ev(p,"g=>{const c=JSON.parse(localStorage['rabisco.cfg']||'{}');c.graficos=g;localStorage['rabisco.cfg']=JSON.stringify(c)}",graf); p.reload(); p.wait_for_function('window.rab'); p.wait_for_timeout(500); ev(p,"()=>{for(let i=0;i<30;i++)rab.tick(.05);document.querySelector('#abertura')?.click()}"); p.wait_for_timeout(700); ev(p,"()=>{for(let i=0;i<40;i++)rab.tick(.05)}"); p.wait_for_timeout(500); ev(p,"document.querySelector('#abertura')?.remove()")
            ev(p,DEC); ev(p,"rab.semente('rt27')"); ev(p,"rab.ui.act('semfim')"); p.wait_for_timeout(1000)
            p.click('[data-a=correr]'); p.wait_for_function("rab.mode==='play'"); h0=ev(p,"()=>{gc&&gc();return performance.memory.usedJSHeapSize/1e6}")
            s=p.context.new_cdp_session(p); s.send('Emulation.setCPUThrottlingRate',dict(rate=4)); ev(p,LOOP); p.wait_for_timeout(seg*1000); R=ev(p,"()=>{__para=true;return __R}"); s.send('Emulation.setCPUThrottlingRate',dict(rate=1)); h1=ev(p,"()=>{gc&&gc();return performance.memory.usedJSHeapSize/1e6}")
            j=R['js'][30:]; i=R['q'][30:]; print(f"graf {graf} v{nome}: js mediana {q(j,.5):.1f} p95 {q(j,.95):.1f} p99 {q(j,.99):.1f} pior {max(j):.0f} ms | intervalo p50 {q(i,.5):.1f} p95 {q(i,.95):.1f} | >16,7ms de js {100*sum(x>16.7 for x in j)/len(j):.1f}% >33 {sum(x>33 for x in j)} | {R['m']:.0f} m, viradas {R['vir']}, erros {R['err']} {R['over'] or ''} | heap {h0:.1f}→{h1:.1f} MB | {p.errs[:1]}",flush=True); p.context.close()
    b.close()
