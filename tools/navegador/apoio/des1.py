from alc import *
import subprocess
def pagd(b,sv,w=844,h=390,q=''):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,device_scale_factor=2)
    if sv: c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(sv))+";localStorage['rabisco.visto']='1'")
    p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto('http://localhost:4199/?test=1'+q); p.wait_for_timeout(900); p.evaluate("()=>{for(let i=0;i<260;i++)rab.tick(1/60)}"); p.wait_for_timeout(200); p.evaluate("rab.oficial=true"); return p
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); out=[]
    def foto(p,n): p.screenshot(path=n); out.append(n)
    p=pagd(b,dados(velho(7))); foto(p,'e0.png'); p.click('[data-a=desafios]'); p.wait_for_timeout(900); foto(p,'e1.png'); p.click('[data-a="agenda-aba:semana"]'); p.wait_for_timeout(300); foto(p,'e2.png'); p.click('[data-a="agenda-aba:corrida"]'); p.wait_for_timeout(500); foto(p,'e3.png')
    p.click('[data-a=correr-dia]'); p.wait_for_timeout(300); print(p.evaluate("[rab.mode,rab.game.level.end/60,rab.game.infinito,rab.game.level.temas]")); p.evaluate("()=>{for(let i=0;i<200;i++)rab.tick(1/60)}"); foto(p,'e4.png'); print(p.evaluate(JOGA,'robo')); p.evaluate(FIM); p.wait_for_timeout(1700); foto(p,'e5.png'); print(p.evaluate("aviso.innerText")); p.wait_for_timeout(2700); print('2º',p.evaluate("aviso.innerText")); p.wait_for_timeout(2700); print('3º',p.evaluate("aviso.innerText"))
    p.click('[data-a="desafios:corrida"]'); p.wait_for_timeout(900); foto(p,'e6.png'); p.click('[data-a="agenda-aba:hoje"]'); p.wait_for_timeout(900); foto(p,'e7.png'); p.click('[data-a="agenda-aba:calendario"]'); p.wait_for_timeout(300); foto(p,'e8.png'); p.click('[data-a="agenda-aba:evento"]'); p.wait_for_timeout(300); foto(p,'e9.png'); print(json.dumps(ls(p)['slots'][0]['desafios'])[:1500]); print(p.errs); b.close()
  subprocess.run(['montage',*out,'-tile','2x','-geometry','1000x+8+8','alm.png'])
