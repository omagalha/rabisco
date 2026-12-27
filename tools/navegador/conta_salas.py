# Multiplayer pela tela: quatro páginas de verdade, com contas do Supabase local e o servidor das salas. Criar, entrar por código e por convite, correr, revanche, sobrevivência, quedas, recarga e telas pequenas
import conta_apoio
from conta_apoio import *
conta_apoio.PORTA=4311
SB=lambda a:f'.tela:not(.sai) [data-a="sala-{a}"]'
# Roda no relógio de verdade, como no aparelho; o robô joga quando __joga está ligado
GIRA="""()=>{const R=window.__R={js:[],q:[],viu:0,joga:true};let a=performance.now();const f=t=>{const dt=Math.min(.1,Math.max(0,(t-a)/1000));if(rab.mode==='play'){R.q.push(t-a)}a=t;const s=performance.now();if(rab.mode==='play'&&R.joga)__d();rab.tick(dt);if(rab.mode==='play'){R.js.push(performance.now()-s);R.viu=Math.max(R.viu,rab.view.vivos.length)}requestAnimationFrame(f)};requestAnimationFrame(f)}"""
FORA_S="""()=>{const S=stage.getBoundingClientRect(),m=[],T='.tela:not(.sai) ';for(const e of document.querySelectorAll(T+'.salas button,'+T+'.salas input,'+T+'.salas li,'+T+'.sai-sala button,'+T+'.menu button,#placar-v:not([hidden])')){const r=e.getBoundingClientRect(),q=e.closest('.rola');if(!r.width)continue;const n=(e.dataset.a||e.id||e.className||e.tagName)+[r.left,r.top,r.right,r.bottom].map(Math.round);if(!q&&(r.left<S.left-1||r.right>S.right+1||r.top<S.top-1||r.bottom>S.bottom+1))m.push('fora '+n);if(e.tagName==='BUTTON'){if(Math.min(r.width,r.height)<(e.closest('.menu')?39.5:43.5))m.push('pequeno '+n);if(e.scrollWidth>e.clientWidth+3)m.push('texto cortado '+n)}}for(const e of document.querySelectorAll(T+'.pagina-a,'+T+'.divisorias,'+T+'.menu')){const f=e.className==='divisorias'?3:1;if(e.scrollWidth>e.clientWidth+f||e.scrollHeight>e.clientHeight+f)m.push('vaza '+e.className+[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight])}return m}"""
def gira(p): ev(p,DEC); ev(p,GIRA)
def sala(p): p.click('.menu [data-a=salas]'); p.wait_for_selector('.tela:not(.sai) .salas')
def cod(p): return p.inner_text('.tela:not(.sai) .salas .cod b')
def nomes(p): return ev(p,"[...document.querySelectorAll('.tela:not(.sai) .cadeiras li:not(.vaga) b')].map(b=>b.textContent)")
def quando(p,js,t=20000):
    try: p.wait_for_function(js,timeout=t)
    except Exception: print('FALHA esperando',js[:120],ev(p,"[rab.mode,rab.ui.screen,document.querySelector('.tela:not(.sai)')?.innerText?.slice(0,300)]"),p.errs[-3:],flush=True); p.screenshot(path='sala_travou.png'); raise
def prontos(P):
    for p in P: p.click(SB('pronto:1'))
    for p in P: quando(p,"rab.mode==='play'")
def tabela(p): return ev(p,"[...document.querySelectorAll('.tela:not(.sai) .rank li')].map(l=>[l.querySelector('i').textContent,l.querySelector('b').textContent,l.querySelector('span').textContent])")
def fim(P,t=120000):
    for p in P: quando(p,"!!document.querySelector('.tela:not(.sai) .salas .topo-a')&&!/Esperando/.test(document.querySelector('.tela:not(.sai) .topo-a').innerText)",t)
