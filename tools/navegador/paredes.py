from c1 import *
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else x,flush=True)
S="JSON.stringify(JSON.parse(localStorage['rabisco.teste']??'{}').slots?.[0]??null)"
RAP="()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(%s&&n++<30000)__p2();rab.view.draw=d}"
with sync_playwright() as pw:
    b=pw.chromium.launch(); I=[]
    p=ctx(b,sv(15),q='?test=1&cadernos',w=844,h=390); p.wait_for_timeout(300); ev(p,BOT3); ev(p,"rab.oficial=true")
    fase(p,6,1); 
    if ev(p,"rab.mode")!='play': print(ev(p,"[rab.mode,rab.ui.screen]"))
    ev(p,RAP%"!rab.game.over&&rab.game.p.x<rab.game.level.end*.5"); 
    # para de jogar: erra tudo até perder
    ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(!rab.game.over&&n++<30000)rab.tick(1/120);n=0;while(rab.mode==='play'&&n++<900)rab.tick(1/60);rab.view.draw=d}")
    ok('perdeu e mostrou o resultado',ev(p,"[rab.mode,rab.ui.screen].join()")=='end,end',ev(p,"[rab.mode,rab.ui.screen,rab.game.over]"))
    ok('botão discreto de treinar',p.locator('[data-a="treinar"]').count()==1); p.wait_for_timeout(1500); I.append(foto(p)); d=p.locator('#diag').inner_text(); ok('diz o que houve',len(d)>20,d); print('   ',d.replace('\n',' | '))
    ok('nada novo no grampo, frestas contadas',ev(p,"JSON.stringify(JSON.parse(localStorage['rabisco.teste']).slots.find(Boolean).habilidades)"),''); print('   ',ev(p,"JSON.stringify(JSON.parse(localStorage['rabisco.teste']).slots.find(Boolean).habilidades)"))
    antes=ev(p,"localStorage['rabisco.teste']"); corr=ev(p,"rab.estante.fichas.length")
    if p.locator('[data-a="erros"]').count(): p.click('[data-a="erros"]'); p.wait_for_timeout(300); I.append(foto(p)); ok('lista dos erros',p.locator('.falhas li').count()>1); p.click('footer [data-a="erros"]'); p.wait_for_timeout(200)
    p.click('[data-a="treinar"]'); p.wait_for_timeout(600); ok('entrou no treino',ev(p,"rab.mode")=='play' and not ev(p,"document.getElementById('treino').hidden"),ev(p,"[rab.mode,rab.ui.screen]"))
    I.append(foto(p)); x0=ev(p,"rab.game.p.x"); q=ev(p,"(()=>{const o=rab.game.p.nextObs();return [o.tipo,rab.game.p.timeTo(o)]})()"); print('    recomeça antes de',q); ok('recomeça alguns segundos antes',.6<q[1]<8,q)
    ev(p,"()=>{let n=0;while(document.getElementById('treino').className!=='ruim'&&n++<9000)rab.tick(1/120)}"); p.wait_for_timeout(100); I.append(foto(p)); ok('errou: avisa e não perde o treino',ev(p,"document.getElementById('treino').className")=='ruim')
    # três acertos seguidos
    ev(p,BOT3); ev(p,"()=>{let n=0;while(rab.mode==='play'&&n++<60000){__p2();if(n===1500)window.__meio=1}}"); p.wait_for_timeout(400); I.append(foto(p))
    ok('três acertos: dominou e voltou ao resultado',ev(p,"[rab.mode,rab.ui.screen].join()")=='end,end' and 'dominado' in p.locator('#diag').inner_text(),ev(p,"[rab.mode,rab.ui.screen]"))
    ok('o treino não mexeu no save',ev(p,"localStorage['rabisco.teste']")==antes); ok('nem gravou corrida',ev(p,"rab.estante.fichas.length")==corr)
    p.click('[data-a="treinar"]'); p.wait_for_timeout(500); ev(p,"()=>{for(let i=0;i<60;i++)rab.tick(1/60)}"); p.click('#pause'); p.wait_for_timeout(300); I.append(foto(p)); p.click('[data-a="sair"]'); p.wait_for_timeout(500); ok('encerrar volta ao resultado',ev(p,"rab.ui.screen")=='end')
    p.click('[data-a="jogar"]'); p.wait_for_timeout(600); ok('tentar de novo começa a fase inteira',ev(p,"rab.mode==='play'&&rab.game.p.x<800&&document.getElementById('treino').hidden"),ev(p,"[rab.mode,rab.game.p.x]"))
    print(p.errs); ok('sem erros na página',not p.errs); folha_(I,2,'t26.png'); b.close()
print(f'{sum(R)}/{len(R)}')
