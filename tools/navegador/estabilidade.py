# Uso comum e abusado: reiniciar sem parar, perder o foco, trocar de tela no meio de um som, os quatro níveis gráficos com tudo equipado, e cartões que cabem na tela
from som import *
import sys
from viag import DEC
n=[0,0]
def ok(t,v,x=''): n[not v]+=1; print(('ok   ' if v else 'FALHA')+' '+t+('' if v else f'  {x}'),flush=True)
MUDO="()=>{window.__D??=rab.view.draw;rab.view.draw=()=>{}}"; VE="()=>{rab.view.draw=window.__D}"  # sem desenhar, a parte acelerada anda bem mais depressa
LACOS="__L.filter(e=>e.loop&&!(e.fim<__ac.currentTime+.6)).map(e=>e.n)"
def sai_da_cena(p):
    for _ in range(6):
        if ev(p,"rab.mode")=='play': return
        ev(p,"()=>[...document.querySelectorAll('button')].find(e=>/pular/i.test(e.textContent)&&e.offsetWidth)?.click()"); p.wait_for_timeout(350)
def joga(p,f): ev(p,"m=>rab.ui.act('mundo',m)",f[:9] if len(f)<9 else '-'.join(f.split('-')[:2])); p.wait_for_timeout(700); ev(p,"f=>rab.ui.act('jogar',f)",f); p.wait_for_timeout(600); sai_da_cena(p)
FORA="""()=>{const S=stage.getBoundingClientRect();return [...document.querySelectorAll('#ui .tela:not(.sai) button')].filter(e=>e.offsetWidth&&!e.closest('.rola')).map(e=>[e.dataset.a,e.getBoundingClientRect()]).filter(([a,b])=>b.top<S.top-2||b.left<S.left-2||b.bottom>S.bottom+2||b.right>S.right+2).map(([a,b])=>a+' '+[b.left,b.top,b.right,b.bottom].map(Math.round))}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info','--js-flags=--expose-gc'])
    for w,h in ((568,320),(844,390)):
        p=abre(b,'?test=1&cadernos',w=w,h=h); ev(p,DEC); joga(p,'caderno-4-fase-01'); ev(p,MUDO); ev(p,"()=>{let n=0;while(rab.mode!=='end'&&n++<30000)rab.tick(1/60);rab.view.draw=__D;for(let i=0;i<60;i++)rab.tick(1/60)}"); p.wait_for_timeout(1800); foto(p).save(f'derrota_{w}.png'); f=ev(p,FORA); ok(f'{w}×{h}: derrota com todos os botões na tela',not f,f)
        joga(p,'caderno-4-fase-01'); ev(p,MUDO); ev(p,"()=>{let n=0;while(rab.mode!=='end'&&n++<90000){__d();rab.tick(1/120)}rab.view.draw=__D;for(let i=0;i<60;i++)rab.tick(1/60)}"); p.wait_for_timeout(2200); foto(p).save(f'vitoria_{w}.png'); f=ev(p,FORA); ok(f'{w}×{h}: vitória com todos os botões na tela',not f,f); ok(f'{w}×{h}: sem erros',not p.errs,p.errs[:3]); p.context.close()
    # Quarenta recomeços: nada se acumula
    p=abre(b,'?test=1&cadernos'); ev(p,DEC); joga(p,'caderno-7-fase-01'); mem="()=>{gc();gc();return [performance.memory.usedJSHeapSize/1e6,document.querySelectorAll('*').length]}"; anda="()=>{for(let i=0;i<240&&rab.mode==='play';i++){__d();rab.tick(1/120)}}"
    M=[]
    for k in range(40):
        ev(p,MUDO); ev(p,anda); ev(p,VE); ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('jogar')"); p.wait_for_timeout(40); sai_da_cena(p)
        if k in (9,39): M.append(ev(p,mem))
    ok('40 recomeços: memória e tela não crescem',M[1][0]-M[0][0]<4 and abs(M[1][1]-M[0][1])<30,M); print('      memória (MB) e elementos, no 10º e no 40º:',[[round(x,1) for x in m] for m in M])
    # Foco: pausa na hora, fica pausado, e volta pelo botão
    ev(p,"()=>rab.ui.act('sair')"); p.wait_for_timeout(500); joga(p,'caderno-7-fase-05'); ev(p,MUDO); ev(p,"()=>{let n=0;while(rab.game.p.st!=='descida'&&n++<40000&&rab.mode==='play'){__d();rab.tick(1/120)}rab.view.draw=__D;for(let i=0;i<8;i++)rab.tick(1/120)}"); ev(p,"dispatchEvent(new Event('blur'))"); a=ev(p,"[rab.mode,rab.game.passos]"); p.wait_for_timeout(700); ev(p,"()=>{dispatchEvent(new Event('focus'));for(let i=0;i<30;i++)rab.tick(1/60)}"); c=ev(p,"[rab.mode,rab.game.passos]"); ok('perdeu o foco: pausa, e a corrida não anda sozinha',a==c and a[0]=='pause',[a,c]); ok('pausado: nenhum som contínuo',not ev(p,LACOS),ev(p,LACOS))
    ev(p,"rab.ui.act('voltar-jogo')"); p.wait_for_timeout(100); ev(p,"()=>{for(let i=0;i<300&&rab.mode!=='play';i++)rab.tick(1/60)}"); ok('continuar: volta a correr',ev(p,"rab.mode")=='play',ev(p,"rab.mode"))
    ev(p,"()=>{for(let i=0;i<30;i++){__d();rab.tick(1/120)}}"); ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('sair')"); p.wait_for_timeout(700); ok('de volta às telas: nenhum som contínuo',not ev(p,LACOS),ev(p,LACOS)); ok('recomeços e foco: sem erros',not p.errs,p.errs[:3]); p.context.close()
    # Os quatro níveis, com chapéu, óculos, mochila, rastro, aura e festa ao mesmo tempo, em tempo real
    for g,nome in enumerate(('Auto','Alto','Médio','Baixo')):
        p=abre(b,'?test=1&loja=50000'); ev(p,"g=>{const c=JSON.parse(localStorage['rabisco.cfg']||'{}');c.graficos=g;localStorage['rabisco.cfg']=JSON.stringify(c)}",g); p.reload(); p.wait_for_function('window.rab'); p.wait_for_timeout(500); ev(p,"()=>{for(let i=0;i<30;i++)rab.tick(.05);document.querySelector('#abertura')?.click();for(let i=0;i<40;i++)rab.tick(.05)}"); p.wait_for_timeout(600); ev(p,"document.querySelector('#abertura')?.remove()"); ev(p,DEC); ev(p,"rab.semente('estavel')")
        ev(p,"()=>{Object.assign(rab.view.stick.skin,{cabeca:'cartola',rosto:'oculos-virada',costas:'mochila',rastro:'rastro-chamas',flow:'flow-relampago'})}"); ev(p,"rab.ui.act('semfim')"); p.wait_for_timeout(700); p.click('[data-a=correr]'); p.wait_for_function("rab.mode==='play'"); ev(p,VIVO,"if(!window.__d)return;__d()"); p.wait_for_timeout(9000); r=ev(p,"[rab.game.percorrido/60,rab.mode,rab.game.errors]"); ev(p,"window.__para=true"); ok(f'{nome}: 9 s em tempo real sem travar nem quebrar',r[0]>30 and not p.errs,[r,p.errs[:3]]); p.context.close()
    b.close()
print('TODOS PASSARAM' if not n[1] else f'{n[1]} FALHARAM'); sys.exit(bool(n[1]))
