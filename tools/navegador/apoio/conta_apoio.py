# O que os testes de conta têm em comum: caixa de correio, banco local e os passos de entrar
from m1 import *
from viag import DEC
import os,re,subprocess,time,urllib.request,urllib.parse,random,string
API,CORREIO,BANCO,PASTA=(os.environ[k] for k in ('CONTA_API','CONTA_CORREIO','CONTA_BANCO','CONTA_PASTA')); PORTA=4310; R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:600],flush=True)
def ev(p,js,*a): return p.evaluate(js,*a)
def sql(q): return subprocess.run(['psql',BANCO,'-Atqc',q],check=True,capture_output=True,text=True).stdout.strip()
def pega(u): return json.loads(urllib.request.urlopen(CORREIO+u,timeout=10).read())
def cartas(m): return pega('/api/v1/search?query='+urllib.parse.quote('to:'+m)).get('messages') or []
def codigo(m,antes=0):
    for _ in range(60):
        c=cartas(m)
        if len(c)>antes: return re.search(r'\b\d{6,10}\b',pega('/api/v1/message/'+c[0]['ID'])['Text']).group()
        time.sleep(.2)
    raise SystemExit('o código não chegou')
S=''.join(random.choices(string.ascii_lowercase,k=5)); ANA,BETO=f'ana-{S}@teste.local',f'beto-{S}@teste.local'
SAVE="localStorage['rabisco.saves']"; bt=lambda a:f'.tela:not(.sai) [data-a="perfil-conta-{a}"]'; CAMPO='.tela:not(.sai) .conta .codigo'
def nova(b,s,**k):
    p=ctx(b,s,porta=PORTA,**k); fecha(p); p.pedidos=[]; p.on('request',lambda r:p.pedidos.append(r.url) if r.url.startswith(API) else None); return p
def meu(p): p.click('[data-a=perfil]'); p.wait_for_selector('.aluno,.agenda'); p.wait_for_timeout(300)
def aba(p): p.click('[data-a="perfil-aba:conta"]'); p.wait_for_selector('.conta'); dados_(p)
def dados_(p): # a aba abre no jogo salvo; os dados da conta ficam ao lado
    if p.query_selector('.tela:not(.sai) [data-a="perfil-conta-secao:dados"]'): p.click('.tela:not(.sai) [data-a="perfil-conta-secao:dados"]')
def casa(p): p.click('header [data-a=home]'); p.wait_for_selector('.menu'); p.wait_for_timeout(350)
def pronto(p,t=16000): p.wait_for_function("!document.querySelector('.tela:not(.sai) [data-a^=perfil-conta][disabled]')",timeout=t); p.wait_for_timeout(120)
def texto(p): return p.inner_text('.tela:not(.sai)')
def entra(p,mail,nick=''):
    n=len(cartas(mail)); p.fill(CAMPO,mail); p.click(bt('pede')); p.wait_for_selector(bt('confirma'),timeout=15000); pronto(p); p.fill(CAMPO,codigo(mail,n)); p.keyboard.press('Enter')
    p.wait_for_selector(bt('assina') if nick else '.conta.dentro',timeout=15000); pronto(p); dados_(p)
    if nick: p.fill(CAMPO,nick); p.click(bt('assina')); p.wait_for_selector('.conta.dentro',timeout=15000); pronto(p); dados_(p)
FORA="""()=>{const S=stage.getBoundingClientRect(),m=[];for(const e of document.querySelectorAll('.tela:not(.sai) .conta button,.tela:not(.sai) .conta input,.tela:not(.sai) .abas button,.tela:not(.sai) .cracha *')){const r=e.getBoundingClientRect(),q=e.closest('.rola');if(!r.width)continue;if(r.left<S.left-1||r.right>S.right+1||(!q&&(r.top<S.top-1||r.bottom>S.bottom+1)))m.push((e.dataset.a||e.className||e.tagName)+[r.left,r.top,r.right,r.bottom].map(Math.round));if(e.closest('.conta')&&Math.min(r.width,r.height)<43.5)m.push('pequeno '+(e.dataset.a||e.className)+[r.width,r.height].map(Math.round))}
 const a=[...document.querySelectorAll('.tela:not(.sai) .abas button')].map(e=>e.getBoundingClientRect());for(let i=1;i<a.length;i++)if(!rab.gira&&a[i].left<a[i-1].right-1&&Math.abs(a[i].top-a[i-1].top)<9)m.push('abas encostadas '+i);const P=document.querySelector('.tela:not(.sai) .pagina-a');if(P&&P.scrollWidth>P.clientWidth+1)m.push('página vaza '+P.scrollWidth+'>'+P.clientWidth);return m}"""
def corrida(p):
    ev(p,"rab.ui.act('sair')") if ev(p,"rab.mode")!='menu' else None; p.wait_for_timeout(300); p.click('[data-a=continuar]'); p.wait_for_function("rab.mode==='play'",timeout=15000); a=ev(p,"rab.game.percorrido"); ev(p,DEC); ev(p,"()=>{for(let i=0;i<360&&rab.mode==='play';i++){__d();rab.tick(1/120)}}"); d=ev(p,"rab.game.percorrido")-a; ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('sair')"); p.wait_for_selector('.menu'); p.wait_for_timeout(400); return d
