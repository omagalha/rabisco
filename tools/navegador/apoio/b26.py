from l1 import *
from PIL import Image
# Mesmo robô de antes, agora com o salto entre paredes, a parede de sempre e a Supercorrida
BOT3="""()=>{let q=null,f=0,s=0,n=-1,ni=0;window.__p2=()=>{const g=rab.game,p=g.p,o=p.nextObs(),R=rab.ruido||0;if(o!==q){q=o;f=0;s=0;n=-1}
if(p.st==='quica'||p.st==='apoio'){const k=p.tt;if(!k.cai&&p.st==='apoio'&&p.t>.02&&n!==k.n){n=k.n;g.swipe('up')}}
else if(o){const t=p.timeTo(o);if(o.tipo==='grampo'){if(!f&&(p.st==='run'||p.st==='roll'||p.st==='slide')&&t<.2){f=1;g.swipe('up')}if(p.st==='balanco'&&!p.bal.volta&&p.bal.a>.52&&!s){s=1;g.swipe('up')}}
else if(o.tipo==='ladeira'){const S=g.level.floors.find(k=>k.desce&&k.x1===o.x0);if(!s&&p.x>S.x0-60&&(p.st==='run'||p.st==='roll')){s=1;g.swipe('down')}if(!f&&(p.st==='descida'||p.st==='run')&&p.x>S.x0&&t<.05){f=1;g.swipe('up')}}
else if(o.pista&&p.naPista&&t>.2){if(p.x>ni||p.x<ni-900){ni=p.x+p.speed*.15;g.swipe('right')}}
else if(o.kind==='d'){if(!f&&p.st==='air'&&p.x>o.x0&&(p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+3400*(p.y-(o.y-o.h)))))/1700<.08){f=1;g.swipe('down')}}
else if(!f&&(p.st==='run'||p.st==='roll')){const T={h:.142,b:.185,w:.2,g:.05,m:.075};if(t<(o.tipo==='lapis-rolante'?.145:T[o.kind])){f=1;g.swipe(o.kind==='b'?'down':'up')}}}
if(p.st==='wall'&&p.t>.3)g.swipe('up');if(p.st==='air'&&p.move==='longleap'&&p.vy<-500&&p.rollAge<0)g.swipe('down');rab.tick(1/120)}}"""
def perto(p):
    im=foto(p); return im,ev(p,"(()=>{const v=rab.view,g=rab.game,c=v.cam;return [c.x,c.y,c.zoom,c.focus,v.w,v.h,g.v.x,g.v.y]})()")
def corta(im,s,larg=118,lado=300):
    x,y,z,f,w,h,px,py=s; W,H=im.size; k=H/480*z; cx=W*f+(px-x)*k; cy=H*338/480-(py-y)*k; r=int(larg*k); return im.crop((int(cx-r),int(cy-r*1.55),int(cx+r),int(cy+r*.45))).resize((lado,lado))
def lab(p,f): ev(p,"rab.ui.show('lab')"); p.wait_for_timeout(300); p.click(f'[data-a="jogar:laboratorio-{f}"]'); p.wait_for_timeout(500)
def ate(p,c): ev(p,"(c)=>{const f=new Function('p','g','return '+c);let n=0;while(!f(rab.game.p,rab.game)&&n++<9000&&!rab.game.over)__p2()}",c)
def anda(p,k): ev(p,"(k)=>{for(let i=0;i<k;i++)__p2()}",k)
