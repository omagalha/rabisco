# Recuperação: jogo salvo estragado, atualização do jogo, cópias de visitante, nuvem estragada, duas abas, aparelho cheio
from conta_apoio import *
K='rabisco.saves'
def cru(p,k,v): ev(p,"([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v)",[k,v])
def reabre(p): p.reload(); sobe(p); fecha(p)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    # Sem conta
    v=nova(b,dados(velho(7),velho(3),None)); reabre(v); A=jogos(v); t=ev(v,"localStorage['rabisco.saves']"); cru(v,K,t[:len(t)//2]); reabre(v); d=jogos(v); ok('arquivo cortado: volta da cópia, inteiro',[limpo(s) for s in d['slots']]==[limpo(s) for s in A['slots']],0); ok('e o menu conta o que houve','recuperado da cópia' in v.inner_text('.versao'),v.inner_text('.versao')); foto(v).save('resgate_menu.png'); q=json.loads(ev(v,"localStorage['rabisco.saves.ruins']")); ok('o original estragado ficou guardado',q[-1]['texto']==t[:len(t)//2]); reabre(v); ok('na abertura seguinte o aviso some','recuperado' not in v.inner_text('.versao'))
    d=jogos(v); d['slots'][1]['fases']='xx'; d['slots'][0]['runs']+=5; cru(v,K,json.dumps(d)); reabre(v); e=jogos(v); ok('um jogo estragado não derruba os outros: só ele volta da cópia',e['slots'][0]['runs']==d['slots'][0]['runs'] and e['slots'][1]['runs']==A['slots'][1]['runs'],0)
    d=jogos(v); d['slots'][1]=5; cru(v,K,json.dumps(d)); cru(v,K+'.copia',None); reabre(v); e=jogos(v); ok('sem cópia: o lugar fica vazio, o resto abre, e ele é avisado',e['slots'][1] is None and e['slots'][0] and 'original ficou guardado' in v.inner_text('.versao'),v.inner_text('.versao'))
    # Atualização do jogo: a foto da versão anterior
    A=jogos(v); cru(v,K+'.versao',json.dumps(dict(para='0.0.1',quando=1,dados=dict(A,slots=[None]*3)))); reabre(v); f=json.loads(ev(v,"localStorage['rabisco.saves.versao']")); ok('na primeira vez de cada versão, fotografa os jogos',f['para']!='0.0.1' and f['dados']['slots'][0]['runs']==A['slots'][0]['runs']); g0=ativo(v)['economia']['saldo']; muda(v,g=500); f2=json.loads(ev(v,"localStorage['rabisco.saves.versao']")); ok('e não fotografa de novo na mesma versão',f2==f)
    meu(v); v.click('[data-a="perfil-aba:conta"]'); v.wait_for_selector('.conta'); toca(v,'copias'); ok('visitante também vê as cópias, sem conta','Antes de atualizar, Jogo 1' in texto(v),texto(v)); toca(v,'foto'); t=texto(v); s0=jogos(v); ok('mostra os dois lados antes de trocar','Antes de atualizar' in t and jogos(v)==s0,t); foto(v).save('resgate_foto.png'); toca(v,'aceita'); ok('voltou inteiro, sem somar',ativo(v)['economia']['saldo']==g0 and 'nuvem' not in ativo(v),(ativo(v)['economia']['saldo'],g0)); toca(v,'copias'); toca(v,'copia:'); toca(v,'aceita'); ok('e dá para desfazer',ativo(v)['economia']['saldo']==g0+500,ativo(v)['economia']['saldo']); ok('visitante: nenhum pedido em tudo isso',not v.pedidos,v.pedidos)
    # Save antigo, com conta
    velho1=dict(v=1,active=0,slots=[dict(skin=dict(acc='cachecol',cor='vermelho',traco='caneta'),record=900,pct=100,combo=7,runs=4,tut=True),None,None]); p=nova(b,velho1); entrar(p,ANA,'Ana_'+S); toca(p,'guarda'); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; ok('jogo de versão muito antiga: migra, vincula e sobe',rev(j)==1 and la(j)['antigos'][0]['record']==900 and cam(p,'Salvamento')=='Sincronizado',texto(p)); casa(p)
    # Etiqueta da v0.28.1, sem a essência
    d=jogos(p); n=d['slots'][0]['nuvem']; [n.pop(k,None) for k in ('feito','tentou','tentouFeito')]; cru(p,K,json.dumps(d)); reabre(p); espia(p,5); ok('jogo guardado pela v0.28.1 continua sincronizado, sem reenviar',rev(j)==1 and sinal(p)=='',(rev(j),sinal(p)))
    # Nuvem estragada
    espia(p,1); sql(f"update jogos set dados=replace(dados,'\"runs\":4','\"runs\":9'), rev=rev+1, marca='abcdef0123456789' where id='{j}'"); s0=ativo(p); reabre(p); espia(p,6); ok('texto da nuvem não confere com a marca: nada é trazido, e avisa',limpo(ativo(p))==limpo(s0) and sinal(p)=='erro',(sinal(p),ativo(p)['runs'])); nuvem(p); ok('a Conta explica','estragado' in texto(p),texto(p)); toca(p,'lista'); toca(p,'ve'); ok('nem pelo botão','estragado' in texto(p) and limpo(ativo(p))==limpo(s0),texto(p)); casa(p); sql(f"delete from jogos where id='{j}'")
    # Cópia estragada
    ev(p,"(j)=>{const s=JSON.parse(localStorage['rabisco.saves']).slots[0];localStorage['rabisco.nuvem.copias']=JSON.stringify([{id:'xx',quando:5,vinculo:s.nuvem,texto:'{\"v\":3}',marca:'0000000000000000'}])}",j); reabre(p); nuvem(p); toca(p,'copias'); toca(p,'copia:'); ok('cópia estragada é recusada','estragada' in texto(p) and limpo(ativo(p))==limpo(s0),texto(p)); casa(p)
    # Duas abas
    u=nova(b,dados(velho(5),None,None)); u2=u.context.new_page(); u2.errs=[]; u2.goto(f'http://localhost:{PORTA}/?test=1'); sobe(u2); fecha(u2); r0=ativo(u)['total']['metros']; corrida(u); corrida(u); a=ativo(u); corrida(u2); c=ativo(u2); ok('duas abas: a segunda não apaga o que a primeira fez',c['total']['metros']>=a['total']['metros'] and c['economia']['xp']>=a['economia']['xp'] and len(c['desafios']['livro'])>=len(a['desafios']['livro']),(r0,a['total']['metros'],c['total']['metros']))
    # Aparelho cheio
    ev(u,"()=>{window._s=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k==='rabisco.saves'&&localStorage['rabisco.saves.versao'])throw new Error('cheio');return _s.call(this,k,v)}}"); ev(u,"rab.ui.act('carregar')"); ev(u,"rab.ui.act('slot:0')"); espia(u,.5); ok('aparelho cheio: abre mão da foto da versão anterior para gravar o jogo',ev(u,"localStorage['rabisco.saves.versao']??null") is None and ativo(u) is not None)
    for n,x in (('visitante',v),('com conta',p),('duas abas',u)): ok(f'nenhum erro na página, {n}',not erros(x),erros(x))
    b.close()
raise SystemExit(0 if all(R) else 1)
