from lib24 import *
from g1b import espera
from t25x import RAP,CAI,limpo
import json,subprocess,copy,os
def slot(p): return ev(p,"(()=>{const k=location.search.includes('data=')?'rabisco.teste':'rabisco.saves',s=JSON.parse(localStorage[k]);return s.slots[s.active]})()")
rc=lambda p,t:ev(p,"t=>rab.recebe(t)",t)
def fila(p): ev(p,"async()=>{await rab.estante.vez;await rab.recebidas.vez}")
def envia(p,sel): p.click(sel); p.wait_for_selector('.envia'); return ev(p,"rab.ui.envio.e.codigo"),ev(p,"rab.ui.envio.e")
def abre(p,c): ev(p,"c=>rab.ui.recebe('oi! desafio='+c+' vem')",c); p.wait_for_selector('.confronto',timeout=20000); p.wait_for_timeout(250)
def aceita(p): p.click('[data-a=aceita]'); espera(p,"rab.mode==='play'&&!!rab.disputa",20000)
def fim(p,js=RAP):
    if js==RAP: ev(p,BOT)
    ev(p,js); modo(p,'end',15000); p.wait_for_timeout(300); fila(p)
def menu(p):
    ev(p,"rab.ui.hk.quit()"); p.wait_for_timeout(250); fecha(p)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    A=sv(15); p=ctx(b,A); fecha(p); abrefase(p,1,2); fim(p); s0=slot(p); c,e=envia(p,'.fim [data-a=desafia]'); ok('fase cabe num link curto',e['cabe'] and len(e['link'])<700,len(e['link'])); ok('mandar não muda o jogo salvo',slot(p)==s0); p.click('[data-a="vale:pontos"]'); ok('dá para escolher o que vale',ev(p,"rab.ui.envio.e.texto").find('pontos')>0); cp=ev(p,"rab.ui.envio.e.codigo"); p.click('[data-a="vale:tempo"]')
    with p.expect_download() as dl: p.click('[data-a=salva]')
    arq='duelo.txt'; dl.value.save_as(arq); ok('arquivo com nome claro',dl.value.suggested_filename=='duelo-rabisco-caderno-1-fase-02.txt',dl.value.suggested_filename); p.click('[data-a=enviar-sai]'); p.wait_for_timeout(200); ok('voltar leva de novo ao resultado',p.query_selector('.fim') is not None)
    # quem recebe, com fase aberta
    q=ctx(b,A); fecha(q); z0=slot(q); ok('desafio bom é aceito',rc(q,c)==''); ok('conferir não muda nada',slot(q)==z0); abre(q,c); t=q.inner_text('.confronto'); ok('confronto mostra os dois, tempo e pontos','Você' in t and 'Rabisco' in t and 'Fase 1-2' in t and t.count('Tempo')==2 and t.count('Pontos')==2,t); ok('abrir o confronto não muda nada',slot(q)==z0)
    aceita(q); fim(q); t=q.inner_text('.fim'); ok('resultado do duelo completo',all(k in t for k in ('Tempo','Pontos','Precisão','Combo','Revanche','Responder','Rabisco')),t); z1=slot(q); n=ctx(b,A); fecha(n); abrefase(n,1,2); fim(n); nn=slot(n)
    lim=lambda s:json.dumps({k:s[k] for k in ('fases','runs','record','combo','pct')},sort_keys=True); pag=lambda s:(s['economia']['saldo'],s['economia']['xp'],len(s['economia']['historico'])); ok('em fase aberta vale como corrida normal: mesmas marcas',lim(z1)==lim(nn),(lim(z1),lim(nn))); ok('e o mesmo Grafite e XP, nem mais nem menos',pag(z1)==pag(nn),(pag(z1),pag(nn))); n.context.close()
    r0=slot(q)['runs']; q.click('[data-a=revanche]'); espera(q,"rab.mode==='play'&&!!rab.disputa"); ok('revanche contra o mesmo adversário',ev(q,"rab.disputa.c.meta.id")==ev(q,"rab.desafio.c.meta.id")); fim(q,CAI); t=q.inner_text('.fim'); ok('perder diz que perdeu','Duelo perdido' in t and 'não chegou' in t,t); ok('quem não chegou não tem o que responder',not q.query_selector('footer [data-a=desafia]'))
    q.keyboard.press('ArrowUp'); q.wait_for_timeout(900); 
    if ev(q,"rab.mode")!='play': ev(q,"rab.ui.again()"); q.wait_for_timeout(600)
    ok('deslizar para cima é revanche',ev(q,"rab.mode==='play'&&!!rab.disputa")); ev(q,BOT); ev(q,"()=>{for(let i=0;i<400;i++)__passo()}")
    ev(q,"c=>{location.hash='desafio='+c}",cp); q.wait_for_timeout(300); ok('link que chega no meio da corrida espera',ev(q,"rab.mode")=='play'); ev(q,RAP); modo(q,'end'); fila(q); menu(q); q.wait_for_selector('.confronto',timeout=9000); ok('e abre quando a pessoa volta ao menu','mais pontos' in q.inner_text('.confronto') and ev(q,"location.hash")=='')
    aceita(q); fim(q); ok('duelo por pontos',ev(q,"rab.ui.screen")!='' and 'Pontos' in q.inner_text('.fim tr.forte'),q.inner_text('.fim')); ok('sem erros',not q.errs,q.errs)
    c2,_=envia(q,'footer [data-a=desafia]'); ok('a resposta é um desafio válido',rc(q,c2)==''); ok('responder manda a corrida de quem jogou',c2!=c); menu(q)
    # adulterados
    V=json.loads(subprocess.run(['node',os.path.join(os.environ['RABISCO_RAIZ'],'tools','navegador','apoio','adultera.mjs'),c],capture_output=True,encoding='utf-8',check=True).stdout); z=slot(q)
    for k,quer in dict(pontos='alterado',tempo='alterado',combo='alterado',fim='alterado',semgesto='alterado',bit='alterado',fisica='outra versão',pista='outra versão',outrafase='outra versão',fase='Não consegui',versao='outra versão',meio='',dia0='',dia99='',diav='',sem='').items(): m=rc(q,V[k]); ok(f'recusa: {k} → {m}',m and quer in m,m)
    for t in ('','olá','https://exemplo.com','desafio='+'A'*50,'desafio='+'A'*70000,'x'*300000,'desafio=UkQB'+'_'*300,'<img src=x onerror=alert(1)>'): m=rc(q,t); ok(f'texto qualquer: {t[:20]!r} → {m}',m!='')
    ok('nada disso mexeu no jogo salvo',slot(q)==z); abre(q,V['skin']); ok('aparência desconhecida vira um rabisco comum',ev(q,"()=>{for(let i=0;i<20;i++)rab.tick(1/60);return 1}")==1 and not q.errs,q.errs); aceita(q); ev(q,BOT); ev(q,"()=>{for(let i=0;i<300;i++)__passo()}"); ok('e corre sem erro',not q.errs,q.errs); fim(q); menu(q)
    for k in V['dozes']: abre(q,k); aceita(q); menu(q)
    fila(q); L=ev(q,"rab.recebidas.fichas.map(f=>f.id)"); ok('ficam os dez últimos',len(L)==10 and L[-1]=='n11',L); ok('minhas corridas não se misturam',all(not i.startswith('n') for i in ev(q,"rab.estante.fichas.map(f=>f.id)")))
    q.reload(); sobe(q); fecha(q); q.click('[data-a=perfil]'); q.wait_for_timeout(400); q.click('[data-a="perfil-aba:corridas"]'); q.click('[data-a="perfil-filtro:duelos"]'); q.wait_for_timeout(200); ok('lista continua depois de recarregar',len(q.query_selector_all('.corridas li'))==10); q.click('.corridas .ver-c'); q.wait_for_selector('.confronto',timeout=9000); ok('abre o duelo guardado',True); q.click('[data-a=home]'); q.wait_for_timeout(200)
    q.click('[data-a=perfil]'); q.wait_for_timeout(400); q.click('[data-a="perfil-aba:corridas"]'); q.click('[data-a="perfil-filtro:duelos"]'); q.click('.corridas .lixo'); q.wait_for_timeout(100); ok('excluir pede confirmação',len(q.query_selector_all('.corridas li'))==10); q.click('.corridas .lixo'); q.wait_for_timeout(200); ok('e exclui só esse',len(q.query_selector_all('.corridas li'))==9)
    q.click('[data-a=receber]'); q.fill('.codigo',open(arq).read()); q.click('[data-a=abrir-texto]'); q.wait_for_selector('.confronto',timeout=9000); ok('colar a mensagem inteira no campo',True); q.click('[data-a=home]'); ev(q,"rab.ui.show('receber')")
    with q.expect_file_chooser() as fc: q.click('[data-a=abrir-arquivo]')
    fc.value.set_files(arq); q.wait_for_selector('.confronto',timeout=9000); ok('abrir o arquivo',True); ev(q,"rab.ui.show('receber')")
    with q.expect_file_chooser() as fc: q.click('[data-a=abrir-arquivo]')
    open('g.txt','w').write('x'*90000); fc.value.set_files('g.txt'); q.wait_for_timeout(300); ok('arquivo grande é recusado','grande demais' in q.inner_text('.recebe'))
    q.context.grant_permissions(['clipboard-read','clipboard-write']); ev(q,"t=>navigator.clipboard.writeText(t)",e['link']); q.click('[data-a=colar]'); q.wait_for_selector('.confronto',timeout=9000); ok('botão Colar',True); ok('sem erros',not q.errs,q.errs); q.context.close()
    # jogador novo e fase trancada
    q=ctx(b,None,q='?test=1#desafio='+V['dozes'][0]); q.wait_for_selector('.confronto',timeout=9000); ok('jogador novo: o link abre o confronto','trancada' in q.inner_text('.confronto') and ev(q,"location.hash")==''); aceita(q); ok('e as dicas aparecem na primeira corrida',ev(q,'rab.game.hints')); a=slot(q); fim(q); d=slot(q); ok('fase trancada: nada conta',{k:v for k,v in a.items()}==d or lim(a)==lim(d) and a.get('economia')==d.get('economia') and a.get('conquistas')==d.get('conquistas') and a.get('desafios')==d.get('desafios'),[k for k in d if a.get(k)!=d[k]]); ok('quem nunca jogou aprende ali, e só uma vez',not a.get('tut') and ev(q,'rab.game.tutDone')==bool(d.get('tut')),(a.get('tut'),d.get('tut'))); ok('avisa, e não grava nem oferece responder','Não conta' in q.inner_text('.fim') and not q.query_selector('footer [data-a=desafia]') and ev(q,"rab.estante.fichas.length")==0); q.click('[data-a=revanche]'); espera(q,"rab.mode==='play'&&!!rab.disputa"); fim(q); menu(q); ev(q,"rab.ui.hk.semFim()"); q.wait_for_timeout(400); fim(q,CAI); ok('corrida normal depois do duelo não herda o adversário','Revanche' not in q.inner_text('.fim') and 'uelo' not in q.inner_text('.fim')); menu(q); ok('menu depois',ev(q,"rab.ui.screen")=='home',ev(q,"rab.ui.screen")); ok('sem erros',not q.errs,q.errs); q.context.close()
    # três jogos
    B=copy.deepcopy(A); B['slots'][1]=copy.deepcopy(A['slots'][0]); B['slots'][1]['id']=2 if 'id' in B['slots'][1] else None; 
    if B['slots'][1]['id'] is None: del B['slots'][1]['id']
    q=ctx(b,B); fecha(q); abre(q,c); aceita(q); menu(q); fila(q); u=ls(q)['slots'][1]; q.click('[data-a=carregar]'); q.wait_for_timeout(200); q.click('[data-a="slot:1"]'); q.wait_for_timeout(500); fila(q); ok('cada jogo salvo tem os seus duelos',ev(q,"rab.recebidas.fichas.length")==0,ev(q,"rab.recebidas.fichas.length")); w=ls(q); ok('o outro jogo ficou como estava',w['slots'][1]['fases']==u['fases']); q.context.close()
    # corrida do dia
    q=ctx(b,A,q='?test=1&data=2026-12-20'); fecha(q); ev(q,"()=>{rab.ui.que='dia'}"); ev(q,"rab.ui.hk.dia?rab.ui.hk.dia():0"); 
    if ev(q,"rab.mode")!='play': ev(q,"rab.ui.act&&rab.ui.act('correr-dia')"); q.wait_for_timeout(400)
    print('   modo',ev(q,"rab.mode")); 
    if ev(q,"rab.mode")=='play':
        fim(q); cd,ed=envia(q,'.fim [data-a=desafia]'); q.context.close(); q=ctx(b,A,q='?test=1&data=2026-12-20'); fecha(q); abre(q,cd); ok('mesmo dia: vale como Corrida do Dia','outro dia' not in q.inner_text('.confronto')); aceita(q); fim(q); ok('conta a chegada de hoje',slot(q)['desafios']['corridas']['2026-12-20']['chegadas']==1); q.context.close()
        q=ctx(b,A,q='?test=1&data=2026-12-22'); fecha(q); abre(q,cd); ok('outro dia avisa','outro dia' in q.inner_text('.confronto')); aceita(q); a=slot(q); fim(q); d=slot(q); ok('e não conta',a.get('desafios')==d.get('desafios') and a['economia']==d['economia'],0); ok('sem erros',not q.errs,q.errs); q.context.close()
        q=ctx(b,A,q='?test=1&data=2026-12-19'); fecha(q); ok('dia que ainda não chegou é recusado',rc(q,cd)!=''); q.context.close()
    # sem fim
    ev(p,"rab.ui.show('home')"); menu(p); ev(p,"rab.ui.hk.semFim?rab.ui.hk.semFim():0"); p.wait_for_timeout(400); print('   modo',ev(p,"rab.mode")); 
    if ev(p,"rab.mode")=='play':
        ev(p,RAPIDO,600); ev(p,FIMR); modo(p,'end'); p.wait_for_timeout(500); fila(p); ci,ei=envia(p,'.fim [data-a=desafia]'); print('   600 m:',len(ci)); ok('texto do sem fim','Sem Última Página' in ei['texto'],ei['texto']); q=ctx(b,A); fecha(q); abre(q,ci); a=slot(q); t=q.inner_text('.confronto'); ok('sem fim: vence quem for mais longe','mais longe' in t and 'Distância' in t,t); aceita(q); fim(q,CAI); d=slot(q); ok('pista repetida não mexe no recorde de distância',(a.get('semFim') or {}).get('distancia',0)==(d.get('semFim') or {}).get('distancia',0)); ok('resultado por distância','Distância' in q.inner_text('.fim .duelo')); ok('sem erros',not q.errs,q.errs)
    ok('sem erros no fim',not p.errs,p.errs); b.close()
print(sum(R),'de',len(R))
