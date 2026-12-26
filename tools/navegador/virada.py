# Evento Virada de Página pela interface, com o relógio e o fuso do aparelho simulados: começa, vira o ano com o menu aberto, paga uma vez só e termina sem tirar nada
from viag import *
from alc import JOGA, FIM
import datetime, sys
n=[0,0]
def ok(t,v,x=''): n[not v]+=1; print(('ok   ' if v else 'FALHA')+' '+t+('' if v else f'  {x}'),flush=True)
def aparelho(b,fuso,quando,w=568,h=320,guardado=None):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,timezone_id=fuso,locale='pt-BR'); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None)
    c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(guardado or sv(15)))+";localStorage['rabisco.visto']='1'"); relogio(p,fuso,quando); entra(p); return p
def relogio(p,fuso,quando):
    from zoneinfo import ZoneInfo
    p.clock.set_fixed_time(datetime.datetime.fromisoformat(quando).replace(tzinfo=ZoneInfo(fuso)))
def entra(p):
    p.goto('http://localhost:4199/?test=1'); p.wait_for_function('window.rab'); p.wait_for_timeout(500); ev(p,"()=>{rab.oficial=true;for(let i=0;i<260;i++)rab.tick(1/60)}"); p.wait_for_timeout(250)
    if p.query_selector('.acerto'): p.click('[data-a=acerto-ok]'); p.wait_for_timeout(300)
def agenda(p,aba): ev(p,"rab.ui.act('desafios')"); p.wait_for_timeout(500); p.click(f'[data-a="agenda-aba:{aba}"]'); p.wait_for_timeout(300); return p.inner_text('#ui')
def fogos(p,v):
    try: p.wait_for_function(f"!!rab.view.enfeite==={'true' if v else 'false'}",timeout=17000); return True
    except Exception: return False
def corre_dia(p):
    agenda(p,'corrida'); p.click('[data-a=correr-dia]'); p.wait_for_function("rab.mode==='play'"); r=ev(p,JOGA,'robo'); ev(p,FIM); p.wait_for_timeout(900); return r
