from som import *
import numpy as np, wave
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:600],flush=True)
DEC=BOT3.replace('window.__p2=','window.__d=').replace(';rab.tick(1/120)}}','}}').replace('p.t>.02&&n!==k.n','p.t>(window.__tarde?.[k.n]??.02)&&n!==k.n'); assert 'rab.tick' not in DEC and '__tarde' in DEC
def vivo(p): ev(p,DEC); ev(p,VIVO,'window.__d()')
def ate_(p,cond,ms=60000): p.wait_for_function(cond,timeout=ms,polling=20)
def poe(p,c,n): 
    fase(p,c,n)
    if ev(p,"rab.mode")=='cena': ev(p,"document.querySelector('#cena .pula')?.click()"); p.wait_for_timeout(700)
def grava(p,nome):
    x=np.array([v for b in ev(p,"__R") for v in b]); r=ev(p,"__ac.sampleRate"); w=wave.open(nome,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(r)); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close(); return x,r
def empilha(L): # quantos sons das manobras (sem o laço) soam ao mesmo tempo
    S=[(e['t'],min(e['t']+e['dur'],e['fim'] or 9e9)) for e in L if not e['loop']]; return max([sum(a<=t<b for a,b in S) for t,_ in S] or [0]), max([min(b,b2)-a2 for i,(a,b) in enumerate(S) for a2,b2 in S[i+1:] if a2<b] or [0])

import re
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    p=abre(b,'?test=1&cadernos'); vivo(p)
    ev(p,"()=>{for(let i=0;i<5;i++)rab.ui.act('menos','efeitos')}"); poe(p,7,1); zera(p); ate_(p,"rab.game.p.x>5200||rab.game.over",60000); ok('efeitos no zero: nenhum som novo toca',not log(p),[e['n'] for e in log(p)][:5]); ev(p,"()=>{for(let i=0;i<4;i++)rab.ui.act('mais','efeitos')}"); poe(p,7,1); zera(p); ate_(p,"rab.game.p.st==='descida'&&rab.game.p.t>.2"); ok('volume de volta: o laço toca',len([e for e in log(p) if e['loop']])==1)
    # minimizar no meio do laço
    ev(p,"()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); p.wait_for_timeout(300); l=[e for e in log(p) if e['loop']]; ok('minimizou: laço cortado e áudio suspenso',all(e['fim'] is not None for e in l) and ev(p,"__ac.state")=='suspended',(l,ev(p,"__ac.state"))); ev(p,"()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}"); p.wait_for_timeout(300); ok('voltou: áudio ligado de novo',ev(p,"__ac.state")=='running')
    # treino depois de escorregar no buraco da ponta
    ev(p,"window.__d0=window.__d;window.__d=()=>{}"); poe(p,7,1); ate_(p,"rab.mode==='end'",60000); p.wait_for_selector('[data-a^=treinar]',timeout=15000); ev(p,"window.__d=window.__d0"); zera(p); p.click('[data-a^=treinar]'); ate_(p,"rab.mode==='play'"); ate_(p,"__L.some(e=>e.n==='descida_grafite_loop')",20000); ok('treino: o laço e o impulso tocam',True); ate_(p,"__L.some(e=>e.n==='descida_impulso')",20000); ok('sem erros',not p.errs,p.errs); p.context.close()
    # sem fim: não baixa os sons novos
    p=abre(b,'?test=1'); vivo(p); ev(p,"rab.ui.hk.semFim()"); p.wait_for_timeout(1500); P=ev(p,"__pedidos"); ok('modo sem fim 2 baixa as manobras novas, uma vez',[x for x in P if x.startswith(NOVOS)] and 'mola_solta_01' in P,P); ok('cada arquivo é pedido uma vez',len(P)==len(set(P))); p.context.close()
    p=abre(b,'?test=1&lab2'); P=ev(p,"__pedidos"); ok('laboratório baixa as 11',len([x for x in P if x.startswith(NOVOS)])==11,P); ok('sem erros',not p.errs,p.errs); p.context.close()
    # sem os arquivos: os provisórios continuam
    c=b.new_context(viewport=dict(width=844,height=390),has_touch=True); c.add_init_script(ESPIA); c.add_init_script("localStorage['rabisco.saves']??="+json.dumps(json.dumps(sv(15)))+";localStorage['rabisco.visto']='1'"); c.route(re.compile(r'sfx/(tictac|grampo|descida)'),lambda r:r.abort()); p=c.new_page(); E=[]; p.on('pageerror',lambda e:E.append(str(e))); p.goto('http://localhost:4199/?cadernos&test=1'); p.wait_for_function("window.rab"); p.wait_for_timeout(700); p.mouse.click(2,2); vivo(p); poe(p,7,5); zera(p); ate_(p,"rab.game.p.x>6000||rab.game.over",60000); T=[e['n'] for e in log(p,'')]; ok('sem rede: tocam os sons de antes, sem quebrar','eraser_rub' in T and 'jump' in T and not E and ev(p,"rab.game.errors")==0,(set(T),E))
    print(sum(R),'de',len(R)); b.close()
