from c1 import *
from ec3 import fecha
import copy
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:300],flush=True)
def slot(p,k='rabisco.saves'): return ev(p,f"JSON.parse(localStorage['{k}']).slots.find(Boolean)")
RAP="()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.game.over?rab.tick(1/60):__p2();rab.view.draw=d}"
def save(n):
    d=sv(min(n,25)); s=d['slots'][0]; m=copy.deepcopy(s['fases']['caderno-1-fase-01'])
    for k in range(25,n): s['fases']['caderno-%d-fase-%02d'%((k-25)//10+6,(k-25)%10+1)]={**copy.deepcopy(m),'rev':1,'vitorias':1,'estrelas':3,'desafios':[]}
    return d
def termina(p): # vence e deixa a tela de fim aparecer
    ev(p,RAP); 
    for _ in range(40):
        if ev(p,"rab.mode")=='cena': ev(p,"document.querySelector('#cena .pula')?.click()")
        if ev(p,"rab.mode")=='end' and ev(p,"rab.ui.screen") in ('end','caderno'): break
        ev(p,"()=>{for(let i=0;i<6;i++)rab.tick(1/60)}"); p.wait_for_timeout(120)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # quem venceu 24 fases vence a 25ª e abre o Caderno 6
    p=ctx(b,save(24),q='?test=1'); fecha(p); ev(p,BOT3); ok('24 fases: Caderno 6 ainda fechado',ev(p,"rab.ui.act('mundos')||rab.ui.screen")=='mundos'); p.wait_for_timeout(300); ok('a estante abre na prateleira do caderno em que ele está',p.locator('[data-a="mundo:caderno-5"]').count()==1); ok('e o 6 está trancado','preso' in p.locator('[data-a="mundo:caderno-6"]').get_attribute('class'))
    fase(p,5,5); 
    if ev(p,"rab.mode")=='cena': ev(p,"document.querySelector('#cena .pula')?.click()"); p.wait_for_timeout(900)
    termina(p); ok('venceu a última do Caderno 5',ev(p,"rab.ui.screen")=='caderno',ev(p,"[rab.mode,rab.ui.screen,rab.game.over,rab.game.p.x/60]")); p.click('.fecho',position=dict(x=20,y=20)); p.wait_for_timeout(500); t=p.inner_text('.fim'); ok('oferece abrir Traços Impossíveis','Abrir Traços Impossíveis' in t,t); p.click('.fim .tinta'); p.wait_for_selector('.m6',timeout=8000); ok('e abre o mapa novo',True); ok('sem erros',not p.errs,p.errs); p.context.close()
    # primeira fase nova no jogo de verdade: paga, conta, grava, abre a próxima
    p=ctx(b,save(25),q='?test=1'); fecha(p); ev(p,BOT3); a=slot(p); fase(p,6,1); ok('fase nova grava a corrida',ev(p,"!!rab.rec")); termina(p); d=slot(p); f=d['fases'].get('caderno-6-fase-01',{}); ok('venceu, com três estrelas e os três desafios',f.get('vitorias')==1 and f.get('estrelas')==3 and len(f.get('desafios',[]))==3,f); ok('pagou Grafite e XP',d['economia']['ganho']>a['economia']['ganho'] and d['economia']['xp']>a['economia']['xp']); ok('estatísticas das manobras novas',d.get('habilidades',{}).get('feitas',{}).get('tictac')==6,d.get('habilidades')); ok('as 25 antigas não mudaram',all(d['fases'][k]==a['fases'][k] for k in a['fases'])); p.wait_for_timeout(300); ok('oferece a próxima','A Escada Que Volta' in p.inner_text('.fim') or 'Próxima fase' in p.inner_text('.fim'))
    # fantasma na fase nova
    ev(p,"rab.duela({onde:'campanha',fase:rab.fase},'tempo')"); p.wait_for_function("rab.mode==='play'&&!!rab.disputa",timeout=15000); ok('fantasma na fase nova',ev(p,"!!rab.adv")); s0=[]; 
    r=ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0,mx=0,ig=0,vao=0;while(!rab.game.over&&n++<40000){__p2();const a=rab.adv;if(a&&rab.game.p.tt)vao++;mx=Math.max(mx,Math.abs(a.x-rab.game.percorrido))}rab.view.draw=d;return [mx,vao,rab.game.over]}"); ok('mesmos gestos: o fantasma anda colado, também no vão',r[1]>100 and r[2]=='win',r); print('    maior distância do fantasma:',round(r[0],1)); termina(p); ok('sem erros',not p.errs,p.errs)
    # link de desafio de fase nova, para outra pessoa
    p.wait_for_timeout(300); ev(p,"rab.ui.show('end')"); p.wait_for_timeout(300); 
    c=ev(p,"async()=>{const id=rab.estante.fichas.at(-1).id;await rab.ui.abreEnvio(id);return rab.ui.envio?.e.codigo}"); ok('fase nova vira link',bool(c) and len(c)<600,c and len(c)); p.context.close()
    q=ctx(b,sv(15),q='?test=1'); fecha(q); ev(q,"c=>rab.ui.recebe('desafio='+c)",c); q.wait_for_selector('.confronto',timeout=20000); ok('quem recebe abre o confronto',True); ok('avisa que a fase está trancada para ele','trancada' in q.inner_text('.confronto'),q.inner_text('.confronto')); q.click('[data-a=aceita]'); q.wait_for_function("rab.mode==='play'",timeout=15000); ok('e joga contra o fantasma',ev(q,"!!rab.disputa&&rab.fase.id==='caderno-6-fase-01'"),ev(q,"rab.fase.id")); ok('sem erros',not q.errs,q.errs); q.context.close()
    # última de todas
    p=ctx(b,save(44),q='?test=1'); fecha(p); ev(p,BOT3); fase(p,7,10); ev(p,"()=>{const g=rab.game;g.level.obs.forEach(o=>{if(o.x0<g.level.end-3000)o.done=true});g.p.x=g.level.end-1500;const F=g.level.floors;g.p.fi=F.findIndex(f=>f.x0<=g.p.x&&f.x1>g.p.x);g.p.y=F[g.p.fi].y}"); termina(p); ok('fim do Caderno 7',ev(p,"rab.ui.screen")=='caderno',ev(p,"[rab.mode,rab.ui.screen,rab.game.over,rab.game.motivo]")); 
    if p.query_selector('.fecho'): p.click('.fecho',position=dict(x=20,y=20)); p.wait_for_timeout(500); ok('no fim da campanha: ver os cadernos','Ver os cadernos' in p.inner_text('.fim'),p.inner_text('.fim')); 
    p.context.close()
    # a bancada não toca no jogo de verdade
    p=ctx(b,sv(15),q='?test=1&cadernos'); fecha(p); real=ev(p,"localStorage['rabisco.saves']"); ev(p,BOT3); fase(p,7,1); termina(p); ok('?cadernos: joga, vence e o save oficial fica byte a byte igual',ev(p,"localStorage['rabisco.saves']")==real and ev(p,"rab.game.over")=='win'); ok('e os ganhos ficam na cópia',slot(p,'rabisco.teste')['fases'].get('caderno-7-fase-01') is not None); p.context.close()
    # voltar para a versão estável com um jogo já avançado no 6
    s=save(27); s['slots'][0]['habilidades']={'feitas':{'tictac':9},'perfeitas':{},'melhor':{'tictac':5},'parede':500}
    v=ctx(b,s,porta=4194,q='?test=1'); fecha(v); d=slot(v); ok('a v0.25.2 abre um jogo da v0.26 e guarda as fases e estatísticas novas','caderno-6-fase-02' in d['fases'] and d.get('habilidades',{}).get('parede')==500 and not v.errs,v.errs); v.context.close()
    b.close()
print(f'{sum(R)}/{len(R)}')
