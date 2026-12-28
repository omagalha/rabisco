# Além do Caminho (v0.31): telas, placas, as três escolhas, fragmentos, resultado, replay, largar no meio, offline e save intacto
from c1 import *
import sys
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else x,flush=True)
SV="JSON.parse(localStorage['rabisco.saves']).slots[JSON.parse(localStorage['rabisco.saves']).active]"
# joga com as escolhas pedidas; ate = condição de parada; colhe = pula para o que está no alto
JOGA="""([rota,ate,colhe])=>{const d=rab.view.draw,f=new Function('g','R','return '+ate);rab.view.draw=()=>{};let n=0;window.__feito??=new WeakMap();while(rab.mode==='play'&&n++<60000){const g=rab.game,R=g.level.rotas,p=g.p;if(f(g,R))break;if(g.over){rab.tick(1/60);continue}
 const k=R.feitas.length;if(__feito.get(g)!==k&&p.x>R.marca-330&&p.st==='run'){__feito.set(g,k);if(rota[k]&&rota[k]!=='secreto')g.swipe(rota[k]==='cima'?'up':'down')}
 if(colhe&&p.st==='run'){const o=p.nextObs(),t=o?p.timeTo(o):9;if(t>.95&&R.fragmentos.some(q=>q.t<0&&q.y>p.y+100&&q.x-p.x<p.speed*.3&&q.x>p.x))g.swipe('up')}__p2()}rab.view.draw=d;if(rab.mode==='play'){const p=rab.game.p;rab.view.snap(p.x,p.y);for(let i=0;i<24;i++)__p2()}}"""
def vai(p,rota,ate='false',colhe=False): ev(p,JOGA,[rota,ate,colhe]); p.wait_for_timeout(120)
def percurso(p,id):
    if ev(p,"rab.mode")!='menu' and ev(p,"rab.ui.screen")=='end': p.click('footer [data-a="alem"]'); p.wait_for_timeout(400)
    if ev(p,"rab.ui.screen")!='alem': ev(p,"rab.ui.show('alem')"); p.wait_for_timeout(300)
    if p.locator('.d-alem').count(): p.click('.d-alem footer [data-a="alem-ver:"]'); p.wait_for_timeout(200)
    if p.locator('[data-a="alem-aba:0"][aria-pressed=false]').count(): p.click('[data-a="alem-aba:0"]'); p.wait_for_timeout(200)
    p.click(f'[data-a="alem-ver:{id}"]'); p.wait_for_selector('.d-alem'); p.wait_for_timeout(250)
