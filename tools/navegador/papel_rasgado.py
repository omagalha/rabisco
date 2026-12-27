# Papel rasgado, regra 2: gravação, link e marca feitos na v0.27.1 abrem aqui; a derrota, o laudo e o treino; e a versão antiga reabre o jogo salvo
from b26 import *
from c1 import *
from ec3 import fecha
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else str(x)[:700],flush=True)
def sl(p): return ev(p,"JSON.parse(localStorage['rabisco.saves']).slots.find(Boolean)")
def save():
    f={f'caderno-{i//5+1}-fase-0{i%5+1}':dict(rev=1,pontos=5000,precisao=90,tempo=60.0,pct=100,combo=20,estrelas=3,desafios=[],partidas=4,vitorias=2) for i in range(24)}; f.pop('caderno-5-fase-01'); return dados({**velho(),'fases':f})
# joga a fase inteira; deixa passar sem gesto o obstáculo de número "pula" (contando só os que estão em cima de papel)
JOGA="""(pula)=>{const g=rab.game,d=rab.view.draw;rab.view.draw=()=>{};let n=0,q=null,k=-1;while(rab.mode==='play'&&!g.over&&n++<60000){const o=g.p.nextObs();if(o&&o!==q){q=o;if(g.level.floors.some(f=>f.papel&&f.x0<=o.x0&&f.x1>=o.x1))k++;q.__k=k}if(o&&pula>=0&&o.__k===pula&&g.level.floors.some(f=>f.papel&&f.x0<=o.x0&&f.x1>=o.x1))rab.tick(1/120);else __p2()}rab.view.draw=d;return [g.over,g.errors,g.score,g.motivo]}"""
def pula(p): # espera a corrida começar, passando pela cena se houver
    for _ in range(50):
        if ev(p,"rab.mode")=='play': return
        ev(p,"document.querySelector('#cena .pula')?.click()"); p.wait_for_timeout(100)
    raise SystemExit('não começou: '+str(ev(p,"[rab.mode,rab.ui.screen,rab.fase.id]")))
def joga(p,qual=-1):
    pula(p); ev(p,BOT3); r=ev(p,JOGA,qual); ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<4000)rab.tick(1/60);rab.view.draw=d}"); p.wait_for_timeout(900); return r
