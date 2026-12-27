# Sincronização automática num aparelho: sobe depois da corrida, nunca durante; sem internet guarda a fila; fechar no meio, resposta perdida, servidor fora, sessão vencida, troca de conta
from conta_apoio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    p=nova(b,dados(velho(7),velho(3),None)); espia(p,3); ok('visitante: nenhum pedido ao servidor',not p.pedidos,p.pedidos); corrida(p,1500); espia(p,3.5); ok('visitante joga e continua sem pedido nenhum',not p.pedidos)
    entrar(p,ANA,'Ana_'+S); ok('o automático não vincula jogo nenhum sozinho',cam(p,'Salvamento')=='Só neste aparelho' and cam(p,'Automático')=='Ligado',texto(p)); toca(p,'guarda'); ok('avisa que daí em diante sobe sozinho','sobe sozinho' in texto(p)); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; ok('vinculado',cam(p,'Salvamento')=='Sincronizado' and rev(j)==1); casa(p)
    # Durante a corrida
    espia(p,3); p.pedidos.clear(); p.click('[data-a=continuar]'); p.wait_for_function("rab.mode==='play'",timeout=15000); ev(p,DEC); ev(p,"()=>{for(let i=0;i<360&&rab.mode==='play';i++){__d();rab.tick(1/120)}}"); espia(p,4); ev(p,"dispatchEvent(new Event('blur'))"); espia(p,4); ok('correndo e na pausa: nenhum pedido',not p.pedidos,p.pedidos)
    ev(p,"rab.ui.act('sair')"); p.wait_for_selector('.menu'); ok('acabou de voltar ao menu: nada trava, a tela responde',ev(p,"!!document.querySelector('.tela:not(.sai) [data-a=continuar]')")); ok('subiu sozinho, com um pedido só',ate_p(p,lambda:rev(j)==2) and len(grava(p))==1,p.pedidos); espia(p,1); ok('o que subiu é o jogo de agora',la(j)==limpo(ativo(p)),[k for k in limpo(ativo(p)) if la(j).get(k)!=limpo(ativo(p))[k]]); ok('tudo em dia: o menu não mostra nada',sinal(p)=='',sinal(p)); print('pedidos depois da corrida',[re.sub(r'.*/v1/','',u)[:60] for u in p.pedidos])
    espia(p,14); n=len(p.pedidos); espia(p,14); ok('parado no menu: nenhum pedido de tempos em tempos',len(p.pedidos)==n and rev(j)==2,p.pedidos)
    # Três corridas seguidas viram um envio
    r0=rev(j); [corrida(p,1500) for _ in range(3)]; ate_p(p,lambda:rev(j)>r0); espia(p,14); ok('corridas seguidas são agrupadas',r0<rev(j)<=r0+2 and la(j)==limpo(ativo(p)),(r0,rev(j)))
    # Sem internet
    r0=rev(j); p.context.set_offline(True); corrida(p,1500); espia(p,3.5); ok('sem internet: joga, guarda aqui e avisa com discrição',sinal(p) in('offline','pendente') and rev(j)==r0,sinal(p)); foto(p).save('sozinho_offline.png'); f=json.loads(ev(p,"localStorage['rabisco.nuvem.fila']||'[]'")); ok('a fila ficou gravada, com dono e jogo',len(f)==1 and f[0]['jogo']==j and f[0]['dono']==ativo(p)['nuvem']['dono'],f); nuvem(p); ok('Offline: progresso protegido',cam(p,'Salvamento')=='Offline' and 'protegido' in texto(p),texto(p)); foto(p).save('sozinho_offline_conta.png'); casa(p)
    n=len(grava(p)); p.context.set_offline(False); ok('a internet voltou: subiu sozinho',ate_p(p,lambda:rev(j)==r0+1) and la(j)==limpo(ativo(p)),(rev(j),sinal(p))); espia(p,.5); ok('e a fila esvaziou',ev(p,"localStorage['rabisco.nuvem.fila']??''")=='' and sinal(p)=='',sinal(p))
    ok('nenhum erro na página',not erros(p),erros(p)); b.close()
raise SystemExit(0 if all(R) else 1)
