# Quanto a sincronização pesa. Processador 6 vezes mais lento, para imitar um celular fraco; jogo salvo grande. Mede, e só reprova se passar do combinado
from conta_apoio import *
def q(l,p): l=sorted(l); return l[min(len(l)-1,int(len(l)*p))]
QUADROS="""()=>{const R=window.__R={js:[],q:[]};let a=performance.now();window.__para=false;const f=t=>{if(__para)return;const dt=Math.min(.1,(t-a)/1000);R.q.push(t-a);a=t;const s=performance.now();if(rab.mode==='play'){__d();rab.tick(dt)}R.js.push(performance.now()-s);requestAnimationFrame(f)};requestAnimationFrame(f)}"""
LONGAS="()=>{window.__L=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__L.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']})}"
def grande():
    s=velho(45); s['desafios']=None; s.pop('desafios'); return s
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-precise-memory-info','--js-flags=--expose-gc','--autoplay-policy=no-user-gesture-required'])
    p=nova(b,dados(grande(),velho(30),velho(20))); 
    ev(p,"()=>{const d=JSON.parse(localStorage['rabisco.saves']);for(const s of d.slots){if(!s)continue;s.desafios??={versao:1,livro:{}};const L=s.desafios.livro??={};for(let i=0;i<1500;i++)L['diario/2025-'+String(1+i%12).padStart(2,'0')+'-'+String(1+i%28).padStart(2,'0')+'/'+(1+i%3)+'/d-exemplo-'+i]=1}localStorage['rabisco.saves']=JSON.stringify(d)}"); p.reload(); sobe(p); fecha(p)
    entrar(p,ANA,'Ana_'+S); toca(p,'guarda'); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; casa(p); espia(p,13); t=ev(p,"localStorage['rabisco.saves'].length"); um=len(json.dumps(la(j),separators=(',',':'),ensure_ascii=False)); print(f'jogo salvo grande: {um/1000:.0f} mil letras cada um, {t/1000:.0f} mil os três')
    c=p.context.new_cdp_session(p); c.send('Emulation.setCPUThrottlingRate',dict(rate=6)); ev(p,LONGAS); m0=ev(p,"()=>{gc();return performance.memory.usedJSHeapSize/1e6}")
    r=rev(j); ev(p,"window.__t0=performance.now()"); corrida(p,1500); n0=ev(p,"performance.now()"); ok('subiu',ate_p(p,lambda:rev(j)==r+1)); espia(p,1.5); L=[d for t0,d in ev(p,"__L") if t0>n0+300]; print('travadas do processador depois de parar, com 6x mais lento (ms):',L); ok('nenhuma travada acima de 200 ms na hora de sincronizar',not L or max(L)<200,L)
    M={}
    for nome in ('ligado','desligado'):
        ev(p,"v=>{const c=JSON.parse(localStorage['rabisco.cfg']||'{}');c.sozinho=v;localStorage['rabisco.cfg']=JSON.stringify(c)}",nome=='ligado'); c.send('Emulation.setCPUThrottlingRate',dict(rate=1)); p.reload(); sobe(p); fecha(p); espia(p,4); ev(p,DEC); p.pedidos.clear(); ev(p,"rab.semente('rt27')"); ev(p,"rab.ui.act('semfim')"); espia(p,1); p.click('[data-a=correr]'); p.wait_for_function("rab.mode==='play'"); h0=ev(p,"()=>{gc();return performance.memory.usedJSHeapSize/1e6}"); c.send('Emulation.setCPUThrottlingRate',dict(rate=4)); ev(p,QUADROS); espia(p,15); x=ev(p,"()=>{__para=true;return __R}"); c.send('Emulation.setCPUThrottlingRate',dict(rate=1)); h1=ev(p,"()=>{gc();return performance.memory.usedJSHeapSize/1e6}"); J=x['js'][20:]; I=x['q'][20:]; M[nome]=(q(J,.5),q(J,.95),h1); print(f'correndo, automático {nome}: conta do quadro mediana {q(J,.5):.1f} ms, p95 {q(J,.95):.1f}; intervalo mediano {q(I,.5):.1f}; memória {h0:.1f} para {h1:.1f} MB; pedidos {len(p.pedidos)}'); ok(f'correndo, {nome}: nenhum pedido',not p.pedidos,p.pedidos); ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('sair')"); espia(p,.6)
    ok('o automático não muda o custo do quadro',M['ligado'][0]<M['desligado'][0]*1.25+.5,M); u=ev(p,"()=>Object.keys(localStorage).map(k=>[k,localStorage[k].length])"); print('no aparelho:',{k:n for k,n in u if n>500}); ok('nenhum erro na página',not erros(p),erros(p)); b.close()
raise SystemExit(0 if all(R) else 1)
