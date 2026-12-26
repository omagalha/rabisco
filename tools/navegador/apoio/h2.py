from m1 import *
from n1 import BOT
import copy
def novo(b,**k): return ctx(b,None,**k)
def cenas(p,pular=True):
    p.wait_for_function("rab.mode==='cena'",timeout=6000)
    if pular: p.click('#cena .pula')
def ev(p,js,*a): return p.evaluate(js,*a)
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); I=[]
    p=novo(b); I.append(foto(p)); p.click('[data-a=comecar]'); cenas(p); p.wait_for_function("rab.mode==='play'"); 
    print(ev(p,"({fim:Math.round(rab.game.level.end/60),gap:rab.game.era.gap,obs:rab.game.level.obs.length,slot:JSON.parse(localStorage['rabisco.saves']).slots[0].historia})"))
    ev(p,BOT); T=0
    while ev(p,"rab.mode")=='play' and T<90:
        ev(p,"()=>{for(let i=0;i<150&&rab.mode==='play';i++)__passo()}"); T+=2.5
        if T%5==0 and ev(p,"rab.mode")=='play': p.wait_for_timeout(60); I.append(foto(p))
    print('duração',T,ev(p,"[rab.game.over,rab.game.errors]")); cenas(p,False); p.click('#cena .pula'); p.wait_for_function("rab.mode==='play'"); p.wait_for_timeout(200); I.append(foto(p)); print(ev(p,"[rab.fase.id,rab.game.hints,JSON.parse(localStorage['rabisco.saves']).slots[0]]")); print(p.errs)
    folha(I,3,'pr.png',2); p.context.close(); J=[]
    for w,h in ((844,390),(667,375),(568,320)):
        p=ctx(b,sv(25),w=w,h=h); fecha(p); J.append(foto(p)); p.click('[data-a=perfil]'); p.wait_for_selector('.diario'); p.wait_for_timeout(1500); J.append(foto(p)); ev(p,"document.querySelector('.rola').scrollTop=500"); p.wait_for_timeout(600); J.append(foto(p))
        for k in ('quem','recados','pistas'): p.click(f'[data-a="perfil-secao:{k}"]'); p.wait_for_timeout(900); J.append(foto(p))
        print(w,p.errs); W=w; folha(J,3,f'di{w}.png',1 if w<700 else 2); J=[]; p.context.close()
    b.close()