LE="""async()=>{const o=[];for(const d of await indexedDB.databases()){const D=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});for(const s of D.objectStoreNames){const t=D.transaction(s).objectStore(s),K=await new Promise(r=>{t.getAllKeys().onsuccess=e=>r(e.target.result)}),V=await new Promise(r=>{D.transaction(s).objectStore(s).getAll().onsuccess=e=>r(e.target.result)});o.push([d.name,s,K,V.map(v=>JSON.stringify(v,(k,x)=>x instanceof Uint8Array?{__u8:[...x]}:x instanceof ArrayBuffer?{__ab:[...new Uint8Array(x)]}:x))])}}return o}"""
POE="""async(L)=>{const re=(k,x)=>x&&x.__u8?new Uint8Array(x.__u8):x&&x.__ab?new Uint8Array(x.__ab).buffer:x;for(const [n,s,K,V] of L){const D=await new Promise(r=>{const q=indexedDB.open(n);q.onsuccess=()=>r(q.result)});if(!D.objectStoreNames.contains(s))continue;const t=D.transaction(s,'readwrite').objectStore(s);K.forEach((k,i)=>t.keyPath?t.put(JSON.parse(V[i],re)):t.put(JSON.parse(V[i],re),k));await new Promise(r=>{t.transaction.oncomplete=r})}}"""
F1='caderno-5-fase-01'
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=ctx(b,save(),porta=4327); fecha(p); venceu=None
    for k in range(12): # na regra antiga dá para errar em cima do papel e ainda chegar
        fase(p,5,1); r=joga(p,k); venceu=r if r[0]=='win' and r[1] else None
        if venceu: break
    ok('v0.27.1: errou em cima do papel e ainda venceu',venceu,r); m=ev(p,"rab.estante.fichas.at(-1).meta"); ok('gravada com a física 1',m['fisica']==1 and m['fase']==F1,m); id_=m['id']; velha=sl(p); link=ev(p,"async(id)=>{await rab.ui.abreEnvio(id);return rab.ui.envio?.e.codigo}",id_); ok('e virou link',bool(link)); db=ev(p,LE); p.context.close()
    p=ctx(b,dados(velha)); fecha(p); ev(p,POE,db); p.reload(); sobe(p); fecha(p); antes=sl(p); q=antes['fases'][F1]; ok('marca, estrelas e carteira iguais ao abrir',q==velha['fases'][F1] and antes['economia']['saldo']==velha['economia']['saldo'],q)
    ev(p,"id=>rab.assiste(id)",id_); p.wait_for_function("rab.mode==='replay'",timeout=20000); r=ev(p,"()=>{const v=rab.visor;let n=0;while(v.passo<v.c.meta.passos&&n++<200000)v.r.avanca(1/60);return [v.fiel,v.jogo.score,v.c.meta.r.pontos,v.jogo.over,v.jogo.level.regra]}"); ok('replay antigo: refeito ponto por ponto com a regra dele',r[0] and r[1]==r[2] and r[3]=='win' and r[4]==1,r); p.click('[data-v=sai]'); p.wait_for_timeout(400)
    ev(p,"c=>rab.ui.recebe('desafio='+c)",link); p.wait_for_selector('.confronto',timeout=20000); t=p.inner_text('.confronto'); p.screenshot(path='papel-desafio-antigo.png'); print('    ',t.replace('\n',' ')[:260]); p.click('[data-a=aceita]'); p.wait_for_function("rab.mode==='play'",timeout=15000); ok('desafio antigo corre com a regra daquele dia',ev(p,"rab.game.level.regra===1&&!!rab.disputa")); r=joga(p); s=sl(p); ok('e não mexe na marca da fase, que hoje tem outra regra',r[0]=='win' and s['fases'][F1]==antes['fases'][F1],(r,s['fases'][F1]))
    # a regra nova
    fase(p,5,1); ok('jogando agora: regra 2',ev(p,"rab.game.level.regra")==2); r=joga(p,1); ok('um erro em cima do papel: queda, com o motivo certo',r[0]=='fell' and r[1]==1 and 'papel' in r[3],r); t=p.inner_text('.fim'); ok('a tela da derrota explica','Um erro em cima do papel, e ele rasgou' in t,t); p.screenshot(path='papel-derrota.png'); m=ev(p,"rab.estante.fichas.at(-1).meta"); ok('gravada com a física 2',m['fisica']==2,m)
    s=sl(p); q=s['fases'][F1]; ok('a marca antiga fica guardada com a versão dela',q['pontos']==velha['fases'][F1]['pontos'] and q['porRegra']['1']['pontos']==velha['fases'][F1]['pontos'] and q['estrelas']==velha['fases'][F1]['estrelas'],q)
    x0=(s['economia']['ganho'],s['economia']['xp'],s['fases'][F1]); B=p.query_selector('.fim [data-a^=treina]'); ok('botão de treinar o erro',bool(B)); B.click(); p.wait_for_timeout(1200); ok('treino na mesma folha, com a mesma regra',ev(p,"[rab.mode,rab.game.level.regra]")==['play',2],ev(p,"[rab.mode,rab.game.level.regra,rab.game.over]"))
    ev(p,BOT3); ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&!rab.game.over&&n++<6000){const o=rab.game.p.nextObs();if(o&&rab.game.level.floors.some(f=>f.papel&&f.x0<=o.x0&&f.x1>=o.x1))rab.tick(1/120);else __p2()}rab.view.draw=d}"); ok('errar no treino também derruba',ev(p,"rab.game.over")=='fell',ev(p,"[rab.game.over,rab.game.errors,rab.mode]")); ev(p,"()=>{for(let i=0;i<400;i++)rab.tick(1/60)}"); p.wait_for_timeout(500); s=sl(p); ok('e o treino recomeça ou espera, sem travar, sem prêmio nem marca',(s['economia']['ganho'],s['economia']['xp'],s['fases'][F1])==x0,ev(p,"[rab.mode,rab.ui.screen]")); print('     depois do treino:',ev(p,"[rab.mode,rab.ui.screen]")); p.screenshot(path='papel-treino.png')
    ok('sem erros na página',not p.errs,p.errs); fim=sl(p); p.context.close()
    # telas pequenas e movimento reduzido
    p=ctx(b,dados(fim),w=568,h=320); fecha(p); fase(p,5,1); pula(p); ev(p,BOT3); ate(p,'p.x>560'); foto(p).save('papel-568.png'); p.context.close()
    # a versão anterior reabre o jogo salvo por esta
    p=ctx(b,dados(fim),porta=4327); fecha(p); fase(p,5,1); r=joga(p); s=sl(p); ok('a v0.27.1 abre o jogo novo e vence a fase',r[0]=='win' and s['fases'][F1]['vitorias']==fim['fases'][F1]['vitorias']+1 and not p.errs,(r,p.errs)); ok('e não perde o que não conhece',s['fases'][F1].get('porRegra',{}).get('1')==fim['fases'][F1]['porRegra']['1'],s['fases'][F1]); p.context.close(); b.close()
print(sum(R),'de',len(R)); sys.exit(0 if all(R) else 1)
