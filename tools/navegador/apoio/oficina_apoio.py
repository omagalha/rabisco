# Apoio dos testes da Oficina
from c1 import *
Q=lambda n=6: "(n)=>{for(let i=0;i<n;i++)rab.tick(1/60)}"
def anda_(p,n=40): ev(p,Q(),n); p.wait_for_timeout(60); ev(p,Q(),6)
def abre_of(b,w=844,h=390,sv_=15,q='?test=1'):
    p=ctx(b,sv(sv_),q=q,w=w,h=h); menu(p); p.click('[data-a=oficina]'); p.wait_for_selector('.of-topo'); return p
def tira(p,n): anda_(p,30); p.screenshot(path=n)
def menu(p):
    p.set_default_timeout(7000)
    for _ in range(40):
        ev(p,Q(),20); p.wait_for_timeout(60)
        if p.locator('[data-a=acerto-ok]').count(): p.click('[data-a=acerto-ok]')
        if p.locator('[data-a=oficina]').count(): break
    p.wait_for_timeout(350)
# Constrói uma pista só com toques na tela, como uma pessoa: escolhe a peça na gaveta, põe, acerta os números, muda a ficha
class Mao:
    def __init__(s,p): s.p=p; s.toques=0; p.on('dialog',lambda d:d.accept())
    def t(s,sel):
        s.p.locator(sel).first.click(); s.toques+=1; ev(s.p,Q(),2)
    def ed(s,js): return ev(s.p,"()=>{const e=rab.oficina.editor;return "+js+"}")
    def nova(s,m='branco'): s.t('[data-o=nova]'); s.t(f'[data-o="modelo:{m}"]'); s.calma(40)
    def calma(s,n=70):
        for _ in range(12):
            ev(s.p,Q(),n//4)
            if s.ed("e.vaiPara===null"): break
        ev(s.p,Q(),2)
    def solta(s):
        if s.p.locator('[data-e=larga]').count(): s.t('[data-e=larga]')
        if s.p.locator('.ed-abre').count(): s.t('.ed-abre')
    def aba(s,a):
        if s.p.locator(f'[data-e="assunto:{a}"][aria-pressed=true]').count()==0: s.t(f'[data-e="assunto:{a}"]')
    def num(s,k,v):
        c=s.p.locator(f'[data-c^="n:{k}:"]').first; c.fill(str(v)); c.press('Enter'); s.toques+=1; ev(s.p,Q(),3)
    def ultima(s): return s.ed("e.P.prox-1")
    def toca(s,id):  # toca na peça na folha
        s.solta(); s.ed(f"(e.foca({id}),e.sel=null,e.pinta(),0)"); s.calma()
        x,y=s.ed(f"(()=>{{const i=e.L.find(q=>q.p.id==={id});return [(e.sx(i.x0)+e.sx(i.x1))/2,e.sy(i.y)-8]}})()"); s.p.mouse.click(x,y); s.toques+=1; ev(s.p,Q(),2)
        if s.ed("e.sel")!=id: print('toque errou',id,s.ed("e.sel"))
    def por(s,a,o,n=None,d=None,esp=None):  # a=categoria o=ficha n=tamanho d=distância até a anterior
        s.solta(); s.aba(a); antes=s.ed("[...document.querySelectorAll('x'),e.P.prox]")[-1]
        if s.p.locator(f'[data-e="oferta:{o}"][aria-pressed=true]').count()==0: s.t(f'[data-e="oferta:{o}"]')
        s.t('[data-e=por]'); s.calma(); novo=antes
        if s.ed("e.P.prox")==antes: print('não pôs',o,s.p.locator('.ed-aviso').inner_text()); return None
        if n is not None or d is not None:
            if not s.p.locator('.mexe').count() and s.ed("e.sel")!=novo: s.toca(novo)
            if n is not None: s.num('tam',n)
            if d is not None: s.num('dist',d)
        return novo
    def ficha(s,**k):
        s.t('[data-e=ficha]')
        for c,v in k.items():
            if c=='mundo': s.t(f'[data-o="mundo:{v}"]')
            elif c=='papel': s.t(f'[data-o="papel:{v}"]')
            elif c=='dif': s.t(f'[data-o="dif:{v}"]')
            else: s.p.fill(f'[data-f={c}]',v); s.p.locator(f'[data-f={c}]').press('Tab')
        s.t('[data-o=fecha]')
    def prova(s,t=30000):
        s.solta(); s.t('[data-e=exame]'); s.p.wait_for_function("rab.oficina.editor.exame.nivel==='vermelho'||rab.oficina.editor.estagio",timeout=t); s.p.wait_for_timeout(80); r=s.p.locator('.of-folha .rola').inner_text(); s.t('[data-o=fecha]'); return r
    def foto(s,n): s.calma(20); s.p.screenshot(path=n)
    def exporta(s,n):
        s.t('[data-e=ficha]')
        with s.p.expect_download() as d: s.t('[data-o=exportar]')
        d.value.save_as(n); s.t('[data-o=fecha]')
    def mira(s,x):
        s.solta(); s.ed(f"(e.olha({x},Math.max(.3,Math.min(.5,e.cam.z))),0)"); s.calma(); X=s.ed(f"e.sx({x})"); Y=s.p.viewport_size['height']*.17+22; s.p.mouse.click(X,Y); s.toques+=1; ev(s.p,Q(),2); q=s.ed("[e.sel,e.mira]")
        if q[0] is not None or abs(q[1]-x)>10: print('mira errou',x,q,s.ed("JSON.stringify(e.P.trilha.pecas.find(k=>k.id===e.sel)||'')"))
    def em(s,x,a,o,txt=None,**k):
        s.solta(); s.aba(a)
        if s.p.locator(f'[data-e="oferta:{o}"][aria-pressed=true]').count()==0: s.t(f'[data-e="oferta:{o}"]')
        s.mira(x)
        n=s.ed("e.P.prox"); s.t('[data-e=por]'); s.calma(); assert s.ed("e.P.prox")>n,(o,s.p.locator('.ed-aviso').inner_text())
        if txt: s.p.fill('[data-c=bilhete]',txt); s.p.locator('[data-c=bilhete]').press('Enter')
        for c,v in k.items(): s.num(c,v)
        s.solta(); return n
    def onde(s): return s.ed("e.P.trilha.pecas.map(q=>q.t+(q.n||'')+'@'+q.x).join(' ')+' fim '+e.P.trilha.fim")
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:600],flush=True)
JOGO="(N)=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&!rab.game.over&&n++<N)__p2();rab.view.draw=d;return rab.game.over}"
def joga(p,N=60000): ev(p,BOT3); return ev(p,JOGO,N)
def espera_fim(p):
    for _ in range(80):
        ev(p,Q(),12); p.wait_for_timeout(30)
        if p.locator('[data-folha=fim]').count(): return
    raise SystemExit('a folha do fim não apareceu: '+str(ev(p,"[rab.mode,rab.game.over]")))
def corre_ja(p):
    for _ in range(80):
        if ev(p,"rab.mode")=='play': return
        p.wait_for_timeout(50)
    raise SystemExit('não começou: '+str(ev(p,"[rab.mode,rab.oficina.testando]")))
def carteira(p): return ev(p,"JSON.stringify(JSON.parse(localStorage['rabisco.saves']).slots.map(s=>s&&[s.economia,s.fases,s.total,s.record,s.infinito,s.alem,s.runs]))")
