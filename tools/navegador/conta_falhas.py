# Sincronização automática, o que dá errado: servidor fora, resposta perdida, navegador fechado no meio; e o automático desligado
from conta_apoio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    p=nova(b,dados(velho(7),velho(3),None)); entrar(p,ANA,'Ana_'+S); toca(p,'guarda'); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; casa(p); espia(p,1)
    # Servidor fora: tenta cada vez mais tarde
    r0=rev(j); p.route(API+'/rest/**',lambda r:r.fulfill(status=503,body='{}')); corrida(p,1500); p.pedidos.clear(); espia(p,28); ok('servidor fora: poucas tentativas, espaçadas',1<=len(grava(p))<=3,p.pedidos); f=json.loads(ev(p,"localStorage['rabisco.nuvem.fila']")); ok('a fila conta as falhas e marca a próxima',f[0]['tentativas']>=1 and f[0]['proxima']>0,f); ok('e dá para continuar correndo',corrida(p,1500)>400); nuvem(p); ok('a tela diz o que houve e oferece tentar de novo',bool(p.query_selector(J('denovo'))),texto(p)); foto(p).save('sozinho_erro.png'); p.unroute(API+'/rest/**'); espia(p,.3); ev(p,"document.querySelector('.tela:not(.sai) [data-a=perfil-jogo-denovo]')?.click()"); ok('tentar de novo resolve',ate_p(p,lambda:rev(j)==r0+1) and ate_p(p,lambda:cam(p,'Salvamento')=='Sincronizado',5),texto(p)); casa(p)
    # Resposta perdida
    r0=rev(j); p.route('**/rpc/guardar_jogo',engole); corrida(p,1500); ate_p(p,lambda:rev(j)==r0+1); espia(p,1); p.unroute('**/rpc/guardar_jogo'); g=len(grava(p)); espia(p,16); ok('gravou e a resposta se perdeu: a repetição não cria outra revisão nem conflito',rev(j)==r0+1 and ativo(p)['nuvem']['rev']==r0+1 and sinal(p)=='',(r0,rev(j),ativo(p)['nuvem'],sinal(p)))
    # Navegador fechado no meio
    r0=rev(j); p.route('**/rpc/guardar_jogo',lambda r:None); espia(p,8); corrida(p,1500); espia(p,4); c=p.context; c.set_offline(True); p.close(); time.sleep(1); c.set_offline(False); ok('fechado durante o envio: chegou uma vez ou nenhuma',rev(j) in (r0,r0+1),(rev(j),r0))
    p=c.new_page(); p.errs=[]; p.pedidos=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('request',lambda r:p.pedidos.append(r.url) if r.url.startswith(API) else None); p.goto(f'http://localhost:{PORTA}/?test=1'); sobe(p); fecha(p); ok('reabriu: retomou sozinho, sem abrir a conta',ate_p(p,lambda:rev(j)==r0+1) and la(j)==limpo(ativo(p)),(rev(j),r0)); print('pedidos ao abrir',[re.sub(r'.*/v1/','',u)[:60] for u in p.pedidos])
    # Desligado
    nuvem(p); p.click(J('sozinho')); ok('dá para desligar',cam(p,'Automático')=='Desligado'); casa(p); r0=rev(j); corrida(p,1500); espia(p,16); ok('desligado: não sobe',rev(j)==r0); nuvem(p); ok('e diz que falta',cam(p,'Salvamento')=='Pendente' and 'desligado' in texto(p),texto(p)); toca(p,'guarda'); ok('o botão continua funcionando',rev(j)==r0+1 and cam(p,'Salvamento')=='Sincronizado',texto(p)); p.click(J('sozinho')); ok('a escolha fica gravada',json.loads(ev(p,"localStorage['rabisco.cfg']"))['sozinho'] is True); casa(p)
    ok('nenhum erro na página',not erros(p),erros(p)); b.close()
raise SystemExit(0 if all(R) else 1)