def corre(p,id): percurso(p,id); p.click(f'.d-alem [data-a="jogar:{id}"]'); p.wait_for_function("rab.mode==='play'"); p.wait_for_timeout(200)
def cabe(p,q): return ev(p,"""(q)=>{const W=innerWidth,H=innerHeight;return [...document.querySelectorAll(q)].filter(e=>e.offsetParent).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1}).map(e=>e.dataset.a??e.className)}""",q)
with sync_playwright() as pw:
    b=pw.chromium.launch(); I=[]; W,H=568,320
    p=ctx(b,sv(15),w=W,h=H); p.set_default_timeout(6000); ev(p,BOT3)
    antes=ev(p,f"JSON.stringify([{SV}.fases,{SV}.total,{SV}.record,{SV}.moedas??0,{SV}.economia??0])")
    p.click('[data-a="mundos"]') if p.locator('[data-a="mundos"]').count() else ev(p,"rab.ui.show('mundos')"); p.wait_for_timeout(500); I.append(foto(p)); ok('entrada em Seus cadernos',p.locator('.vai-alem').is_visible() and not cabe(p,'.vai-alem'),cabe(p,'.vai-alem'))
    p.click('.vai-alem'); p.wait_for_timeout(500); I.append(foto(p)); ok('três percursos',p.locator('.alem .ensaio').count()==3); ok('tudo cabe em 568x320',not cabe(p,'.alem button'),cabe(p,'.alem button'))
    ok('segredos contados sem dizer onde','4 segredos por achar' in p.inner_text('.alem') and 'secreto' not in p.inner_text('.alem').lower(),p.inner_text('.alem'))
    p.click('[data-a="alem-aba:1"]'); p.wait_for_timeout(250); I.append(foto(p)); ok('nove fragmentos por achar',p.locator('.frags .falta').count()==9)
    percurso(p,'alem-o-traco-esquecido'); I.append(foto(p)); ok('ficha cabe',not cabe(p,'.d-alem button'),cabe(p,'.d-alem button')); ok('ficha não entrega o caminho escondido',p.locator('.rotas li').count()==2)
    # A Escolha, por cima
    corre(p,'alem-a-escolha'); vai(p,['cima'],'g.p.x>R.marca-ZONA'.replace('ZONA','760')); I.append(foto(p)); vai(p,['cima'],'g.p.x>R.marca-200'); I.append(foto(p)); ok('a placa segue o gesto',ev(p,"rab.game.level.rotas.vai")=='cima')
    vai(p,['cima'],"R.feitas.length>0&&g.p.x>66*60"); I.append(foto(p)); vai(p,['cima'],"R.fragmentos.some(f=>f.x-g.p.x<330)",True); I.append(foto(p)); vai(p,['cima'],colhe=True); ok('chegou ao resultado',ev(p,"[rab.mode,rab.ui.screen,rab.game.over].join()")=='end,end,win',ev(p,"[rab.mode,rab.ui.screen,rab.game.over,rab.game.errors]")); p.wait_for_timeout(1500); I.append(foto(p)); ok('resultado cabe',not cabe(p,'.fim button'),cabe(p,'.fim button'))
    t=p.inner_text('.fim'); ok('resultado diz a rota, o fragmento e convida a outra','rota nova' in t.lower() and 'fragmento novo' in t.lower() and 'outra rota' in t.lower(),t); s=ev(p,SV); ok('guardou rota e fragmento',s['alem']['percursos']['alem-a-escolha']['rotas']['cima']['vezes']==1 and list(s['alem']['fragmentos'])==['escolha-margem'],s.get('alem'))
    ev(p,"async()=>{await rab.estante.vez}"); c=ev(p,"rab.estante.fichas.map(f=>[f.meta?.fase??f.fase,f.meta?.rota??f.rota])"); ok('a corrida foi gravada',any('alem-a-escolha' in str(x) for x in c),c)
    # de novo pela mesma rota: não repete
    p.click('footer [data-a="jogar"]'); p.wait_for_timeout(300); vai(p,['cima'],colhe=True); p.wait_for_timeout(300); s=ev(p,SV); ok('repetir não duplica',s['alem']['percursos']['alem-a-escolha']['rotas']['cima']['vezes']==2 and len(s['alem']['fragmentos'])==1 and 'fragmento novo' not in p.inner_text('.fim').lower())
    # larga no meio depois de achar
    corre(p,'alem-a-escolha'); vai(p,['baixo'],"R.achados.length>0",True); ev(p,"document.getElementById('pause').click()"); p.wait_for_timeout(300); I.append(foto(p)); ok('pausa volta aos percursos','percursos' in p.inner_text('#ui').lower(),p.inner_text('#ui')); p.click('[data-a="perguntar:sair"]'); p.wait_for_timeout(200); p.click('[data-a="mapa"]'); p.wait_for_timeout(400); ok('saiu para os percursos',ev(p,"rab.ui.screen")=='alem'); s=ev(p,SV); ok('largar no meio guarda o fragmento, e não a rota','escolha-bilhete' in s['alem']['fragmentos'] and 'baixo' not in s['alem']['percursos']['alem-a-escolha']['rotas'],s['alem'])
    # Entre as Margens: as quatro
    for i,r in enumerate((['cima','cima'],['cima','baixo'],['baixo','cima'],['baixo','baixo'])):
        corre(p,'alem-entre-as-margens')
        if i==0: vai(p,r,'R.feitas.length===1&&g.p.x>R.marca-300'); I.append(foto(p))
        vai(p,r,colhe=True); ok(f'Entre as Margens {".".join(r)}',ev(p,"[rab.game.over,rab.game.rota].join()")=='win,'+'.'.join(r),ev(p,"[rab.game.over,rab.game.rota,rab.game.errors]"))
    # O Traço Esquecido: o escondido, sem rede
    p.context.set_offline(True); corre(p,'alem-o-traco-esquecido'); vai(p,['secreto'],'R.aberto'); p.wait_for_timeout(100); I.append(foto(p)); vai(p,['secreto'],'g.p.x>R.marca-260'); I.append(foto(p)); vai(p,['secreto'],"R.fragmentos.some(f=>f.t>=0||f.x-g.p.x<300)"); I.append(foto(p)); vai(p,['secreto']); p.wait_for_timeout(1500); I.append(foto(p)); s=ev(p,SV); ok('caminho escondido, sem internet',ev(p,"rab.game.rota")=='secreto' and 'esquecido-pagina' in s['alem']['fragmentos'],ev(p,"[rab.game.over,rab.game.rota,rab.game.errors]")); p.context.set_offline(False)
    for r in ('cima','baixo'): corre(p,'alem-o-traco-esquecido'); vai(p,[r],colhe=True)
    s=ev(p,SV); ok('nove fragmentos',len(s['alem']['fragmentos'])==9,s['alem']['fragmentos']); t=json.dumps(s); ok('três peças no inventário',all(t.count(f'"{k}"')>=1 for k in ('lenco-emendado','rastro-margem','chave-papel')))
    depois=ev(p,f"JSON.stringify([{SV}.fases,{SV}.total,{SV}.record,{SV}.moedas??0,{SV}.economia??0])"); ok('campanha, totais, recorde e saldo iguais',antes==depois,(antes[:300],depois[:300]))
    p.click('footer [data-a="alem"]'); p.wait_for_timeout(400); I.append(foto(p)); p.click('[data-a="alem-aba:1"]'); p.wait_for_timeout(250); I.append(foto(p)); p.click('.frags li button >> nth=0'); p.wait_for_timeout(250); I.append(foto(p)); ok('cartão cabe',not cabe(p,'.cartao-f button,.cartao-f p'),cabe(p,'.cartao-f button,.cartao-f p')); p.click('.cartao-f footer button'); percurso(p,'alem-o-traco-esquecido'); I.append(foto(p)); ok('agora a ficha mostra o terceiro',p.locator('.rotas li').count()==3)
    # replay de uma gravação daqui
    r=ev(p,"""async()=>{await rab.estante.vez;return rab.estante.fichas.length}"""); ok('gravações na estante',r>0,r)
    v=ev(p,"""async()=>{const L=rab.estante.fichas.filter(f=>f.meta.fase?.startsWith('alem-')).map(f=>f.id),r=[];for(const id of L){const c=await rab.estante.le(id);await rab.assiste(id);const v=rab.visor,d=rab.view.draw;rab.view.draw=()=>{};const anda=()=>{for(let i=0;i<9000&&v.passo<c.meta.passos;i++)rab.tick(1/60)};anda();const um=[v.fiel,v.jogo.rota===c.meta.rota,v.jogo.score===c.meta.r.pontos];rab.view.draw=d;v.faz('sai');r.push([c.meta.fase,c.meta.rota,um.every(Boolean)])}return r}"""); ok('todas as gravações daqui reproduzem fiéis, pela mesma rota',len(v)>=3 and all(x[2] for x in v),v); print('   ',v)
    ev(p,"async()=>{const f=rab.estante.fichas.filter(f=>f.meta.fase==='alem-entre-as-margens').at(-1)??rab.estante.fichas.find(f=>f.meta.fase?.startsWith('alem-'));await rab.assiste(f.id);for(let i=0;i<60*27;i++)rab.tick(1/60)}"); p.wait_for_timeout(200); q=ev(p,"[rab.visor.jogo.rota,rab.visor.passo]"); [p.click('[data-v=volta]') for _ in range(4)]; ev(p,"()=>{for(let i=0;i<4;i++)rab.tick(1/60)}"); z=ev(p,"[rab.visor.passo,rab.visor.fiel]"); I.append(foto(p)); ev(p,"()=>{for(let i=0;i<60*20;i++)rab.tick(1/60)}"); ok('voltar no replay desfaz e refaz a escolha',z[0]<q[1]-2000 and z[1] and ev(p,"rab.visor.fiel") and ev(p,"rab.visor.jogo.rota").startswith(q[0]),(q,z)); p.click('[data-v=sai]'); p.wait_for_timeout(300)
    ok('sem erros na página',not [e for e in p.errs if 'ERR_INTERNET' not in e],p.errs)
    s=ev(p,"localStorage['rabisco.saves']"); p.reload(); p.wait_for_function("window.rab"); p.wait_for_timeout(700); ok('continua lá depois de recarregar',len(ev(p,SV)['alem']['fragmentos'])==9)
    p.context.close()
    for w,h in ((844,390),(390,844),(1180,820)):
        p=ctx(b,sv(15),w=w,h=h); ev(p,BOT3); ev(p,"rab.ui.show('alem')"); p.wait_for_timeout(400); I.append(foto(p)); corre(p,'alem-o-traco-esquecido'); vai(p,['baixo'],'g.p.x>R.marca-300'); I.append(foto(p)); ok(f'{w}x{h} sem erros',not p.errs,p.errs); p.context.close()
    J=[]
    for m in I:
        if m.height>m.width: m=m.rotate(90,expand=True)
        m=m.convert('RGB').resize((W,round(W*m.height/m.width))); k=Image.new('RGB',(W,400)); k.paste(m,(0,0)); J.append(k)
    folha_(J[:12],3,'alem1.png'); folha_(J[12:],3,'alem2.png'); print(f'{sum(R)}/{len(R)}'); b.close()
