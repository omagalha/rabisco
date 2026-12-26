from b26 import *
import sys
ABRE="(f)=>rab.ui.hk.abre(f.slice(0,9)).then(()=>{const l=rab.ui.hk;rab.__f=f})"
def fase(p,c,n,cond=None):
    ev(p,"""async([c,n])=>{const f=await rab.fase?.(`caderno-${c}-fase-${String(n).padStart(2,'0')}`)}""",[c,n]) if False else None
    ev(p,"(c)=>{rab.ui.mundo='caderno-'+c;}",c); ev(p,"(c)=>rab.ui.hk.abre('caderno-'+c)",c); p.wait_for_timeout(500)
    ev(p,"([c,n])=>{rab.ui.mundo='caderno-'+c;rab.ui.hk.play(rab.ui.lista.find(f=>f.ordem===n))}",[c,n]); p.wait_for_timeout(900)
def folha_(I,n,nome,k=1):
    I=[i.resize((i.width//k,i.height//k)) for i in I]; w,h=I[0].size; o=Image.new('RGB',(w*n,h*((len(I)+n-1)//n))); [o.paste(m,((i%n)*w,(i//n)*h)) for i,m in enumerate(I)]; o.save(nome)
if __name__=='__main__':
  c=int(sys.argv[1]); L=[int(x) for x in sys.argv[2].split(',')]; N=int(sys.argv[3])
  with sync_playwright() as pw:
    b=pw.chromium.launch(); p=ctx(b,sv(15),q='?test=1&cadernos',w=844,h=390); p.wait_for_timeout(300); ev(p,BOT3); I=[]
    for n in L:
        fase(p,c,n); print(n,ev(p,"[rab.mode,rab.ui.screen,rab.game.level.end]"))
        if ev(p,"rab.mode")=='cena': ev(p,"rab.ui.hk.historia.pula()"); p.wait_for_timeout(800)
        for i in range(N):
            ev(p,"(x)=>{let n=0;while(rab.game.p.x<rab.game.level.end*x&&!rab.game.over&&n++<20000)__p2()}",(i+.5)/N); p.wait_for_timeout(120); I.append(foto(p))
        print(ev(p,"[rab.game.over,rab.game.errors,rab.game.notas,rab.game.p.x/rab.game.level.end]"))
    folha_(I,3,f'c{c}.png',2); print(p.errs); b.close()
