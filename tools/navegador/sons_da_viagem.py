from som import *
from viag import DEC, ATE, foto, folha_
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:600],flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); p=abre(b); p.wait_for_timeout(500)
    ev(p,"()=>{for(let i=0;i<40;i++)rab.tick(.05)}"); p.wait_for_timeout(400); ev(p,"document.querySelector('#abertura')?.remove()"); ev(p,DEC); ev(p,"window.__E=[]")
    if p.query_selector('.acerto'): p.click('[data-a=acerto-ok]'); p.wait_for_timeout(300)
    ev(p,"rab.semente('viagem1')"); ev(p,"rab.ui.act('semfim')"); p.wait_for_timeout(800); p.mouse.click(700,20); p.click('[data-a=correr]'); p.wait_for_timeout(1500)
    vistos={}; last=None; I=[]
    for k in range(1,60):
        # anda sem desenhar ate faltar pouco para a proxima virada, e toca a virada em tempo real
        r=ev(p,"""()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;const f=()=>rab.game.level.temas.slice(-1)[0];while(rab.mode==='play'&&!rab.game.over&&n++<60000){const g=rab.game,P=g.level.pages.find(x=>x>g.p.x&&x-g.p.x<260);if(P!==undefined)break;__d();rab.tick(1/120)}rab.view.draw=d;return [rab.game.percorrido/60,rab.game.over,rab.game.errors]}""")
        zera(p)
        if k%3==0: ev(p,"n=>rab.view.setNivel(n)",(k//3)%3)
        ev(p,"""()=>new Promise(r=>{let a=performance.now(),t0=a;const f=t=>{const dt=Math.min(.05,(t-a)/1000);a=t;const n=Math.round(dt*120);for(let i=0;i<n;i++){__d();rab.tick(1/120)}if(t-t0>1800)r();else requestAnimationFrame(f)};requestAnimationFrame(f)})""")
        e=ev(p,"rab.game.estilo"); L=log(p,('virada','impacto','kit_','vira','pagina')); vistos.setdefault(e,[]).append([(x['n'],round(x['vol'] or 0,2)) for x in L][:4])
        if e in(5,6) and e not in [i[0] for i in I]: I.append((e,foto(p)))
        if len(vistos)==7 and k>9: break
    for e in sorted(vistos): print(e,vistos[e][:2])
    ok('sete cadernos',len(vistos)==7,vistos.keys()); ok('Caderno 6 vira com o som dele',any('virada_impossivel' in str(v) for v in vistos[5]),vistos[5]); ok('Caderno 7 vira com o som dele',any('virada_margens' in str(v) for v in vistos[6]),vistos[6]); ok('os outros não usam',not any('impossivel' in str(vistos[e]) or 'margens' in str(vistos[e]) for e in range(5)),vistos)
    P=ev(p,"__pedidos"); ok('cada som é pedido uma vez',len(P)==len(set(P))); ok('troca de gráficos no meio da corrida sem erro',not p.errs and not ev(p,"rab.game.over"),p.errs)
    folha_([i[1] for i in I],2,'s27.png',1); print(sum(R),'de',len(R)); b.close()