def guarda(p): s=ativo(p); return {k:v for k,v in s.items() if k not in ('nuvem','conta','vistoEm')}
def telas(p,onde):
    v=p.viewport_size; m=[]
    for w,h in ((568,320),(667,375),(844,390),(390,844)): p.set_viewport_size(dict(width=w,height=h)); p.wait_for_timeout(420); r=ev(p,FORA_S); m+=[(w,h,x) for x in r]; p.screenshot(path=f'sala_{onde}_{w}.png')
    p.set_viewport_size(v); p.wait_for_timeout(300); ok(f'tela cabe em pé, deitada e pequena: {onde}',not m,m)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']+(['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] if os.environ.get('CASA_IP') else [])) # CASA_IP=192.168.0.10 abre pelo endereço da rede, sem https, como no celular; só aqui o banco está na mesma máquina, e o Chromium barraria
    # Sem servidor de salas, o jogo é o de sempre
    conta_apoio.PORTA=4310; p=nova(b,sv(6)); ok('versão sem servidor de salas: o menu não muda',not p.query_selector('[data-a=salas]')); p.context.close(); conta_apoio.PORTA=4311
    N=['Ana_','Beto_','Caio_','Duda_']; M=[f'{n[:-1].lower()}-sala-{S}@teste.local' for n in N]; P=[]
    for i,n in enumerate(N):
        p=nova(b,sv(6 if i else 16),w=844 if i<3 else 568,h=390 if i<3 else 320); P.append(p); gira(p)
        if not i: telas(p,'menu'); sala(p); ok('visitante: explica que precisa da conta e não pede nada','cada pessoa' in texto(p) and not p.pedidos,(texto(p),p.pedidos)); telas(p,'visitante'); p.click('[data-a="perfil:conta"]'); p.wait_for_selector('.conta'); entra(p,M[i],n+S)
        else: meu(p); p.click('[data-a="perfil-aba:conta"]'); entra(p,M[i],n+S)
        casa(p)
    A,B,C,D=P; antes=[guarda(p) for p in P]
    # Criar e entrar
    sala(A); telas(A,'porta'); A.click(SB('entra')); ok('código vazio: avisa','seis letras' in texto(A)); A.fill('.tela:not(.sai) .codigo','ZZZZZZ'); A.click(SB('entra')); quando(A,"/Não achei/.test(document.querySelector('.tela:not(.sai)').innerText)"); ok('sala que não existe: avisa',True)
    A.click(SB('cria')); A.wait_for_selector('.cadeiras'); c=cod(A); ok('sala criada, com código de seis letras',re.fullmatch('[A-Z0-9]{6}',c) is not None,c); quando(A,"document.querySelectorAll('.cadeiras li:not(.vaga)').length===1"); ok('sozinho: pede para mandar o código','falta mais alguém' in texto(A),texto(A)); telas(A,'sozinha')
    sala(B); B.fill('.tela:not(.sai) .codigo',c.lower()); B.keyboard.press('Enter'); B.wait_for_selector('.cadeiras'); ok('entra pelo código, em minúsculas e com Enter',cod(B)==c)
    for p in (C,D): ev(p,"c=>{location.hash='sala='+c}",c); p.wait_for_selector('.cadeiras',timeout=15000)
    quando(A,"document.querySelectorAll('.cadeiras li:not(.vaga)').length===4"); ok('convite por link: C e D entram direto',ev(C,"location.hash")=='' and cod(D)==c); L=[nomes(p) for p in P]; ok('os quatro veem os mesmos apelidos',all(x==L[0] and len(x)==4 for x in L),L); telas(A,'cheia'); telas(B,'cheia-convidado')
    ok('só o anfitrião mexe na pista',B.query_selector(SB('fase:1')) is None and B.is_disabled(SB('modo:sobrevivencia'))); f0=A.inner_text('.qual-f b'); A.click(SB('fase:1')); quando(A,"f=>document.querySelector('.tela:not(.sai) .qual-f b').textContent!==f".replace('f=>',"()=>{const f=%s;return "%json.dumps(f0))+'}'); f1=A.inner_text('.qual-f b'); quando(B,"()=>document.querySelector('.tela:not(.sai) .qual-f b').textContent===%s"%json.dumps(f1)); ok('a fase escolhida aparece para todos',True); A.click(SB('fase:-1')); A.wait_for_timeout(400)
    A.click(SB('pronto:1')); A.wait_for_timeout(300); ok('pronto aparece para os outros','pronto!' in texto(B)); A.click(SB('pronto:0')); A.wait_for_timeout(300); ok('dá para voltar atrás','pronto!' not in texto(B))
    # Primeira corrida, a quatro
    prontos(P); A.wait_for_timeout(1500); ok('antes da largada: ninguém anda',ev(A,"rab.game.passos")==0,ev(A,"rab.game.passos")); quando(A,"rab.game.passos>600"); x=[ev(p,"[rab.game.passos,performance.timeOrigin+performance.now()]") for p in P]; t=[a-(q-x[0][1])*.12 for a,q in x]; ok('todos no mesmo instante da corrida (até 0,15 s)',max(t)-min(t)<18,t); ok('cada um vê os outros três',[ev(p,"__R.viu") for p in P]==[3]*4,[ev(p,"__R.viu") for p in P])
    A.screenshot(path='sala_corrida.png'); D.screenshot(path='sala_corrida_568.png'); print('    ',A.inner_text('#placar-v').replace('\n',' ')); ok('papelzinho com a posição e os quatro nomes',re.match(r'\dº\s*de 4',A.inner_text('#placar-v')) is not None and all(n+S in A.inner_text('#placar-v') for n in N[1:]),A.inner_text('#placar-v')); m=ev(D,FORA_S); ok('o papelzinho cabe em 568×320',not m,m)
    A.click('#pause'); A.wait_for_selector('.sai-sala'); n0=ev(A,"rab.game.passos"); A.wait_for_timeout(400); ok('a pausa não para a corrida: pergunta se quer largar',ev(A,"rab.game.passos")>n0+20); telas(A,'largar'); A.click(SB('fica')); A.wait_for_timeout(200); ok('continuar fecha a pergunta',not A.query_selector('.tela:not(.sai) .sai-sala') and ev(A,"rab.mode")=='play')
    fim(P); T=[tabela(p) for p in P]; ok('a mesma classificação nos quatro aparelhos',all(x==T[0] and len(x)==4 for x in T),T); print('     ',T[0]); telas(A,'fim')
    dif=[k for p,s in zip(P,antes) for k,v in guarda(p).items() if v!=s.get(k)]; ok('nada no jogo salvo mudou: nem moeda, nem XP, nem recorde',not dif,dif)
    # Revanche: B larga no meio; C perde a internet por 3 s
    prontos(P); ok('revanche na mesma sala',cod is not None and ev(A,"rab.ui.salas.l.codigo")==c); quando(B,"rab.game.passos>500"); B.keyboard.press('Escape'); B.wait_for_selector('.sai-sala'); B.click(SB('larga')); B.wait_for_selector('.tela:not(.sai) .salas .rank'); ok('largar: espera os outros na tela da sala','Esperando' in texto(B),texto(B)); B.wait_for_timeout(900); telas(B,'espera')
    ev(C,"rab.ui.salas.l.sala.connection.close(4010)"); quando(C,"/reconectando/.test(document.querySelector('#placar-v').innerText)",5000); ok('queda no meio: avisa e o jogo continua',ev(C,"rab.mode")=='play'); quando(C,"!/reconectando/.test(document.querySelector('#placar-v').innerText)",15000); ok('volta sozinho',True)
    fim(P); T=[tabela(p) for p in P]; ok('classificação igual depois da queda e da desistência',all(x==T[0] for x in T) and any('saiu' in l[2] for l in T[0]) and T[0][-1][1]=='Beto_'+S,T[0])
    # O anfitrião recarrega a página; a sala passa adiante
    A.reload(); sobe(A); fecha(A); gira(A); quando(B,"!/Beto.*anfitrião/.test('')&&document.querySelector('.tela:not(.sai) .salas')!==null"); [p.click(SB('sala')) for p in (B,C,D)]; quando(B,"[...document.querySelectorAll('.cadeiras small')].filter(s=>s.textContent==='anfitrião').length===1"); ev(A,"c=>{location.hash='sala='+c}",c); A.wait_for_selector('.cadeiras',timeout=15000); quando(B,"document.querySelectorAll('.cadeiras li:not(.vaga)').length===4"); A.wait_for_timeout(500); ok('anfitriã recarregou: volta pelo convite, sem lugar repetido',sorted(nomes(A))==sorted(n+S for n in N),nomes(A)); dono=[p for p in P if p.query_selector(SB('fase:1'))]; ok('a sala continua com um anfitrião só',len(dono)==1,len(dono))
    # Sobrevivência: três caem, um segue; processador 6 vezes mais lento para D
    dono[0].click(SB('modo:sobrevivencia')); quando(D,"/Pista sorteada/.test(document.querySelector('.tela:not(.sai)').innerText)"); cd=D.context.new_cdp_session(D); cd.send('Emulation.setCPUThrottlingRate',dict(rate=6)); prontos(P); ev(D,"__R.js.length=__R.q.length=0"); quando(A,"rab.game.passos>1700"); q=lambda v,k:sorted(v)[int(len(v)*k)]; m=ev(D,"__R"); m['js'].sort(); print(f"aparelho 6 vezes mais lento, 568×320, quatro na pista: conta do quadro mediana {q(m['js'],.5):.1f} ms, 95% {q(m['js'],.95):.1f} ms; entre quadros 95% {q(m['q'],.95):.0f} ms ({len(m['js'])} quadros)"); A.screenshot(path='sala_sobrevive.png')
    x=[ev(p,"[rab.game.passos,performance.timeOrigin+performance.now()]") for p in (A,D)]; ok('o aparelho lento acompanha o relógio (até 0,3 s)',abs(x[0][0]-(x[1][0]-(x[1][1]-x[0][1])*.12))<36,x); cd.send('Emulation.setCPUThrottlingRate',dict(rate=1))
    for p in P[1:]: ev(p,"__R.joga=false")
    quando(A,"rab.mode!=='play'",90000); fim(P); T=[tabela(p) for p in P]; ok('sobrevivência: a mesma classificação para todos, e vence quem foi mais longe',all(x==T[0] for x in T) and T[0][0][1]=='Ana_'+S,T); print('     ',T[0]); ok('vencedora avisada','Você venceu' in texto(A),texto(A)); D.screenshot(path='sala_fim_sobrevive.png')
    # Sair
    A.click(SB('sai')); A.wait_for_selector('.menu'); quando(B,"rab.ui.salas.l.gente.length===3"); ok('sair devolve ao menu e libera o lugar',True); A.wait_for_timeout(400); A.click('[data-a=continuar]'); quando(A,"rab.mode==='play'||rab.mode==='cena'")
    if ev(A,"rab.mode")=='cena': A.wait_for_timeout(1500); A.get_by_text('Pular',exact=True).click(); quando(A,"rab.mode==='play'") # o Caderno 4 abre com uma cena da história
    ok('mostrou a história e largou a fase',True); A.wait_for_timeout(1500); ok('depois da sala, a campanha corre normal',ev(A,"rab.game.passos")>60 and not ev(A,"rab.view.vivos.length") and A.is_hidden('#placar-v')); A.keyboard.press('Escape'); A.wait_for_timeout(300); ok('e a pausa volta a pausar',ev(A,"rab.mode")=='pause',ev(A,"rab.mode"))
    E=[x for p in P for x in erros(p)]; ok('nenhum erro nas páginas',not E,E[:5]); b.close()
print(f'{sum(R)} de {len(R)}'); raise SystemExit(0 if all(R) else 1)
