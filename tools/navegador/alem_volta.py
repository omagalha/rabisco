# O jogo salvo de quem jogou Além do Caminho abre na v0.30.0, continua inteiro lá, e volta para a versão atual sem perder nada
from c1 import *
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else x,flush=True)
SV="JSON.parse(localStorage['rabisco.saves']).slots[JSON.parse(localStorage['rabisco.saves']).active]"
ALEM="({versao:1,percursos:{'alem-a-escolha':{partidas:3,vitorias:2,estrelas:3,pontos:1775,precisao:100,tempo:27,rotas:{cima:{vezes:2,pontos:1775,tempo:27,precisao:100}}}},fragmentos:{'escolha-margem':1,'escolha-bilhete':2,'margens-canto':3}})"
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=ctx(b,sv(15)); p.set_default_timeout(8000)
    ev(p,"()=>{const v=JSON.parse(localStorage['rabisco.saves']),s=v.slots[v.active];s.alem="+ALEM+";localStorage['rabisco.saves']=JSON.stringify(v)}"); p.reload(); p.wait_for_function('window.rab'); p.wait_for_timeout(800)
    p.evaluate("rab.oficial=true"); p.evaluate("rab.ui.show('alem')"); p.wait_for_timeout(300); ok('a versão atual lê o progresso','3' in p.inner_text('.alem .total'),p.inner_text('.alem .total'))
    velho=ev(p,"localStorage['rabisco.saves']"); s=json.loads(velho); vestido=copy.deepcopy(s); i=vestido['active']; vestido['slots'][i]['skin']={**vestido['slots'][i]['skin'],'acc':'cachecol'}; p.context.close()
    p=ctx(b,vestido,porta=4302); p.set_default_timeout(8000); fecha(p); ok('v0.30.0 abre sem erro',not p.errs and ev(p,"rab.ui.screen")=='home',(p.errs,ev(p,"rab.ui.screen")))
    ev(p,BOT3); fase(p,1,1); ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.game.over?rab.tick(1/60):__p2();rab.view.draw=d}"); p.wait_for_timeout(400); n=ev(p,"localStorage['rabisco.saves']"); t=json.loads(n)['slots'][i]
    ok('v0.30.0 jogou, gravou e não apagou o campo novo',t.get('alem')==s['slots'][i]['alem'] and t['runs']>s['slots'][i]['runs'],(t.get('alem'),t['runs'],s['slots'][i]['runs'])); ok('sem erros na v0.30.0',not p.errs,p.errs); p.context.close()
    p=ctx(b,json.loads(n)); ev(p,"rab.ui.show('alem')"); p.wait_for_timeout(300); ok('de volta à atual: tudo lá','3' in p.inner_text('.alem .total') and ev(p,SV)['alem']['percursos']['alem-a-escolha']['vitorias']==2 and not p.errs,p.errs); b.close()
print(f'{sum(R)}/{len(R)}')
