# Cada tela do jogo na nuvem em cada tamanho: nada cortado, e os botões de decidir visíveis sem rolar
from conta_apoio import *
J=lambda a:f'.tela:not(.sai) [data-a^="perfil-jogo-{a}"]'
def jp(p): p.wait_for_function("!document.querySelector('.tela:not(.sai) .conta button[disabled]')",timeout=16000); p.wait_for_timeout(80)
def toca(p,a): p.click(J(a)); jp(p)
DOBRA="""()=>{if(rab.gira)return[];const P=document.querySelector('.tela:not(.sai) .pagina-a').getBoundingClientRect(),S=stage.getBoundingClientRect(),m=[],f=document.querySelector('.tela:not(.sai) .conta');if(f.scrollWidth>f.clientWidth+1)m.push('sobra de lado '+(f.scrollWidth-f.clientWidth));for(const e of document.querySelectorAll('.tela:not(.sai) .conta footer button,.tela:not(.sai) .na-nuvem button,.tela:not(.sai) .conta h3,.tela:not(.sai) .lados')){const r=e.getBoundingClientRect();if(r.bottom>Math.min(P.bottom,S.bottom)+1||r.right>Math.min(P.right,S.right)+1||r.left<P.left-1||r.top<P.top-1)m.push('abaixo da dobra: '+e.textContent.slice(0,24)+' '+Math.round(r.bottom-P.bottom))}return m}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(); A=dados(velho(7),velho(15),velho(2)); p=nova(b,A); meu(p); aba(p); entra(p,ANA,'Wanda_'[:6]+S); casa(p)
    for i in range(3): # três jogos guardados, para a lista cheia
        ev(p,"(i)=>{const d=JSON.parse(localStorage['rabisco.saves']);d.active=i;localStorage['rabisco.saves']=JSON.stringify(d)}",i); p.reload(); sobe(p); fecha(p); meu(p); p.click('[data-a="perfil-aba:conta"]'); p.wait_for_selector('.conta.dentro'); jp(p); toca(p,'guarda'); toca(p,'vincula'); casa(p)
    LOJA=ev(p,"()=>JSON.stringify({...localStorage})")
    for w,h in ((568,320),(667,375),(844,390),(1024,768),(390,844)):
        q=nova(b,A,w=w,h=h); ev(q,"(t)=>{localStorage.clear();const o=JSON.parse(t);for(const k in o)localStorage[k]=o[k];const d=JSON.parse(o['rabisco.saves']),s=d.slots[1];d.active=1;s.economia.saldo+=123456;s.economia.xp+=20000;s.runs+=9999;localStorage['rabisco.saves']=JSON.stringify(d)}",LOJA); q.reload(); sobe(q); fecha(q); meu(q); q.click('[data-a="perfil-aba:conta"]'); q.wait_for_selector('.conta.dentro'); jp(q); m=[]
        def ve(n,dobra=True): ev(q,"()=>{for(let i=0;i<20;i++)rab.tick(1/60)}"); q.wait_for_timeout(60); x=ev(q,FORA)+(ev(q,DOBRA) if dobra else []); m.extend(f'{n}: {k}' for k in x); foto(q).save(f'nuvem_{w}_{n}.png')
        ve('jogo'); toca(q,'lista'); ve('lista'); q.locator(J('ve')).nth(1).click(); jp(q); ve('compara'); toca(q,'aceita'); ve('recado'); toca(q,'copias'); ve('copias',False); toca(q,'fecha')
        ev(q,"()=>{const d=JSON.parse(localStorage['rabisco.saves']);delete d.slots[1].nuvem;d.slots[2]=null;localStorage['rabisco.saves']=JSON.stringify(d)}"); q.reload(); sobe(q); fecha(q); meu(q); q.click('[data-a="perfil-aba:conta"]'); q.wait_for_selector('.conta.dentro'); jp(q); toca(q,'guarda'); ve('vincula'); toca(q,'fecha'); toca(q,'lista'); q.locator(J('ve')).nth(2).click(); jp(q); ve('trazer'); ok(f'{w}×{h}: tudo na tela, e os botões à vista',not m,m); q.context.close()
    b.close()
print('TODOS PASSARAM' if all(R) else f'{R.count(False)} FALHARAM'); sys.exit(not all(R))
