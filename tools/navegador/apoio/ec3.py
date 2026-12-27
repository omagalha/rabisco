from ec1 import *
import os,sys,re
R=[]
def ok(n,v,x=''): R.append(v); print('OK   ' if v else 'FALHA',n,x if not v else '',flush=True)
RAPIDO="""(m)=>{const g=rab.game,q=g.p,T={h:.142,b:.185,w:.2,g:.05,m:.075};g.hints=false;let n=0;const d=rab.view.draw;rab.view.draw=()=>{};while(rab.mode==='play'&&!g.over&&n++<200000&&g.percorrido<m*60){const o=q.nextObs();if(q.st==='wall'&&q.t>.3)g.swipe('up');else if(o&&!o._f&&(q.st==='run'||q.st==='roll')&&o.kind!=='d'&&q.timeTo(o)<T[o.kind]){o._f=1;g.swipe(o.kind==='b'?'down':'up')}else if(o&&!o._f&&o.kind==='d'&&q.st==='air'&&q.vy<-420){o._f=1;g.swipe('down')}rab.tick(1/60)}rab.view.draw=d}"""
FIMR="()=>{const d=rab.view.draw;rab.view.draw=()=>{};for(let i=0;i<3000&&rab.mode==='play';i++)rab.tick(1/60);rab.view.draw=d}"
def eco(p,i=0): s=ls(p)['slots'][i]; return (s or {}).get('economia')
def fecha(p):
    if p.query_selector('.acerto'): p.click('[data-a=acerto-ok]'); p.wait_for_timeout(400)
