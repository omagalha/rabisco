from c1 import *
ESPIA=r"""(()=>{const L=window.__L=[],N=new WeakMap(),A=Response.prototype.arrayBuffer;window.__pedidos=[];
Response.prototype.arrayBuffer=async function(){const b=await A.call(this);const m=/sfx\/(\w+)\.wav/.exec(this.url);if(m){b.__n=m[1];__pedidos.push(m[1])}return b};
for(const C of [window.OfflineAudioContext]){const D=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(b,ok,no){const n=b.__n;return D.call(this,b,q=>{q.__n=n;ok&&ok(q)},no)}}
const S=AudioBufferSourceNode.prototype.start,P=AudioScheduledSourceNode.prototype.stop,K=AudioNode.prototype.connect;
AudioBufferSourceNode.prototype.start=function(...a){const e={n:this.buffer.__n||'?',t:Math.max(this.context.currentTime,a[0]||0),tom:this.playbackRate.value,dur:this.buffer.duration/this.playbackRate.value,loop:this.loop,src:this,g:this.__g,passo:window.rab?.game?.passos};e.vol=e.g?.gain.value;L.push(e);this.__e=e;return S.apply(this,a)};
AudioScheduledSourceNode.prototype.stop=function(t){if(this.__e)this.__e.fim=Math.min(this.__e.fim??1e9,Math.max(t||0,this.context.currentTime));return P.apply(this,arguments)};
AudioNode.prototype.connect=function(d,...r){if(this instanceof AudioBufferSourceNode&&d instanceof GainNode)this.__g=d;if(d instanceof AudioDestinationNode&&!this.__rec){const c=this.context;window.__ac=c;if(!window.__R){window.__R=[];const s=c.createScriptProcessor(4096,1,1);s.__rec=1;s.onaudioprocess=e=>{if(window.__grava)__R.push(Array.from(e.inputBuffer.getChannelData(0)))};K.call(s,c.destination);window.__sp=s}K.call(this,window.__sp)}return K.call(this,d,...r)};
})()"""
# toca em tempo real: o relógio é o do quadro; robo decide a cada passo
VIVO=r"""(robo)=>{window.__E=[];const G=new Function('g','p','S',robo||'');const S={};let a=performance.now(),st='',n=0,resto=0;window.__para=false;
const f=t=>{if(__para)return;let dt=Math.min(.05,(t-a)/1000);a=t;const g=rab.game,p=g.p;if(rab.mode==='play'){resto+=dt;let k=Math.floor(resto*120);resto-=k/120;const D=rab.view.draw;for(let i=0;i<k;i++){if(i<k-1)rab.view.draw=()=>{};else rab.view.draw=D;if(robo)G(g,p,S);rab.tick(1/120);const q=p.tt?p.tt.n:0;if(p.st!==st||q!==n){st=p.st;n=q;__E.push({t:window.__ac?.currentTime??0,st,n,passo:g.passos,cai:!!p.tt?.cai,desce:p.floor.desce||0})}if(rab.mode!=='play')break}rab.view.draw=D}else rab.tick(dt);requestAnimationFrame(f)};requestAnimationFrame(f)}"""
NOVOS=('tictac','grampo','descida')
def abre(b,q='?test=1',sv_=None,w=844,h=390):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True); c.add_init_script(ESPIA); c.add_init_script("localStorage['rabisco.saves']??="+json.dumps(json.dumps(sv_ or sv(15)))+";localStorage['rabisco.visto']='1'"); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type in('error','warning') and 'ScriptProcessor' not in m.text else None); p.goto(f'http://localhost:4199/{q}'); p.wait_for_function("window.rab"); p.wait_for_timeout(700); p.keyboard.press('Shift'); p.mouse.click(2,2); p.wait_for_timeout(400); p.evaluate("rab.oficial=true"); return p
def log(p,so=None): 
    l=ev(p,"__L.map(e=>({n:e.n,t:e.t,tom:e.tom,dur:e.dur,loop:e.loop,vol:e.vol,fim:e.fim??null,passo:e.passo}))"); return [e for e in l if e['n'].startswith(NOVOS if so is None else so)]
def zera(p): ev(p,"()=>{__L.length=0;__E&&(__E.length=0)}")
def corrida(p,perc,robo,seg):
    ev(p,"""(perc)=>{const f=rab.fase;rab.start(rab.novo?rab.novo(perc):f)}""",perc)
