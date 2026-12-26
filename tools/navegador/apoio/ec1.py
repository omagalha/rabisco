from des1 import *
def liso(p,n=260): p.evaluate("n=>{for(let i=0;i<n;i++)rab.tick(1/60)}",n)
def monta(out,n,cols=2,g='900x+8+8'): subprocess.run(['montage',*out,'-tile',f'{cols}x','-geometry',g,n])
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); out=[]
    def foto(p,n): p.screenshot(path=n); out.append(n)
    A=dados(velho(7)); c=b.new_context(viewport=dict(width=844,height=390),has_touch=True,device_scale_factor=2); c.add_init_script("if(!localStorage['rabisco.saves'])localStorage['rabisco.saves']="+json.dumps(json.dumps(A))+";localStorage['rabisco.visto']='1'")
    p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.goto('http://localhost:4199/'); p.wait_for_selector('.acerto'); p.wait_for_timeout(1200); foto(p,'g0.png')
    p.click('[data-a=acerto-ok]'); p.wait_for_timeout(1400); foto(p,'g1.png'); p.wait_for_timeout(3500); foto(p,'g2.png'); p.click('.etiqueta'); p.wait_for_timeout(1300); foto(p,'g3.png'); p.click('[data-a="perfil-aba:extrato"]'); p.wait_for_timeout(300); foto(p,'g4.png'); p.click('[data-a="perfil-aba:titulos"]'); p.wait_for_timeout(300); foto(p,'g5.png'); p.click('[data-a=home]'); p.wait_for_timeout(400); p.click('[data-a=desafios]'); p.wait_for_timeout(900); foto(p,'g6.png'); p.click('[data-a="agenda-aba:corrida"]'); p.wait_for_timeout(500); foto(p,'g7.png'); print(p.errs,json.dumps(ls(p)['slots'][0]['economia'])[:900]); b.close()
  monta(out,'ga.png')
