# telas em três tamanhos, treino a partir de corrida do jogo normal, e quadro por quadro no nível Baixo
from l1 import *
import json
with sync_playwright() as pw:
    b=pw.chromium.launch(); I=[]
    for w,h in ((568,320),(390,844),(1180,820)):
        p=ctx(b,sv(15),q='?test=1&lab2',w=w,h=h); p.wait_for_timeout(300); ev(p,BOT2); I.append(foto(p))
        for f,c in (('balanco',"p.st==='balanco'&&p.bal.a>.3"),('ladeiras',"p.st==='descida'&&p.speed>520")):
            ev(p,"rab.ui.show('lab')"); p.wait_for_timeout(300); p.click(f'[data-a="jogar:laboratorio-{f}"]'); p.wait_for_timeout(500); ev(p,"(c)=>{const f=new Function('p','return '+c);let n=0;while(!f(rab.game.p)&&n++<4000)__p2()}",c); p.wait_for_timeout(100); I.append(foto(p))
        ok(f'{w}x{h} sem erros',not p.errs,p.errs); p.context.close()
    # corrida normal com erro → laboratório → treino
    c=b.new_context(viewport=dict(width=844,height=390),has_touch=True); A=sv(15); c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(A))+";localStorage['rabisco.visto']='1'"); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.goto('http://localhost:4199/?test=1'); sobe(p); fecha(p); abrefase(p,2,2); ev(p,BOT)
    ev(p,"()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.game.over||(rab.game.p.x>2600&&!rab.game.errors)?rab.tick(1/60):__passo();rab.view.draw=d}"); modo(p,'end'); ev(p,"async()=>{await rab.estante.vez}"); s0=ev(p,"localStorage['rabisco.saves']"); n=ev(p,"rab.estante.fichas.length"); print('gravadas',n,ev(p,"rab.game.errors"))
    p.goto('http://localhost:4199/?test=1&lab2'); sobe(p,False); ev(p,"async()=>{await rab.estante.vez}"); p.click('[data-a="aba-lab:0"]'); p.wait_for_timeout(300); I.append(foto(p)); p.click('.treinos button'); p.wait_for_selector('.laudo .falhas',timeout=8000); p.wait_for_timeout(300); I.append(foto(p)); print(p.inner_text('.laudo').replace('\n',' | ')); p.click('[data-a="treina:0"]'); p.wait_for_timeout(700); ok('treino de uma fase do jogo',ev(p,"rab.mode")=='play' and ev(p,"rab.game.p.x")>=0); ev(p,"()=>{for(let i=0;i<60*8&&!document.getElementById('treino').className;i++)rab.tick(1/60);for(let i=0;i<20;i++)rab.tick(1/60)}"); p.wait_for_timeout(100); I.append(foto(p)); print(p.inner_text('#treino').replace('\n',' ')); ok('jogo salvo e gravações intactos',ev(p,"localStorage['rabisco.saves']")==s0 and ev(p,"rab.estante.fichas.length")==n); ok('sem erros',not p.errs,p.errs)
    J=[]
    from PIL import Image
    for m in I:
        if m.height>m.width: m=m.rotate(90,expand=True)
        m=m.resize((620,round(620*m.height/m.width))); k=Image.new('RGB',(620,432)); k.paste(m,(0,0)); J.append(k)
    folha(J,3,'l4.png',1); print(sum(R),'de',len(R)); b.close()
