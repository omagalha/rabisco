# Quatro aparelhos na mesma conta: o progresso anda sozinho de um para o outro, e quando dois mudam ninguém escolhe pelo jogador
from conta_apoio import *
def outro(b): # aparelho novo: entra e traz o jogo da nuvem
    q=nova(b,None) if False else nova(b,dados(velho(1),None,None)); entrar(q,ANA); toca(q,'lista'); toca(q,'ve'); toca(q,'aceita'); casa(q); return q
def volta(p): # passou um tempo e ele voltou ao menu
    p.reload(); sobe(p); fecha(p)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    p=nova(b,dados(velho(7),None,None)); entrar(p,ANA,'Ana_'+S); toca(p,'guarda'); toca(p,'vincula'); j=ativo(p)['nuvem']['jogo']; casa(p)
    q=outro(b); z=outro(b); w=outro(b); T=[p,q,z,w]; ok('quatro aparelhos com o mesmo jogo',all(limpo(ativo(x))==limpo(ativo(p)) for x in T))
    # Só um jogou
    espia(p,2); r=rev(j); joga(p,g=50); ok('jogou no 1º: subiu',ate_p(p,lambda:rev(j)==r+1)); s1=ativo(p)['economia']['saldo']; volta(q); ok('no 2º chegou sozinho, exato',ate_p(q,lambda:ativo(q)['economia']['saldo']==s1) and limpo(ativo(q))==limpo(ativo(p)),(ativo(q)['economia']['saldo'],s1)); espia(q,.6); ok('o menu já mostra o valor novo',f'{s1:,}'.replace(',','.') in q.inner_text('.etiqueta'),q.inner_text('.etiqueta')); ok('antes da troca ficou uma cópia',len(json.loads(ev(q,"localStorage['rabisco.nuvem.copias']||'[]'")))==1); ok('o jogo de visitante do 2º não foi tocado','nuvem' not in jogos(q)['slots'][0])
    # A nuvem anda enquanto o 3º está correndo
    volta(z); espia(z,.4); z.click('[data-a=continuar]'); z.wait_for_function("rab.mode==='play'",timeout=15000); s0=jogos(z); espia(z,4); ok('correndo: nada é trocado por baixo',jogos(z)['slots'][1]==s0['slots'][1] or limpo(jogos(z)['slots'][1])==limpo(s0['slots'][1])); ev(z,"dispatchEvent(new Event('blur'))"); ev(z,"rab.ui.act('sair')"); z.wait_for_selector('.menu')
    ok('voltou ao menu sem ter feito nada: recebe',ate_p(z,lambda:ativo(z)['economia']['saldo']==s1,25) or sinal(z)=='conflito',(ativo(z)['economia']['saldo'],s1,sinal(z)))
    # Dois jogaram, cada um no seu canto
    espia(p,1); w.context.set_offline(True); w.context.set_offline(False); r=rev(j); joga(p,g=11); ate_p(p,lambda:rev(j)==r+1); g1=ativo(p)['economia']['saldo']; ev(q,"0"); q.route(API+'/**',lambda x:x.abort()); joga(q,g=700); g2=ativo(q)['economia']['saldo']; espia(q,3); q.unroute(API+'/**'); volta(q); ok('dois mudaram: conflito, e nada é trocado',ate_p(q,lambda:sinal(q)=='conflito') and ativo(q)['economia']['saldo']==g2 and la(j)['economia']['saldo']==g1,(sinal(q),ativo(q)['economia']['saldo'],g2)); foto(q).save('aparelhos_conflito.png')
    n=len(q.pedidos); espia(q,14); ok('esperando a decisão, não insiste',len(q.pedidos)-n<=1 and rev(j)==r+1,q.pedidos[n:]); d=corrida(q,1500); ok('e continua jogando',d>400); g2=ativo(q)['economia']['saldo']; espia(q,3); nuvem(q); ok('a Conta diz Conflito',cam(q,'Salvamento')=='Conflito',texto(q)); toca(q,'guarda'); t=texto(q); ok('comparação completa: fases, estrelas, Grafite, XP, nível, conquistas, cosméticos e datas',all(x in t for x in ('Fases','Estrelas','Grafite','XP','Nível','Conquistas','Cosméticos')) and len(re.findall(r'\d\d/\d\d às|nunca',t))==2,t); foto(q).save('aparelhos_compara.png'); espera2(); toca(q,'mantem'); ok('escolheu o daqui: vai inteiro, nada somado',la(j)['economia']['saldo']==g2 and cam(q,'Salvamento')=='Sincronizado',(la(j)['economia']['saldo'],g1,g2)); ok('o que perdeu ficou guardado na nuvem, marcado para durar',sql(f"select count(*) from jogos_copias where jogo='{j}' and fixa and dados like '%\"saldo\":{g1}%'")=='1'); casa(q)
    volta(p); ok('no 1º, que não jogou mais, chega sozinho',ate_p(p,lambda:ativo(p)['economia']['saldo']==g2),(ativo(p)['economia']['saldo'],g2)); nuvem(p); toca(p,'copias'); ok('e o que ele tinha está em Cópias','Neste aparelho' in texto(p) and 'versão anterior' in texto(p)); casa(p)
    # Quatro ao mesmo tempo
    for x in T: volta(x); ate_p(x,lambda x=x:ativo(x)['economia']['saldo']==g2,25)
    ok('os quatro iguais de novo',all(ativo(x)['economia']['saldo']==g2 for x in T),[ativo(x)['economia']['saldo'] for x in T]); espera2(); r=rev(j); S0=[]
    for i,x in enumerate(T): ev(x,"(g)=>{const d=JSON.parse(localStorage['rabisco.saves']),s=d.slots[d.active];s.economia.saldo+=g;s.economia.ganho+=g;s.runs++;localStorage['rabisco.saves']=JSON.stringify(d)}",10**i); S0.append(g2+10**i)
    for x in T: x.reload(wait_until='commit')
    for x in T: sobe(x); fecha(x)
    for x in T: espia(x,5)
    s=[sinal(x) for x in T]; v=la(j)['economia']['saldo']; ok('quatro gravações juntas: uma vale, as outras três viram conflito, nada se soma',v in S0 and s.count('conflito')==3 and rev(j)==r+1 and [ativo(x)['economia']['saldo'] for x in T]==S0,(v,S0,s,rev(j),r))
    # Tirado da nuvem em outro aparelho
    i=S0.index(v); x,y=T[i],T[(i+1)%4]; nuvem(x); toca(x,'lista'); x.locator(J('tira')).first.click(); x.locator(J('tira')).first.click(); jp(x); casa(x); espia(x,14); corrida(x,1500); espia(x,5); ok('tirado da nuvem: o automático não recria sem ele pedir',sql(f"select count(*) from jogos where dono={CONTA_N(ANA)}")=='0'); nuvem(x); espera2(); toca(x,'guarda'); ok('mas o botão manda de novo',sql(f"select count(*) from jogos where dono={CONTA_N(ANA)}")=='1' and cam(x,'Salvamento')=='Sincronizado',texto(x)); casa(x)
    for n,x in enumerate(T): ok(f'nenhum erro na página, aparelho {n+1}',not erros(x),erros(x))
    b.close()
raise SystemExit(0 if all(R) else 1)
