from h2 import *
from ec3 import *
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else x,flush=True)
def slot(p): return ev(p,"JSON.parse(localStorage['rabisco.saves']).slots[JSON.parse(localStorage['rabisco.saves']).active]")
def anda(p,t,m='cena'): ev(p,"([t,m])=>{for(let i=0;i<t*60&&rab.mode===m;i++)rab.tick(1/60)}",[t,m])
def modo(p,m,t=6000): p.wait_for_function(f"rab.mode==='{m}'",timeout=t)
def abrefase(p,c,n):
    ev(p,"rab.ui.show('mundos')"); p.wait_for_timeout(250); p.click(f'[data-a="mundo:caderno-{c}"]'); p.wait_for_selector(f'.m{c}'); p.wait_for_timeout(300); p.click(f'[data-a="fase:caderno-{c}-fase-0{n}"]'); p.wait_for_selector('.detalhe'); p.wait_for_timeout(300); p.click('.detalhe [data-a^=jogar]'); p.wait_for_timeout(450)
def vence(p):
    ev(p,BOT); ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.game.over?rab.tick(1/60):__passo();rab.view.draw=d}")
qual=lambda p: ev(p,"document.getElementById('cena').dataset.cena")
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    # jogador novo
    p=ctx(b); p.click('[data-a=comecar]'); modo(p,'cena'); ok('novo: Jogar abre o prólogo',qual(p)=='prologo'); anda(p,16.5); modo(p,'play'); ok('a cena sozinha leva ao percurso',ev(p,"rab.game.level.end/60")<260)
    s=slot(p); ok('prólogo já conta como visto',s['historia']['vistas']==['prologo'])
    # joga mal: só responde às duas esperas
    ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<40000){if(rab.game.espera)rab.game.swipe(rab.game.espera);rab.tick(1/60)}rab.view.draw=d;window.__e=[rab.game.errors,rab.game.over,rab.game.era.fase,n/60]}"); print('   ',ev(p,'__e'))
    e=ev(p,"__e"); ok('errando quase tudo, ainda chega ao fim',e[0]>5 and e[1]=='win',e); modo(p,'cena'); ok('depois vem o título',qual(p)=='titulo'); s=slot(p)
    ok('prólogo não rende nada',(s.get('economia') or {}).get('saldo',0)==0 and (s.get('economia') or {}).get('xp',0)==0 and s['total']['partidas']==0 and s['total']['metros']==0 and not s.get('fases') and s['runs']==0,s)
    ok('nem figurinhas',not s.get('conquistas') or not s['conquistas']['desbloqueadas'],s.get('conquistas')); anda(p,8); ok('título espera um toque',ev(p,"rab.mode")=='cena'); p.mouse.click(400,150); anda(p,.1); modo(p,'play'); ok('começa a fase 1 com o tutorial dela',ev(p,"[rab.fase.id,rab.game.hints]")==['caderno-1-fase-01',True])
    vence(p); modo(p,'end'); s=slot(p); ok('1-1 vencida e paga normalmente',s['fases']['caderno-1-fase-01']['vitorias']==1 and s['economia']['saldo']>0); p.reload(); sobe(p); fecha(p)
    ev(p,"rab.ui.show('home')"); p.wait_for_timeout(200); p.click('[data-a=continuar]'); p.wait_for_timeout(600); ok('1-2 abre sem cena',ev(p,"rab.mode")=='play' and ev(p,"rab.fase.ordem")==2); vence(p); modo(p,'end'); p.wait_for_timeout(400)
    ok('sem erros na página',not p.errs,p.errs); novo_s=ls(p); p.context.close()
    p=ctx(b,novo_s); fecha(p); p.click('[data-a=continuar]'); modo(p,'cena'); ok('antes da 1-3: Tentativas',qual(p)=='c1-marcas'); g=slot(p)['economia']; p.keyboard.press('Escape'); modo(p,'play'); ok('Esc pula e a corrida começa',ev(p,"rab.fase.ordem")==3); s=slot(p); ok('cena não rende nada e fica marcada','c1-marcas' in s['historia']['vistas'] and s['economia']['saldo']==g['saldo'] and s['economia']['xp']==g['xp'])
    ev(p,"rab.ui.act?.('x','')"); p.click('#pause'); p.wait_for_timeout(200); p.click('[data-a=jogar]'); p.wait_for_timeout(500); ok('reiniciar não repete a cena',ev(p,"rab.mode")=='play'); p.context.close()
    # cai no buraco do prólogo
    p=ctx(b); p.click('[data-a=comecar]'); modo(p,'cena'); p.click('.pula'); modo(p,'play'); ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};window.__g=rab.game;let n=0;const f=rab.game.level.end;while(rab.game===__g&&n++<20000){const o=rab.game.p.nextObs();if(o&&o.kind==='g'&&rab.game.p.timeTo(o)<.75&&rab.game.p.timeTo(o)>.6&&rab.game.p.st==='run')rab.game.swipe('up');else if(rab.game.espera&&(!o||o.kind!=='g'))rab.game.swipe(rab.game.espera);rab.tick(1/60)}rab.view.draw=d}"); ok('caiu: recomeça pouco antes do buraco',ev(p,"[__g.over,rab.mode,rab.game.level.end<__g.level.end-4000]")==['fell','play',True],ev(p,"[__g.over,rab.mode,rab.game.level.end,__g.level.end]")); p.context.close()
    # larga o prólogo no meio e volta
    p=ctx(b); p.click('[data-a=comecar]'); modo(p,'cena'); p.click('.pula'); modo(p,'play'); p.wait_for_timeout(400); p.click('#pause'); p.wait_for_timeout(300); t=p.inner_text('.pausa'); ok('pausa do prólogo tem pular','Pular o prólogo' in t and 'Prólogo' in t,t); p.click('[data-a=cfg]'); p.wait_for_timeout(200); p.click('[data-a=cfg-ok]'); p.wait_for_timeout(200); p.click('[data-a=sair]'); p.wait_for_timeout(500); ok('volta ao menu',ev(p,"rab.ui.screen")=='home'); p.click('[data-a=continuar]'); p.wait_for_timeout(700); ok('ao continuar, vai direto para a fase 1',ev(p,"rab.mode")=='play' and ev(p,"rab.game.level.end/60")>400); p.context.close()
    # pular pelo bilhete
    p=ctx(b); p.click('[data-a=comecar]'); modo(p,'cena'); p.click('.pula'); modo(p,'play'); anda(p,1.2,'play'); p.wait_for_timeout(400); p.click('#pular'); modo(p,'cena'); ok('Pular no bilhete leva ao título',qual(p)=='titulo'); p.click('.pula'); modo(p,'play'); ok('três toques e está na fase 1',ev(p,"rab.game.level.end/60")>400); p.context.close()
    # jogador antigo
    A=sv(15); p=ctx(b,A); fecha(p); s0=slot(p); ok('antigo: nada muda ao abrir',s0['fases']==A['slots'][0]['fases'] and s0['skin']==A['slots'][0]['skin'] and 'historia' not in s0,s0.get('historia'))
    ok('menu avisa das cenas','há cenas no Diário' in p.inner_text('.etiqueta')); e0=s0['economia']; abrefase(p,1,1); ok('1-1 não refaz tutorial nem prólogo',ev(p,"rab.mode")=='play' and not ev(p,"rab.game.hints")); ev(p,"rab.lobby?.()"); p.click('#pause'); p.wait_for_timeout(200); p.click('[data-a="perguntar:sair"]'); p.wait_for_timeout(200); p.click('[data-a=mapa]'); p.wait_for_timeout(300)
    abrefase(p,3,2); ok('fase já vencida não abre cena',ev(p,"rab.mode")=='play'); p.context.close()
    p=ctx(b,A); fecha(p); p.click('[data-a=perfil]'); p.wait_for_selector('.diario'); x=p.inner_text('.diario'); ok('Diário tem as cenas dos três cadernos','Quem fica' in x and 'Uma gota no canto' in x and 'Desvio detectado' in x,x); ok('e nada do que está adiante','Basta dobrar' not in x and 'rasg' not in x.lower() and 'coladas' in x,x)
    for k in ('quem','recados','pistas'):
        p.click(f'[data-a="perfil-secao:{k}"]'); p.wait_for_timeout(150); x=p.inner_text('.diario'); ok(f'{k}: sem adiantar','Dobra' not in x and 'NÃO APAGAR' not in x and 'destino' not in x,x)
    p.click('[data-a="perfil-secao:cenas"]'); e1=slot(p)['economia']
    for i in range(3):
        p.click('[data-a="perfil-ver:c3-pingo"]'); modo(p,'cena'); anda(p,3.2); 
        if i==0:
            q=ev(p,"rab.palco.quadroAtual"); p.wait_for_timeout(50); vis=lambda: ev(p,"document.querySelectorAll('.fala b.on').length"); tot=ev(p,"document.querySelectorAll('.fala b').length"); a=vis(); p.mouse.click(300,300); b1=vis(); ok('toque revela a frase inteira',0<a<tot and b1==tot,(a,b1,tot)); p.mouse.click(300,300); anda(p,.05); ok('outro toque avança',ev(p,"rab.palco.quadroAtual")==q+1); anda(p,12); ok('balão espera o jogador',ev(p,"rab.mode")=='cena')
        p.click('.pula'); modo(p,'menu'); p.wait_for_timeout(300)
    ok('volta para o Diário',ev(p,"rab.ui.screen")=='perfil' and p.query_selector('.diario') is not None); ok('rever três vezes não paga nada',slot(p)['economia']['saldo']==e1['saldo'] and slot(p)['economia']['xp']==e1['xp'])
    s1=slot(p); p.click('[data-a="perfil-prologo"]'); modo(p,'cena'); p.click('.pula'); modo(p,'play'); vence(p); modo(p,'cena'); p.click('.pula'); modo(p,'menu'); s2=slot(p); ok('rejogar o prólogo não mexe em nada',{k:v for k,v in s1.items() if k!='historia'}=={k:v for k,v in s2.items() if k!='historia'}); ok('e volta ao Diário',ev(p,"rab.ui.screen")=='perfil')
    abrefase(p,4,1); ok('4-1 sem cena',ev(p,"rab.mode")=='play'); vence(p); modo(p,'end'); p.wait_for_timeout(300); abrefase(p,4,2); ok('antes da 4-2: Basta dobrar',ev(p,"rab.mode")=='cena' and qual(p)=='c4-dobra'); p.click('.pula'); modo(p,'play'); ok('sem erros na página',not p.errs,p.errs); p.context.close()
    # fim de caderno
    for n,c,id in ((4,1,'c1-fim'),(19,4,'c4-fim'),(24,5,'c5-fim')):
        p=ctx(b,sv(n)); fecha(p); abrefase(p,c,5); 
        if ev(p,"rab.mode")=='cena': p.click('.pula'); modo(p,'play')
        vence(p); modo(p,'cena'); ok(f'fim do caderno {c}: cena',qual(p)==id,qual(p)); f=slot(p)['fases'][f'caderno-{c}-fase-05']; ok('vitória já estava salva antes da cena',f['vitorias']==1); p.click('.pula'); p.wait_for_selector('.fecho'); ok('e a conclusão de sempre vem depois',True); p.wait_for_timeout(300); p.click('.saldo [data-a=resultado]'); p.wait_for_selector('.fim'); ok('resultado abre',not p.errs,p.errs); Z=ls(p); p.context.close()
    # v0.23.1 abre o jogo novo e volta
    q=ctx(b,Z,4197); fecha(q); y=ls(q); a,c=Z['slots'][0],y['slots'][0]; ok('v0.23.1 abre o jogo da v0.24.0 sem perder nada',all(a[k]==c[k] for k in ('fases','total','skin','historia')) and a['economia']['saldo']==c['economia']['saldo'] and not q.errs,q.errs); q.context.close()
    # sem rede
    p=ctx(b,sv(17)); fecha(p); ev(p,"rab.ui.show('mundos')"); p.wait_for_timeout(250); ev(p,"rab.escolheFase('caderno-4-fase-02')"); p.wait_for_timeout(500); p.route('**/historia-*.js',lambda r:r.abort()); sv16=1; abrefase(p,4,3) if False else None; p.context.close()
    p=ctx(b,sv(16)); fecha(p); p.route('**/historia-*.js',lambda r:r.abort()); abrefase(p,4,2); p.wait_for_timeout(600); ok('sem a cena, a fase abre assim mesmo',ev(p,"rab.mode")=='play'); ok('e a cena fica para depois','c4-dobra' not in slot(p).get('historia',{}).get('vistas',[])); p.context.close()
    # outros modos
    p=ctx(b,sv(16)); fecha(p); ev(p,"rab.ui.show('semfim')"); p.wait_for_timeout(300); p.click('[data-a=correr]'); p.wait_for_timeout(500); ok('sem fim nunca é interrompido',ev(p,"rab.mode")=='play'); p.context.close()
    p=ctx(b); ev(p,"rab.ui.show('semfim')"); p.wait_for_timeout(300); p.click('[data-a=correr]'); p.wait_for_timeout(500); ok('nem para quem é novo',ev(p,"rab.mode")=='play'); p.context.close()
    p=ctx(b,sv(16)); fecha(p); p.click('[data-a=desafios]'); p.wait_for_selector('[data-a=correr-dia]') if p.query_selector('[data-a=correr-dia]') else (p.wait_for_timeout(500),p.click('[data-a="agenda-aba:corrida"]')); p.wait_for_timeout(300); p.click('[data-a=correr-dia]'); p.wait_for_timeout(600); ok('nem a Corrida do Dia',ev(p,"rab.mode")=='play'); p.context.close()
    print('\n',sum(R),'de',len(R)); b.close()