estado=lambda p: ls(p)['slots'][0]
SP='America/Sao_Paulo'
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # Véspera: 23:59 de 29/12. Nada de evento; à meia-noite, com o menu aberto, os fogos entram sozinhos
    p=aparelho(b,SP,'2026-12-29T23:59:00'); ok('véspera: sem fogos no menu',ev(p,'!rab.view.enfeite')); t=agenda(p,'evento'); ok('véspera: a aba Evento não mostra a Virada',p.query_selector_all('[data-a=x]')==[] and 'badalada' not in t,t[:200])
    ev(p,"rab.ui.act('home')"); relogio(p,SP,'2026-12-30T00:00:05'); ok('meia-noite com o menu aberto: os fogos entram sozinhos',fogos(p,True)); t=agenda(p,'evento'); ok('a aba Evento abre com os quatro desafios',all(x in t for x in ('badalada','2 km','Corrida do Dia','PERFEITOS')),t[:300]); foto(p).save('virada_evento.png')
    # Passagem do ano: a corrida começa em 31/12 e termina em 1/1. Vale o dia em que começou
    relogio(p,SP,'2026-12-31T23:58:00'); ev(p,"rab.ui.act('home')"); agenda(p,'corrida'); p.click('[data-a=correr-dia]'); p.wait_for_function("rab.mode==='play'"); ok('corrida com enfeite: os fogos estão ligados',ev(p,'!!rab.view.enfeite')); ev(p,"()=>{for(let i=0;i<150;i++)rab.tick(1/60)}"); p.wait_for_timeout(900); ev(p,'rab.tick(1/60)'); foto(p).save('virada_corrida.png')
    relogio(p,SP,'2027-01-01T00:01:00'); r=ev(p,JOGA,'robo'); ev(p,FIM); p.wait_for_timeout(900); ok('a corrida que atravessou o ano terminou',r[0]=='win',r); s=estado(p); ev(p,"rab.ui.act('home')"); q=lambda s:sum(i.get('feito') is not None and bool(i.get('feito')) for i in s['desafios']['eventos'].get('ano-novo-2026',[])); pagos=lambda s:[k for k in s['desafios']['livro'] if k.startswith('evento/ano-novo-2026/')]
    ok('a corrida vale para o dia em que começou','2026-12-31' in s['desafios']['corridas'] and '2027-01-01' not in s['desafios']['corridas'],list(s['desafios']['corridas']))
    # O robô não dá mortal bastante numa corrida só: repete até fechar os quatro desafios, uma vez com o relógio atrasado
    k=0
    while q(estado(p))<4 and k<14: relogio(p,SP,'2026-12-31T22:00:00' if k==1 else f'2027-01-0{2+k%3}T12:00:00'); corre_dia(p); ev(p,"rab.ui.act('home')"); k+=1
    s=estado(p); ok('jogando pela tela, os quatro desafios fecham e cada um paga uma vez',q(s)==4 and len(pagos(s))==4,[k,q(s),pagos(s),s['desafios']['eventos']]); P=['lenco-virada','oculos-virada','virada','vitoria-fogos']; ok('os quatro prêmios estão no estojo',all(i in s['itens']['tem'] for i in P),list(s['itens']['tem']))
    t=agenda(p,'evento'); foto(p).save('virada_feito.png'); itens=sorted(s['itens']['tem']); g=s['economia']['saldo']; print('      corridas:',k,'| Grafite',g)
    corre_dia(p); ev(p,"rab.ui.act('home')"); s=estado(p); ok('correr de novo não paga o evento outra vez',len(pagos(s))==4 and sorted(s['itens']['tem'])==itens,pagos(s)); g=s['economia']['saldo']; itens=sorted(s['itens']['tem'])
    entra(p); s2=estado(p); ok('abrir de novo não paga outra vez',s2['economia']['saldo']==g and sorted(s2['itens']['tem'])==itens,[g,s2['economia']['saldo']])
    guardado=ls(p)
    # Encerramento: último minuto de 6/1 e o primeiro de 7/1, com o menu aberto
    relogio(p,SP,'2027-01-06T23:59:30'); entra(p); ok('6/1, 23:59: evento ainda no ar',fogos(p,True) and 'badalada' in agenda(p,'evento')); ev(p,"rab.ui.act('home')"); relogio(p,SP,'2027-01-07T00:00:10'); ok('7/1, 0h: os fogos saem sozinhos',fogos(p,False)); t=agenda(p,'evento'); ok('a aba Evento encerra','badalada' not in t,t[:200]); foto(p).save('virada_fim.png')
    ev(p,"rab.ui.act('home')"); entra(p); s=estado(p); ok('encerrado: itens e Grafite continuam',set(itens)<=set(s['itens']['tem']) and s['economia']['saldo']>=g,[len(itens),len(s['itens']['tem']),g,s['economia']['saldo']]); ok('sem erros na página',not p.errs,p.errs[:3]); p.context.close()
    # Mesmo aparelho em outro fuso (viagem para o leste e para o oeste), com o jogo já salvo
    for fuso,quando in (('Asia/Tokyo','2027-01-07T01:00:00'),('Pacific/Honolulu','2027-01-06T06:00:00')):
        p=aparelho(b,fuso,quando,844,390,guardado); s=estado(p); ok(f'{fuso}: nada some nem dobra',set(itens)<=set(s['itens']['tem']) and s['economia']['saldo']==g,[g,s['economia']['saldo']]); ok(f'{fuso}: sem erros',not p.errs,p.errs[:3]); p.context.close()
    b.close()
print('TODOS PASSARAM' if not n[1] else f'{n[1]} FALHARAM'); sys.exit(bool(n[1]))
