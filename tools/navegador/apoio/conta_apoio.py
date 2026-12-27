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
MANUAL=[False] # True: aparelhos novos começam com o automático desligado
def nova(b,s,**k):
    p=ctx(b,s,porta=PORTA,**k); fecha(p)
    if MANUAL[0]: ev(p,"localStorage['rabisco.cfg']='{\"sozinho\":false}'"); p.reload(); sobe(p); fecha(p)
    p.pedidos=[]; p.on('request',lambda r:p.pedidos.append(r.url) if r.url.startswith(API) else None); return p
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
def corrida(p,n=360):
    ev(p,"rab.ui.act('sair')") if ev(p,"rab.mode")!='menu' else None; p.wait_for_timeout(300); p.click('[data-a=continuar]'); p.wait_for_function("rab.mode==='play'",timeout=15000); a=ev(p,"rab.game.percorrido"); ev(p,DEC); ev(p,"()=>{for(let i=0;i<"+str(n)+"&&rab.mode==='play';i++){__d();rab.tick(1/120)}}"); d=ev(p,"rab.game.percorrido")-a; ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('sair')"); p.wait_for_selector('.menu'); p.wait_for_timeout(400); return d
# Jogos na nuvem
J=lambda a:f'.tela:not(.sai) [data-a^="perfil-jogo-{a}"]'
def jogos(p): return json.loads(ev(p,SAVE))
def ativo(p): d=jogos(p); return d['slots'][d['active']]
def limpo(s): return {k:v for k,v in (s or {}).items() if k!='nuvem'}
def jp(p,t=16000): p.wait_for_function("!document.querySelector('.tela:not(.sai) .conta button[disabled]')",timeout=t); p.wait_for_timeout(80)
def cam(p,n): return ev(p,"n=>[...document.querySelectorAll('.tela:not(.sai) .campos>*')].find(d=>d.querySelector('span').textContent===n)?.querySelector('b').textContent",n)
def toca(p,a): p.click(J(a)); jp(p)
def nuvem(p): meu(p); p.click('[data-a="perfil-aba:conta"]'); p.wait_for_selector('.conta'); jp(p)
def muda(p,**k): # joga "por fora": muda o jogo salvo ativo e recarrega, como se tivesse corrido
    ev(p,"(k)=>{const d=JSON.parse(localStorage['rabisco.saves']),s=d.slots[d.active];s.economia.saldo+=k.g||0;s.economia.ganho+=k.g||0;s.economia.xp+=k.x||0;s.runs+=1;s.total.partidas+=1;localStorage['rabisco.saves']=JSON.stringify(d)}",k); p.reload(); sobe(p); fecha(p)
def banco(q): return sql(q)
def espera2(): time.sleep(2.1)
CONTA_N=lambda m:f"(select u.id from auth.users u where u.email='{m}')"
def entrar(p,mail,nick=''): # do menu: entra na conta e fica na aba do jogo salvo
    meu(p)
    if p.query_selector('[data-a="perfil-aba:conta"]'): p.click('[data-a="perfil-aba:conta"]')
    entra(p,mail,nick); p.click('[data-a="perfil-conta-secao:jogo"]'); jp(p)
def rev(j): return int(sql(f"select coalesce((select rev from jogos where id='{j}'),0)"))
def la(j): return json.loads(sql(f"select dados from jogos where id='{j}'"))['save']
def ate(f,t=22): # espera uma condição, sem supor quanto demora
    fim=time.time()+t
    while time.time()<fim:
        try:
            if f(): return True
        except Exception as e: ultimo=e
        time.sleep(.25)
    return False
def espia(p,s=.0): # espera dentro da página, para os pedidos dela serem contados
    p.wait_for_timeout(int(s*1000))
def sinal(p): return ev(p,"document.querySelector('.tela:not(.sai) .etiqueta .nuvem')?.dataset.n??''")
def grava(p): return [u for u in p.pedidos if 'guardar_jogo' in u]
def ate_p(p,f,t=22): # idem, mantendo a página viva
    for _ in range(int(t*5)):
        if f(): return True
        p.wait_for_timeout(200)
    return False
def engole(r): r.fetch(); r.abort()
def joga(p,g=0): # muda o jogo salvo "por fora", como se tivesse corrido, e reabre
    muda(p,g=g)
def erros(p): return [e for e in p.errs if not re.search(r'Failed to load resource|ERR_|status of (4|5)',e)]
