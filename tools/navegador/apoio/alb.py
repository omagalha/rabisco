import json,sys
from playwright.sync_api import sync_playwright
F=lambda v,e,d,c=20,p=80:dict(rev=1,pontos=5000,precisao=p,tempo=60.0,pct=100,combo=c,estrelas=e,desafios=d,partidas=v+2,vitorias=v)
def velho(n=7):
    f={}
    for i in range(n): f[f'caderno-{i//5+1}-fase-0{i%5+1}']=F(2,[1,2,3][i%3],['flow-maximo'] if i%2 else [])
    sf=dict(distancia=1320,pontos=26400,combo=34,tempo=212.4,precisao=81,faixa=2,flowMaximo=33,perfeitos=40,partidas=9,metros=5400,segundos=800,erros=60,apagado=6,quedas=3,resgates=2,fugas=4,manobras=dict(speed=30,kong=12,dash=8,wallrun=9,flip=14,roll=20,slide=22,jump=30))
    return dict(skin=dict(acc='cachecol',cor='vermelho',traco='caneta'),record=5000,pct=100,combo=20,runs=n*4,tut=True,fases=f,total=dict(partidas=n*4,vitorias=n*2,tempo=1500.0,metros=8200,perfeitos=240,erros=70,fugas=3,resgates=1,apagado=8,quedas=6),semFim=sf)
def dados(*s): return dict(v=3,esquema=2,active=0,slots=(list(s)+[None]*3)[:3])
def abre(b,sv,w=844,h=390,url='http://localhost:4199/',**k):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,device_scale_factor=k.pop('dpr',2),**k)
    if sv: c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(sv))+";localStorage['rabisco.visto']='1'")
    p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto(url); p.wait_for_selector('.menu',timeout=30000); return p
ls=lambda p:json.loads(p.evaluate("localStorage['rabisco.saves']"))
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); p=abre(b,dados(velho()))
    p.wait_for_timeout(1400); p.screenshot(path='al0.png'); s=ls(p)['slots'][0]; print('reconhecidas',len(s['conquistas']['desbloqueadas']),'hist',len(s['conquistas'].get('historicas',[])))
    p.click('[data-a=album]'); p.wait_for_timeout(1500); p.screenshot(path='al1.png'); p.click('[data-a="album-virar:1"]'); p.wait_for_timeout(900); p.screenshot(path='al2.png'); p.click('[data-a="album-virar:-1"]'); p.wait_for_timeout(500)
    p.click('.fig.tem'); p.wait_for_timeout(700); p.screenshot(path='al3.png'); p.click('footer [data-a=album-fecha]'); p.click('.fig.falta'); p.wait_for_timeout(400); p.screenshot(path='al4.png'); p.click('footer [data-a=album-fecha]')
    p.click('[data-a="album-sec:segredo"]'); p.wait_for_timeout(500); p.screenshot(path='al5.png'); p.click('[data-a="album-aba:filtros"]'); p.click('[data-a="album-rar:lendaria"]'); p.wait_for_timeout(500); p.screenshot(path='al6.png')
    print(p.errs); b.close()
