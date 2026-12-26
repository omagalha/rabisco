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
