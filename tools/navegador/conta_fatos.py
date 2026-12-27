# O que faz subir: vencer a fase, comprar, trocar de roupa, sair da página. E compra sem internet não se perde nem se repete
from conta_apoio import *
def vence(p):
    p.click('[data-a=continuar]'); p.wait_for_function("rab.mode==='play'",timeout=15000); ev(p,DEC)
    for _ in range(60):
        if ev(p,"()=>{for(let i=0;i<600&&rab.mode==='play';i++){__d();rab.tick(1/120)}return rab.mode}")!='play': break
    p.wait_for_timeout(1200)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); s=velho(7); p=nova(b,dados(s,None,None)); ev(p,"()=>{const d=JSON.parse(localStorage['rabisco.saves']);d.slots[0].economia.ganho+=9000;d.slots[0].economia.saldo+=9000;localStorage['rabisco.saves']=JSON.stringify(d)}"); p.reload(); sobe(p); fecha(p)
    entrar(p,ANA,'Ana_'+S); toca(p,'guarda'); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; casa(p); espia(p,12)
    # Vitória
    r=rev(j); a=ativo(p); p.pedidos.clear(); vence(p); c=ativo(p); ok('venceu uma fase nova',sum(f['vitorias']>0 for f in c['fases'].values())==sum(f['vitorias']>0 for f in a['fases'].values())+1 and c['economia']['ganho']>a['economia']['ganho'],ev(p,"rab.mode")); ok('subiu na tela do resultado, sem ir ao menu: fase, prêmio, XP, figurinhas e missões num envio só',ate_p(p,lambda:rev(j)==r+1) and la(j)==limpo(ativo(p)) and len(grava(p))==1 and ev(p,"rab.ui.screen")!='home',(rev(j),r,ev(p,"rab.ui.screen"))); foto(p).save('fatos_fim.png')
    ev(p,"rab.ui.act('home')") if ev(p,"rab.ui.screen")=='end' else None; p.reload(); sobe(p); fecha(p); espia(p,10)
    # Compra e roupa
    r=rev(j); s0=ativo(p)['economia']['saldo']; p.click('[data-a=loja]'); p.wait_for_selector('.vitrine .item'); p.click('[data-a="vitrine-cat:lenco"]'); p.locator('[data-i="lenco-eletrico"]').scroll_into_view_if_needed(); p.click('[data-i="lenco-eletrico"]'); p.click('[data-a="vitrine-comprar:lenco-eletrico"]'); espia(p,.3); c=ativo(p); pago=s0-c['economia']['saldo']; ok('comprou',pago>0 and 'lenco-eletrico' in c['itens']['tem'],pago); ok('a compra e a roupa sobem juntas',ate_p(p,lambda:rev(j)>r) and 'lenco-eletrico' in la(j)['itens']['tem'] and la(j)['economia']['saldo']==s0-pago)
    # Compra sem internet
    espia(p,13); p.context.set_offline(True); s0=ativo(p)['economia']['saldo']; r=rev(j); p.click('[data-i="lenco-eletrico"]') if False else None; ids=[x for x in p.eval_on_selector_all('.vitrine .item[data-i]',"l=>l.map(e=>e.dataset.i)") if x!='lenco-eletrico']; feito=''
    for i in ids:
        p.locator(f'[data-i="{i}"]').scroll_into_view_if_needed(); p.click(f'[data-i="{i}"]'); k=p.query_selector(f'[data-a="vitrine-comprar:{i}"]')
        if k and k.is_enabled():
            k.click(); espia(p,.2); k=p.locator(f'[data-a="vitrine-comprar:{i}"]'); k.last.click() if k.count() else None; espia(p,.3)
            if i in ativo(p)['itens']['tem']: feito=i; break
    g=ativo(p)['economia']; ok('comprou sem internet',feito and g['saldo']<s0,(ids,feito)); espia(p,2); p.reload() if False else None; p.context.set_offline(False); ok('a compra sem internet sobe uma vez, com o mesmo saldo',ate_p(p,lambda:feito in la(j)['itens']['tem'],30) and la(j)['economia']['saldo']==g['saldo'] and sum(t.get('ref')==feito for t in la(j)['economia']['historico'])==1,(rev(j),r)); nomes=[t.get('chave') for t in la(j)['economia']['historico'] if t.get('chave')]; ok('cada operação tem o seu nome, sem repetir',len(nomes)>3 and len(set(nomes))==len(nomes),nomes)
    p.click('header [data-a=home]') if p.query_selector('header [data-a=home]') else ev(p,"rab.ui.act('home')"); p.wait_for_selector('.menu'); espia(p,13)
    # Trocou de aplicativo logo depois de correr
    r=rev(j); ev(p,DEC); ev(p,"rab.ui.act('semfim')"); espia(p,1); p.click('[data-a=correr]'); p.wait_for_function("rab.mode==='play'",timeout=15000); ev(p,"()=>{for(let i=0;i<1500&&rab.mode==='play';i++){__d();rab.tick(1/120)}}"); ev(p,"dispatchEvent(new Event('blur'))"); ev(p,"rab.ui.act('sair')"); espia(p,.3); t=time.time(); ev(p,"()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); ok('saiu da página logo depois de correr: sobe na hora, sem esperar',ate_p(p,lambda:rev(j)==r+1,2.2),(rev(j),r,time.time()-t))
    ok('nenhum erro na página',not erros(p),erros(p)); b.close()
raise SystemExit(0 if all(R) else 1)
