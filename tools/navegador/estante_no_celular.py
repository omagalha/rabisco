from c1 import *
def arr(p,x0,y0,x1,y1):
    s=p.context.new_cdp_session(p); T=lambda x,y:[dict(x=x,y=y)]
    s.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=T(x0,y0)))
    for i in range(1,7): s.send('Input.dispatchTouchEvent',dict(type='touchMove',touchPoints=T(x0+(x1-x0)*i/6,y0+(y1-y0)*i/6)))
    s.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
R=[]
def ok(n,c,x=''): R.append(bool(c)); print('ok  ' if c else 'FALHA',n,'' if c else x,flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,h in ((844,390),(568,320),(390,844),(667,375)):
        p=ctx(b,sv(15),q='?test=1&cadernos',w=w,h=h); p.wait_for_timeout(300); ev(p,"rab.ui.act('mundos');rab.ui.prateleira=0;rab.ui.render()"); p.wait_for_timeout(500); N=f'{w}x{h}: '
        tem=lambda k: p.locator(f'[data-a="mundo:caderno-{k}"]').count()==1
        em=h>w; ida=((w*.5,h*.65,w*.5,h*.35) if em else (w*.65,h*.5,w*.35,h*.5)); volta=(ida[2],ida[3],ida[0],ida[1])
        ok(N+'começa no 1',tem(1)); arr(p,*volta); p.wait_for_timeout(200); ok(N+'para trás não faz nada',tem(1))
        arr(p,*ida); p.wait_for_timeout(250); ok(N+'arrasta: 5, 6 e 7',tem(5) and tem(6) and tem(7) and ev(p,"rab.ui.screen")=='mundos',ev(p,"rab.ui.screen")); p.screenshot(path=f'sh{w}b.png')
        arr(p,*ida); p.wait_for_timeout(200); ok(N+'passa do fim: fica',tem(7)); arr(p,*volta); p.wait_for_timeout(250); ok(N+'volta',tem(1)); p.screenshot(path=f'sh{w}a.png')
        q=p.locator('[aria-label="Próximos cadernos"]'); B=q.bounding_box(); 
        ok(N+'seta longe do botão da Vercel (meio da borda direita)',(B['y']>h*.53+20) if not em else True,B); print('   seta',B); q.tap(); p.wait_for_timeout(250); ok(N+'seta funciona',tem(6)); p.locator('[data-a="mundo:caderno-7"]').tap(); p.wait_for_timeout(1500); ok(N+'toque abre o caderno',ev(p,"[rab.ui.screen,rab.ui.mundo]")==['mapa','caderno-7'],ev(p,"[rab.ui.screen,rab.ui.mundo]")); ok(N+'sem erros',not p.errs,p.errs); p.context.close()
print(sum(R),'de',len(R))
