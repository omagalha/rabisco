# Conta pela interface, contra um Supabase local de verdade: código por e-mail, sessão, sem internet, internet lenta, sessão vencida, duas contas no mesmo aparelho. O jogo salvo nunca pode mudar
from conta_apoio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    # Visitante
    p=nova(b,sv(21)); p.goto(p.url); sobe(p); fecha(p); ok('visitante corre normalmente',corrida(p)>400); meu(p); aba(p); p.wait_for_timeout(500); ok('visitante: abrir o caderno e a aba não gera nenhum pedido',not p.pedidos,p.pedidos); ok('visitante: o crachá continua com o nome do personagem','Rabisco' in p.inner_text('.quem-e'))
    p.fill(CAMPO,'isso não é e-mail'); p.click(bt('pede')); ok('e-mail torto: avisa sem mandar nada','não parece certo' in texto(p) and not p.pedidos)
    # Save antigo, cadastro e apelido
    antes=ev(p,SAVE); n=len(cartas(ANA)); p.fill(CAMPO,'  '+ANA.upper()+' '); p.click(bt('pede')); p.wait_for_selector(bt('confirma'),timeout=15000); pronto(p); k=codigo(ANA,n); ok('o código chegou por e-mail',len(k)==8)
    p.click(bt('repete')); ok('pedir outro na mesma hora: pede para esperar','espere' in texto(p) and len(cartas(ANA))==n+1); p.fill(CAMPO,'12'); p.click(bt('confirma')); ok('código curto: avisa','todos os números' in texto(p)); p.fill(CAMPO,'0'*8 if k!='0'*8 else '1'*8); p.click(bt('confirma')); pronto(p); ok('código errado: não entra','errado ou vencido' in texto(p) and not ev(p,"localStorage['rabisco.sessao']"),texto(p))
    p.reload(); sobe(p); fecha(p); meu(p); aba(p); ok('foi ler o e-mail e a página recarregou: continua no código',p.query_selector(bt('confirma')) is not None); p.fill(CAMPO,k[:3]+' '+k[3:]); p.keyboard.press('Enter'); p.wait_for_selector(bt('assina'),timeout=15000); pronto(p); ok('código certo entra, e pede o apelido',True)
    for a,q in (('ab','pelo menos 3'),('<b>oi</b>','Só letras'),('Desenhista','já tem dono')): p.fill(CAMPO,a); p.click(bt('assina')); pronto(p); ok(f'apelido {a!r}: explica',q in texto(p),texto(p))
    p.fill(CAMPO,'Ana_'+S); p.click(bt('assina')); p.wait_for_selector('.conta.dentro'); pronto(p); dados_(p); t=texto(p); ok('conta aberta: apelido, código, data e situação','Ana_'+S in t and re.search(r'\b[2-9B-Z]{8}\b',t) and 'Conectado' in t and 'Ativa' in t and ANA in t,t); ok('crachá: apelido e personagem','Ana_'+S in p.inner_text('.quem-e') and 'Rabisco' in p.inner_text('.veste-n')); ok('criar a conta não mudou o jogo salvo',ev(p,SAVE)==antes)
    cod=re.search(r'\b[2-9B-Z]{8}\b',t).group(); ok('o servidor guardou só o combinado',sql(f"select codigo||'|'||(aparencia->>'cor') from jogadores where apelido='Ana_{S}'")==cod+'|vermelho')
    foto(p).save('conta_dentro.png'); p.reload(); sobe(p); fecha(p); p.pedidos.clear(); ok('recarregar: o menu não chama o servidor',not p.pedidos); meu(p); p.wait_for_timeout(900); ok('sessão continua depois de recarregar',ev(p,"!!localStorage['rabisco.sessao']") and 'Ana_'+S in texto(p)); aba(p); pronto(p); ok('e confere com o servidor','Conectado' in texto(p))
    with p.expect_download() as dl: p.click(bt('baixa'))
    d=json.load(open(dl.value.path())); ok('baixar meus dados: só os dela',d['conta']['email']==ANA and d['jogador']['codigo']==cod,d); pronto(p)
    # Trocar de personagem conta para o servidor na próxima visita
    casa(p); ev(p,"()=>{const s=JSON.parse(localStorage['rabisco.saves']);s.slots[s.active].skin.cor='verde';localStorage['rabisco.saves']=JSON.stringify(s)}"); p.reload(); sobe(p); fecha(p); meu(p); aba(p); pronto(p); p.wait_for_timeout(300); ok('o personagem equipado vira o avatar',sql(f"select aparencia->>'cor' from jogadores where codigo='{cod}'")=='verde'); antes=ev(p,SAVE); casa(p)
    # Sem internet
    p.context.set_offline(True); meu(p); aba(p); pronto(p); t=texto(p); ok('sem internet: continua identificada e avisa','Ana_'+S in t and 'Sem internet' in t and 'Guardada aqui' in t,t); p.click(bt('confere')); pronto(p); ok('tentar de novo sem internet: recado tranquilo','O jogo continua normal' in texto(p),texto(p)); foto(p).save('conta_sem_rede.png'); casa(p); ok('sem internet, corre do mesmo jeito',corrida(p)>400); ok('e a sessão não se perdeu',ev(p,"!!localStorage['rabisco.sessao']")); p.context.set_offline(False); meu(p); aba(p); pronto(p); ok('a internet voltou: conectada de novo','Conectado' in texto(p)); casa(p)
    # Servidor fora do ar e internet lenta
    p.route(API+'/**',lambda r:r.fulfill(status=503,body='{}')); meu(p); aba(p); pronto(p); ok('servidor fora do ar: tratado como sem internet','Sem internet' in texto(p)); casa(p); p.unroute(API+'/**')
    presos=[]; p.route(API+'/**',lambda r:presos.append(r)); meu(p); aba(p); t0=time.time(); ok('internet travada: a tela mostra que está conferindo','Conferindo' in texto(p),texto(p)); casa(p); ok('e dá para jogar enquanto isso',corrida(p)>400); meu(p); aba(p); pronto(p,20000); ok('desiste sozinha em poucos segundos','Sem internet' in texto(p) and time.time()-t0<28,(time.time()-t0,texto(p))); p.unroute(API+'/**')
    def lenta(r):
        time.sleep(1.5)
        try: r.continue_()
        except Exception: pass
    p.route(API+'/**',lenta); p.click(bt('confere')); pronto(p); ok('internet lenta: demora, mas conecta','Conectado' in texto(p)); p.unroute(API+'/**')
    # Sessão: vence e renova sozinha; some do servidor e pede para entrar de novo
    casa(p); VENCE="()=>{const s=JSON.parse(localStorage['rabisco.sessao']);s.expires_at=1000;localStorage['rabisco.sessao']=JSON.stringify(s);return s.refresh_token}"; r0=ev(p,VENCE); p.reload(); sobe(p); fecha(p); meu(p); aba(p); pronto(p); ok('sessão vencida se renova sozinha','Conectado' in texto(p) and ev(p,"JSON.parse(localStorage['rabisco.sessao']).refresh_token")!=r0,texto(p)); casa(p)
    sql(f"delete from auth.sessions using auth.users u where u.id=user_id and u.email='{ANA}'"); ev(p,VENCE); p.reload(); sobe(p); fecha(p); meu(p); aba(p); pronto(p); t=texto(p); ok('sessão encerrada no servidor: pede para entrar, com o e-mail pronto','Sua sessão terminou' in t and p.input_value(CAMPO)==ANA,t); foto(p).save('conta_vencida.png'); ok('o jogo salvo segue intacto',all(json.loads(ev(p,SAVE))['slots'][0]['fases'][k]['vitorias']==v['vitorias'] for k,v in json.loads(antes)['slots'][0]['fases'].items())); entra(p,ANA); ok('entrou de novo: mesma conta',cod in texto(p) and 'Ana_'+S in texto(p))
    # Duas contas, o mesmo aparelho
    s1=json.loads(ev(p,SAVE)); p.click(bt('sai')); ok('sair pede confirmação','Toque de novo' in texto(p)); p.click(bt('sai')); p.wait_for_selector(bt('pede')); K=ev(p,"Object.keys(localStorage).filter(k=>/conta|sessao/.test(k))"); ok('saiu: não fica nada da conta no aparelho',not K and 'Ana_' not in texto(p),K); ok('os três jogos salvos ficam',json.loads(ev(p,SAVE))==s1)
    p.fill(CAMPO,BETO); entra(p,BETO,'Beto_'+S); t=texto(p); ok('outra conta no mesmo aparelho: nada da primeira aparece','Beto_'+S in t and 'Ana_' not in t and cod not in t and ANA not in t,t); p.click(bt('troca')); p.fill(CAMPO,'ana_'+S.upper()); p.click(bt('assina')); pronto(p); ok('apelido da outra: já tem dono, ou só amanhã',re.search('já tem dono|uma vez por dia',texto(p)),texto(p)); p.click(bt('troca'))
    p.click(bt('sai')); p.click(bt('sai')); p.wait_for_selector(bt('pede')); entra(p,ANA); ok('de volta à primeira: tudo dela',cod in texto(p) and 'Beto_' not in texto(p))
    # Sair sem internet, com uma resposta ainda no caminho
    casa(p); presos=[]; p.route(API+'/**',lambda r:presos.append(r)); meu(p); aba(p); ev(p,"()=>{const e=document.querySelector('.conta [data-a=perfil-conta-sai]');e.disabled=false;e.click()}"); ev(p,"()=>{const e=document.querySelector('.conta [data-a=perfil-conta-sai]');e.disabled=false;e.click()}"); p.wait_for_selector(bt('pede'),timeout=9000); p.unroute(API+'/**')
    for r in presos:
        try: r.continue_()
        except Exception: pass
    p.wait_for_timeout(1200); ok('sair sem internet vale na hora, e uma resposta atrasada não traz a conta de volta',not ev(p,"Object.keys(localStorage).filter(k=>/conta|sessao/.test(k))") and p.query_selector(bt('pede')))
    # Apagar
    entra(p,BETO); p.click(bt('exclui')); ok('apagar pede confirmação','Apagar para sempre?' in texto(p)); foto(p).save('conta_apagar.png'); p.click(bt('exclui')); p.wait_for_selector(bt('pede'),timeout=15000); ok('conta apagada: some do servidor, e o jogo fica',sql(f"select count(*) from auth.users where email='{BETO}'")=='0' and json.loads(ev(p,SAVE))['slots'][0]['fases'] and 'Conta apagada' in texto(p))
    E=[e for e in p.errs if not re.search(r'Failed to load resource|ERR_',e)]; ok('nenhum erro na página',not E,E); p.context.close()
    # Aparelho sem jogo salvo não vê nada diferente
    p=nova(b,None); ok('primeira vez no jogo: menu igual, sem pedir conta',p.query_selector('[data-a=comecar]') and not p.query_selector('.etiqueta') and not p.pedidos); p.context.close()
    b.close()
print('TODOS PASSARAM' if all(R) else f'{R.count(False)} FALHARAM'); sys.exit(not all(R))