def ctx(b,sv=None,porta=4199,q='?test=1',w=844,h=390):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True); 
    c.add_init_script(("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(sv))+";" if sv else '')+"localStorage['rabisco.visto']='1'")
    p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto(f'http://{os.environ.get("CASA_IP","localhost")}:{porta}/{q}'); sobe(p); return p
def sobe(p,of=True):
    p.wait_for_function("window.rab"); p.wait_for_timeout(500)
    if of: p.evaluate("rab.oficial=true")
    liso(p,200); p.wait_for_timeout(300)
def abertura(b,sv,porta=4199): # sem ?test: a abertura de verdade
    c=b.new_context(viewport=dict(width=844,height=390),has_touch=True); c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(sv))+";localStorage['rabisco.visto']='1'"); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.goto(f'http://localhost:{porta}/'); p.wait_for_selector('.menu,.acerto',timeout=40000); p.wait_for_timeout(500); return p
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    p=ctx(b); ok('jogador novo: menu sem crachá',not p.query_selector('.etiqueta')); p.click('[data-a=comecar]'); p.wait_for_timeout(300); p.evaluate(RAPIDO,220); p.evaluate(FIMR); p.wait_for_timeout(900); e=eco(p); t=p.inner_text('.ganhos'); print('    ',t.replace('\n',' ')); ok('primeira corrida, perdida, rende',e and e['saldo']>0 and e['xp']>0 and 'acerto' not in e,e); g=e['ganho']
    p.screenshot(path='h0.png'); p.reload(); sobe(p,False); ok('recarregar logo depois: mesmo saldo',eco(p)['ganho']==g); ok('crachá aparece no menu',str(e['saldo']) in p.inner_text('.etiqueta')); ok('sem recado de acerto para quem começou agora',not p.query_selector('.acerto'))
    p.evaluate("rab.oficial=true"); p.click('[data-a=continuar]'); p.wait_for_timeout(200)
    for i in range(15): p.evaluate("()=>{for(let i=0;i<240;i++)rab.tick(1/60)}"); p.keyboard.press('Escape'); p.wait_for_selector('.pausa'); p.click('.pausa [data-a=jogar]'); p.wait_for_timeout(60)
    e=eco(p); corr=[t for t in e['historico'] if t['origem']=='corrida']; ok('15 recomeços seguidos: nenhuma corrida paga',len(corr)==1,len(corr)); base=e['ganho']
    # gravação interrompida no exato momento da recompensa
    antes=p.evaluate("localStorage['rabisco.saves']"); p.evaluate("()=>{window._s=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('cheio')}}"); p.evaluate(RAPIDO,9999); p.evaluate(FIMR); p.wait_for_timeout(700); ok('fase vencida com gravação falhando: o jogo segue',p.query_selector('.fim.venceu') is not None); ok('nada ficou pela metade',p.evaluate("localStorage['rabisco.saves']")==antes)
    p.evaluate("()=>{Storage.prototype.setItem=window._s}"); p.click('footer [data-a=mapa]'); p.wait_for_timeout(200); p.reload(); sobe(p); s=ls(p)['slots'][0]; ok('ao reabrir: nem fase nem prêmio da corrida perdida',s['economia']['ganho']==base and s['fases']['caderno-1-fase-01']['vitorias']==0); p.click('[data-a=continuar]'); p.wait_for_timeout(200); p.evaluate(RAPIDO,9999); p.evaluate(FIMR); p.wait_for_timeout(700); e=eco(p); ok('jogando de novo: paga uma vez',sum(t['origem']=='fase' for t in e['historico'])==1 and e['pagos'].get('fase/caderno-1-fase-01')==1)
    ok('sem erros na página',not p.errs,p.errs)
    # registro principal ilegível
    p.reload(); sobe(p); g=eco(p)['ganho']; p.evaluate("()=>{localStorage['rabisco.saves']=localStorage['rabisco.saves'].slice(0,900)}"); p.reload(); sobe(p); s=json.loads(p.evaluate("localStorage['rabisco.saves.copia']"))['slots'][0]; ok('registro cortado no meio: a cópia devolve o jogo',s['economia']['ganho']==g and bool(p.query_selector('.etiqueta'))); p.context.close()
    # três jogos salvos, com migração de verdade
    A=dados(velho(7),velho(15),None); p=abertura(b,A); ok('jogo da v0.18 abre com o acerto de contas',p.query_selector('.acerto') is not None); e=eco(p); ok('acerto gravado com o que está no resumo',sum(l['grafite'] for l in e['acerto']['linhas'])==e['saldo']); p.reload(); p.wait_for_selector('.acerto'); ok('recarregar antes de guardar: mostra de novo, sem pagar de novo',eco(p)['saldo']==e['saldo']); p.click('[data-a=acerto-ok]'); p.wait_for_selector('.menu'); p.reload(); p.wait_for_selector('.menu'); p.wait_for_timeout(300); ok('depois de guardar não volta',not p.query_selector('.acerto') and eco(p)['saldo']==e['saldo'])
    p.click('[data-a=carregar]'); p.click('[data-a="slot:1"]'); p.wait_for_selector('.mapa'); e1=eco(p,1); ok('segundo jogo salvo: carteira própria',e1 and e1['saldo']!=e['saldo'] and eco(p,0)['saldo']==e['saldo']); p.click('[data-a=mundos]'); p.wait_for_timeout(300); p.click('header [data-a=home]'); p.wait_for_selector('.acerto'); ok('e o recado dele aparece no menu',True); p.click('[data-a=acerto-ok]'); p.wait_for_selector('.menu'); ok('sem erros na página',not p.errs,p.errs)
    novo=ls(p); p.context.close()
    # a versão anterior abre um jogo salvo pela nova, joga, e a nova volta
    q=ctx(b,novo,4198); q.click('[data-a=continuar]'); q.wait_for_timeout(300); q.evaluate(RAPIDO,300); q.evaluate(FIMR); q.wait_for_timeout(500); d=ls(q); ok('v0.19.0 abre o jogo novo e guarda a carteira intacta',d['slots'][1]['economia']['saldo']==novo['slots'][1]['economia']['saldo'] and not q.errs,q.errs); q.context.close()
    p=abertura(b,d); e2=eco(p,1); ok('de volta à nova: nada em dobro',e2['saldo']>=e1['saldo'] and sum(1 for k in e2['pagos'] if k.startswith('acerto/'))==1); p.context.close()
    # sem internet depois de aberto
    p=ctx(b,dados(velho(7))); fecha(p); p.click('[data-a=desafios]'); p.wait_for_selector('.tarefa'); p.click('[data-a=home]'); p.wait_for_timeout(300); 
    fecha(p)
    p.context.set_offline(True); p.wait_for_timeout(200); p.click('.etiqueta'); p.wait_for_timeout(500); ok('Meu Caderno sem rede avisa e não trava','sem conexão' in p.inner_text('.etiqueta')); p.click('[data-a=semfim]'); p.wait_for_timeout(500); p.click('[data-a=correr]'); p.wait_for_timeout(200); x0=eco(p)['xp']; p.evaluate(RAPIDO,400); p.evaluate(FIMR); p.wait_for_timeout(500); ok('correr sem rede rende igual',eco(p)['xp']>x0); p.context.set_offline(False); p.click('footer [data-a=sair]'); p.wait_for_timeout(500); 
    p.click('.etiqueta'); p.wait_for_selector('.campos'); ok('com rede de novo, abre',True); ok('sem erros além da falta de rede',all('ERR_INTERNET' in x or 'dynamically' in x for x in p.errs),p.errs); p.context.close()
    # evento em bancada
    p=ctx(b,dados(velho(7)),q='?test=1&evento=ano-novo&data=2026-12-31'); fecha(p); ok('bancada de eventos não toca no jogo de verdade','economia' not in ls(p)['slots'][0]); p.click('[data-a=desafios]'); p.wait_for_selector('.tarefa,.faixa-e'); p.click('[data-a="agenda-aba:evento"]'); p.wait_for_timeout(200); ok('evento mostra quanto vale','120' in p.inner_text('.tarefas')); p.context.close()
    print('\n',sum(R),'de',len(R)); b.close()
