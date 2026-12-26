// RABISCO — camadas cosméticas Canvas ancoradas no rig; sem imagens e sem física adicional.
// Todos os desenhos têm coordenadas locais. A rotação do rig preserva os adereços em manobras.
import type { Rig } from './skeleton';
import type { Theme } from './render';
import { escondeCabeca, presetOf } from './skin-presets';
import { corDaPeca, widthOf, type Skin } from './skins';
type Ctx = CanvasRenderingContext2D;
const GOLD='#f5be45', WHITE='#fff4dc', DARK='#252531', NAVY='#253b57', MINT='#51d7b6', CYAN='#52dffc', PINK='#f05caa', RED='#dd3531', PURPLE='#9562d9';

function line(g:Ctx,color:string,w:number,...xy:number[]) {
  g.strokeStyle=color; g.lineWidth=w; g.beginPath();
  g.moveTo(xy[0],xy[1]); for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]); g.stroke();
}
function poly(g:Ctx,fill:string,stroke:string,w:number,...xy:number[]) {
  g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.closePath();
  g.fillStyle=fill;g.fill();if(w>0){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function ellipse(g:Ctx,x:number,y:number,rx:number,ry:number,fill:string,stroke:string,w=1.4,rot=0) {
  g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
  if(fill){g.fillStyle=fill;g.fill();}if(w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function arc(g:Ctx,x:number,y:number,r:number,a:number,b:number,c:string,w:number) {
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke();
}
export function torso(g:Ctx,r:Rig) {
  g.translate(r.mid.x,-r.mid.y);
  g.rotate(Math.atan2(r.neck.x-r.hip.x,r.neck.y-r.hip.y)); if((r.vira??1)!==1)g.scale(r.vira!,1);
}
export function head(g:Ctx,r:Rig,s:Skin,room:number) {
  g.translate(r.head.x,-r.head.y);
  g.rotate(Math.atan2(r.head.x-r.neck.x,r.head.y-r.neck.y));
  // Base head radius varies with original stroke setting; keep ornaments consistent.
  const scale=(.7+.3*widthOf(s))*(.86+.14*room);
  g.scale(scale*(r.vira??1),scale);
}
function pack(g:Ctx,w:number,h:number,c:string,t:Theme) {
  g.fillStyle=c;g.strokeStyle=t.ink;g.lineWidth=1.7;
  g.beginPath();g.roundRect(-w-3,-h/2+1,w,h,3);g.fill();g.stroke();
  line(g,t.paper,1,-w-1,-h/2+6,-5,-h/2+6);line(g,t.ink,1,-w+1,1,-5,1);
}
function star(g:Ctx,x:number,y:number,r:number,c:string,stroke:string) {
  g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=stroke;g.lineWidth=.9;g.stroke();
}
const NOVOS = new Set(['postit','clip','brush','puppet','match','blot','chalk','raven','diver','clock','knight','dragon']);
const DORSO_NOVO = new Set(['diver','raven','knight','dragon']);
const avermelhada=(t:Theme)=>parseInt(t.paper.slice(1,3),16)>parseInt(t.paper.slice(5,7),16);
function visor(g:Ctx,fill:string,stroke:string) {
  poly(g,fill,stroke,1.2,-4,-5,9,-6,12,-2,9,3,-3,3,-7,0);
  line(g,WHITE,1.2,1,-3,8,-4);
}

// Acessórios devem ser desenhados na passada 'parte 2' como já ocorre com lenços/capas.
// Parte de trás é desenhada antes do corpo, parte de frente depois das mãos.
export function drawPresetBack(g:Ctx,r:Rig,t:Theme,s:Skin,room=1) {
  const kind=presetOf(s)?.visual;if(!kind)return;
  if(DORSO_NOVO.has(kind)) {
    if(s.costas)return;
    g.save();g.lineCap=g.lineJoin='round';g.globalAlpha*=.3+.7*room;torso(g,r);g.scale(.65+.35*room,.65+.35*room);
    const outline='#253044';
    switch(kind){
      case 'diver':
        g.beginPath();g.roundRect(-16,-13,9,25,4);g.fillStyle='#caa461';g.fill();g.strokeStyle=outline;g.lineWidth=1.6;g.stroke();
        line(g,'#658286',2,-15,-5,-8,-5);line(g,'#658286',2,-15,5,-8,5);line(g,WHITE,1.1,-13,-10,-13,7);break;
      case 'raven':
        poly(g,'#343449',parseInt(t.ink.slice(1,3),16)>128?'#bbd5e7':t.paper,1.6,-3,-10,-18,-8,-12,-2,-23,7,-13,6,-19,14,-4,10);
        line(g,'#8582a2',1.3,-5,-6,-14,0,-7,3,-15,9);break;
      case 'knight':
        poly(g,'#82909e',outline,1.5,-4,-10,-14,-9,-18,-1,-12,11,-4,7);
        line(g,WHITE,1.2,-13,-6,-10,-4,-13,2,-10,5);break;
      case 'dragon':
        poly(g,'#388b7b',outline,1.5,-4,-11,-13,-16,-10,-6,-19,-9,-14,0,-21,3,-13,6,-16,14,-5,10);
        line(g,'#e5ce78',1.2,-10,-8,-11,8);break;
    }
    g.restore();return;
  }
  if(kind!=='courier'&&kind!=='scout'&&kind!=='star'&&kind!=='eclipse'&&kind!=='inapagavel')return;
  if(kind==='eclipse'||kind==='inapagavel'?!!s.cabeca:!!s.costas)return;
  g.save();g.lineCap=g.lineJoin='round';g.globalAlpha*=.25+.75*room;
  if(kind==='inapagavel'){
    // Farrapos de tinta que a borracha não levou, com a borda dourada
    head(g,r,s,room);
    poly(g,GOLD,t.paper,2,-3,-13,-8,-21,-10,-13,-18,-17,-14,-8,-23,-7,-14,-1,-21,6,-11,6,-2,0);
    poly(g,DARK,'',0,-3,-11,-8,-16,-9,-10,-14,-12,-12,-5,-17,-5,-12,0,-16,4,-9,4,-2,0);
  }else if(kind==='eclipse'){
    head(g,r,s,room);
    arc(g,-1,0,15,Math.PI*.35,Math.PI*1.9,t.paper,3.7);
    arc(g,-1,0,15,Math.PI*.35,Math.PI*1.9,GOLD,2.2);
  }else{
    torso(g,r);g.scale(.65+.35*room,.65+.35*room);
    if(kind==='courier') pack(g,12,19,'#c47a37',t);
    else if(kind==='scout') pack(g,14,23,'#40795c',t);
    else {pack(g,12,21,WHITE,t);line(g,CYAN,1.6,-12,-4,-8,-4);}
  }
  g.restore();
}
export function drawPresetFront(g:Ctx,r:Rig,t:Theme,s:Skin,room=1) {
  const kind=presetOf(s)?.visual;if(!kind)return;
  // Na planta azul o corpo é claro: peças claras (papel do Origami, óculos do Explorador) pedem contorno escuro
  const claro=parseInt(t.ink.slice(1,3),16)>128,accent=corDaPeca(s),ink=claro&&(kind==='origami'||kind==='scout')?avermelhada(t)?'#24110f':'#14305a':t.ink;
  const edge=claro?avermelhada(t)?'#24110f':'#15335a':'#262633'; // contorno escuro da própria página: azul na planta, marrom na página rasgada
  g.save();g.lineCap=g.lineJoin='round';
  // Head ornament. Local x = forward; local negative y = up.
  if(!escondeCabeca(kind,s)){
  head(g,r,s,room);
  if(NOVOS.has(kind)&&room<1){g.translate(0,-4);g.scale(1,1-.34*(1-room));g.translate(0,4);}
  switch(kind) {
    case 'postit':
      poly(g,'#f5d65d',edge,1.5,-11,-11,11,-11,11,4,5,12,-11,12);
      poly(g,'#ffedb4',edge,.8,5,12,5,4,11,4);
      line(g,'#c4a451',.9,-7,-7,5,-7);line(g,'#c4a451',.9,-7,-4,-1,-4);
      line(g,edge,1.6,1,-1,6,-1);line(g,RED,1.4,-5,5,-2,7,2,3);break;
    case 'clip':
      // Arame aberto, com fundo contrastante e as duas voltas reconhecíveis.
      g.beginPath();g.moveTo(-8,8);g.bezierCurveTo(-19,-4,-14,-16,-5,-16);g.bezierCurveTo(3,-16,7,-11,7,-6);g.lineTo(7,5);g.bezierCurveTo(7,12,-3,13,-5,6);g.lineTo(-5,-5);g.bezierCurveTo(-5,-9,1,-9,1,-5);g.lineTo(1,4);
      g.lineWidth=5;g.strokeStyle=t.paper;g.stroke();g.lineWidth=3;g.strokeStyle='#71858f';g.stroke();g.lineWidth=1;g.strokeStyle='#d8eff0';g.stroke();
      ellipse(g,8,3,2,2,CYAN,edge,.7);break;
    case 'brush':
      poly(g,claro?'#6d4a40':'#453032',claro?'#e9cda6':edge,1.3,-10,-8,-13,-16,-9,-15,-8,-23,-4,-19,0,-24,3,-18,9,-22,12,-15,10,-8);
      line(g,'#9f6b52',1.2,-7,-18,-6,-10);line(g,'#e29b60',1,-1,-19,0,-10);line(g,'#a65d41',1,5,-17,6,-10);
      poly(g,'#c79158',edge,1.3,-12,-10,12,-10,11,-3,-11,-3);line(g,WHITE,1.1,-9,-8,9,-8);
      ellipse(g,5,4,2,2,WHITE,edge,.8);break;
    case 'puppet':
      ellipse(g,0,0,11.6,11.6,'#d5a277',edge,1.5);
      line(g,'#9e6a4d',1,-8,-7,-2,-3,-4,2);line(g,'#9e6a4d',1,-8,5,-3,7,0,6);
      ellipse(g,-3,-2,3,3,'#713e44',edge,1);ellipse(g,6,-2,3,3,'#713e44',edge,1);
      line(g,WHITE,.8,-4,-3,-2,-1);line(g,WHITE,.8,5,-3,7,-1);line(g,edge,1,-1,5,5,5);
      for(const x of [-1,2,5])line(g,edge,.7,x,4,x,6);
      line(g,'#d6bf81',1,-7,-13,-7,-18,1,-18);break;
    case 'match':
      ellipse(g,1,3,10.8,10.2,'#8f3a29',edge,1.4);
      poly(g,'#e85d29',edge,1.2,-11,-2,-12,-9,-5,-13,-4,-22,1,-16,6,-20,7,-12,13,-6,11,1,4,4,-4,3);
      poly(g,'#ffd472','',0,-5,-2,-5,-8,0,-14,1,-7,5,-9,8,-3,3,0);
      ellipse(g,5,5,2,1.7,WHITE,edge,.7);break;
    case 'blot':
      poly(g,t.ink,t.paper,2.2,-12,-5,-17,-8,-11,-10,-9,-16,-5,-11,2,-16,5,-10,12,-13,10,-5,17,-3,11,1,13,8,6,8,2,15,-3,9,-10,12,-10,5,-16,4,-11,0);
      {const olho=claro?'#31213a':'#ffeac0';ellipse(g,0,-1,2.6,3,olho,'#31213a',.7);ellipse(g,7,-1,2.4,2.5,olho,'#31213a',.7);}
      ellipse(g,-15,-13,2.4,1.8,t.ink,t.paper,1);ellipse(g,14,10,1.2,2,t.ink,t.paper,.8);break;
    case 'chalk':
      ellipse(g,0,-1,11.6,11,'#eee8da',edge,1.5);
      poly(g,'#eee8da',edge,1.3,-7,4,9,4,7,12,-4,12,-7,9);
      ellipse(g,-3,-2,3.2,3.8,edge,'',0);ellipse(g,5,-2,3.2,3.8,edge,'',0);
      poly(g,edge,'',0,2,2,0,5,4,5);
      for(const x of [-3,1,5])line(g,edge,.9,x,8,x,11);break;
    case 'raven':
      poly(g,'#303043',claro?'#bbd5e7':t.paper,1.8,-12,-7,-8,-15,-6,-10,-1,-16,4,-10,9,-8,11,-3,20,0,13,4,8,6,8,11,-6,12,-12,6);
      poly(g,'#7a6b88',edge,1,9,-3,20,0,12,3,8,2);
      ellipse(g,4,-5,2.6,2.5,'#f5d582',edge,.8);ellipse(g,5,-5,1,1,edge,'',0);line(g,'#79718c',1.2,-8,-5,-4,-8);break;
    case 'diver':
      ellipse(g,0,0,12.8,12.5,'#caa461',edge,1.5);
      ellipse(g,4,-1,8.4,8.1,'#725c43',edge,1);
      ellipse(g,4,-1,6.6,6.4,'#487b81',edge,1.1);
      for(const x of [1,5,9])line(g,'#bfa45f',1,x,-6,x,4);
      line(g,WHITE,1.1,0,-6,5,-7);
      for(const a of [-2.7,-1.7,-.7,.4,1.4,2.4])ellipse(g,Math.cos(a)*10.8,Math.sin(a)*10.3,1.1,1.1,GOLD,edge,.6);
      line(g,'#7c684a',2.2,-12,8,-9,12,-3,12);break;
    case 'clock':
      ellipse(g,0,0,12.2,12.2,'#c19b53',edge,1.6);
      ellipse(g,0,0,9.4,9.4,'#fff2cb',edge,1);
      for(let i=0;i<12;i++){const a=i*Math.PI/6;line(g,edge,.8,Math.cos(a)*7.3,Math.sin(a)*7.3,Math.cos(a)*8.5,Math.sin(a)*8.5);}
      line(g,edge,1.6,0,-6,0,0,5,2);line(g,RED,1.1,-2,4,0,0,4,-5);ellipse(g,0,0,1.4,1.4,GOLD,edge,.5);
      ellipse(g,0,-15,4,2.5,'#c19b53',edge,1.2);line(g,edge,1,0,-12,0,-14);break;
    case 'knight':
      poly(g,'#aab6c0',edge,1.5,-12,-5,-7,-12,7,-12,13,-5,12,6,5,12,-7,9,-12,3);
      poly(g,'#596978',edge,1,-8,-4,12,-3,12,4,6,8,-8,5);
      line(g,'#e6e9e7',1.5,-3,-9,5,-9);line(g,edge,2,-6,0,9,1);
      for(const x of [0,4,8])line(g,'#adb7be',1,x,3,x,5);
      poly(g,'#b83c3d',edge,1.2,-6,-11,-12,-18,-4,-21,5,-17,4,-12,0,-16);break;
    case 'dragon':
      poly(g,'#3f9c83',edge,1.5,-12,-4,-13,-13,-6,-9,-3,-18,2,-11,8,-14,9,-5,17,-1,17,4,10,7,5,12,-4,10,-12,5);
      poly(g,'#e6d28d',edge,.9,-10,-10,-13,-18,-6,-12);
      poly(g,'#e6d28d',edge,.9,3,-10,7,-18,9,-10);
      poly(g,'#b5c995',edge,1,4,5,17,4,10,8,5,11);
      ellipse(g,7,-5,3,2.2,'#ffdb77',edge,.8);line(g,edge,1.3,8,-7,8,-3);
      ellipse(g,14,0,1.1,1.1,edge,'',0);line(g,edge,1.2,9,5,15,4);break;
    case 'inapagavel':
      // A cinta da borracha, amarrada como faixa de vencedor
      poly(g,'#2f6fb7',ink,1.3,-11,-7,10,-8.5,11.3,-3,-11.3,-1.5);
      line(g,WHITE,1.5,-10.5,-3.6,10.8,-5);poly(g,'#2f6fb7',ink,1.1,-10.5,-6,-18,-9,-16,-4,-19,-1,-11,-2);
      ellipse(g,4,-6.4,1.7,1.7,GOLD,ink,.7);break;
    case 'mestre':
      // Boina, estrela e a pena que assinou os três cadernos
      poly(g,WHITE,ink,1,-4,-13,-13,-27,-16,-20,-9,-11);line(g,'#9aa0b5',1,-13,-25,-6,-12);
      g.beginPath();g.moveTo(-13,-5);g.bezierCurveTo(-17,-14,-4,-19,6,-15);g.bezierCurveTo(14,-13,14,-7,10,-5.5);g.quadraticCurveTo(0,-9,-13,-5);g.closePath();g.fillStyle='#2c3350';g.fill();g.strokeStyle=t.paper;g.lineWidth=1.5;g.stroke();
      star(g,5,-10.4,4,GOLD,ink);break;
    case 'urban':
      arc(g,0,0,10.6,Math.PI*1.04,Math.PI*1.98,ink,3.4);arc(g,0,0,10.6,Math.PI*1.04,Math.PI*1.98,CYAN,1.6);
      ellipse(g,-5,2,4.1,5.2,DARK,ink,1.6);ellipse(g,-5,2,2,3,CYAN,WHITE,.8);line(g,CYAN,1.2,-5,6,2,8);break;
    case 'courier':
      // Existing cap and bag remain readable without enlarging the head.
      line(g,WHITE,1.3,-4,-6,4,-7);ellipse(g,1,-5,1.5,1.5,GOLD,ink,.6);break;
    case 'ninja':
      arc(g,0,0,10.8,Math.PI*.48,Math.PI*1.95,RED,2.1);
      poly(g,DARK,ink,1.0,-9,-1,9,-1,10,5,4,10,-6,8,-10,3);
      line(g,WHITE,1.7,2,-3,8,-3);line(g,RED,1.1,-8,5,4,7);break;
    case 'scout':
      poly(g,claro?'#3f8a66':'#7eac8b',ink,claro?1.4:1.1,-10,-6,9,-7,10,-2,-10,-2);
      ellipse(g,1,-5,4.4,3.7,'#a5e2d1',ink,1.5);ellipse(g,8,-4.7,3.1,3,'#a5e2d1',ink,1.3);
      line(g,WHITE,1.1,-1,-6,2,-7);break;
    case 'engineer':
      g.beginPath();g.moveTo(-12,-2);g.quadraticCurveTo(-12,-14,0,-15);g.quadraticCurveTo(12,-14,12,-2);g.closePath();g.fillStyle=GOLD;g.fill();g.strokeStyle=ink;g.lineWidth=1.7;g.stroke();
      poly(g,'#ffdc68',ink,1.4,-14,-3,13,-3,13.5,1,-14,1);
      line(g,'#b67825',1.6,-1,-14,-1,-5);line(g,WHITE,1.3,4,-12,8,-9);break;
    case 'graffiti':
      poly(g,'#875c9f',ink,1.5,-9,0,8,-1,10,4,3,9,-7,6);
      ellipse(g,4,5,3.2,2.5,PINK,WHITE,.7);line(g,WHITE,.8,-6,1,-3,2,-5,4,-2,5);
      ellipse(g,4,-4,1.6,1.6,WHITE,ink,.7);break;
    case 'origami':
      poly(g,WHITE,ink,1.5,-14,-5,-4,-17,3,-13,14,-4,0,0);
      line(g,claro?'#4d6a94':'#a59a86',claro?1.5:1.1,-14,-5,3,-13,0,0,-14,-5,-4,-17);
      line(g,RED,1.1,5,-10,12,-5);break;
    case 'star':
      ellipse(g,0,0,12.8,12.5,WHITE,ink,1.6);
      ellipse(g,3,-1,9,8,NAVY,ink,1.2);
      arc(g,3,-1,6.3,Math.PI*1.1,Math.PI*1.62,CYAN,2.0);
      ellipse(g,8,-1,1.3,1.3,WHITE,'',0);ellipse(g,-11,2,2.3,3.7,GOLD,ink,1.1);break;
    case 'circuit':
      visor(g,'#31455f',ink);line(g,CYAN,1.6,-5,2,0,2,3,-1,10,-1);line(g,PURPLE,2,-9,3,-9,8,-3,8);ellipse(g,-7,-5,1.6,1.6,CYAN,'',0);break;
    case 'samurai':
      // Folded forehead plate, not a weapon.
      poly(g,'#c9ac77',ink,1.1,-7,-9,8,-8,8,-3,-7,-3);
      line(g,RED,1.6,-2,-10,0,-13,2,-10,0,-7,-2,-10);
      line(g,WHITE,.9,-5,-6,-3,-6);line(g,WHITE,.9,4,-6,6,-6);break;
    case 'eclipse':
      poly(g,DARK,ink,1.2,-8,-4,9,-5,10,0,7,3,-7,2);line(g,GOLD,1.6,2,-1,8,-1);
      ellipse(g,-7,6,1.4,1.4,GOLD,'',0);break;
    case 'royal':
      poly(g,GOLD,ink,1.5,-11,-6,-10,-15,-3,-10,1,-17,6,-10,12,-14,11,-6);
      line(g,WHITE,1.1,-8,-7,8,-7);ellipse(g,1,-11,1.8,2,RED,ink,.55);break;
    case 'snow':
      poly(g,RED,ink,1.5,-12,-5,-7,-12,-3,-18,5,-17,12,-10,9,-5,1,-8);
      line(g,WHITE,3.3,-12,-5,10,-5);ellipse(g,6,-17,3.2,3.2,WHITE,ink,.85);break;
    case 'newyear':
      poly(g,DARK,ink,1.4,-8,-5,-10,-16,8,-16,9,-5);line(g,GOLD,3,-9,-8,8,-8);line(g,DARK,4,-13,-5,13,-5);
      star(g,4,-12,2.8,WHITE,ink);break;
    case 'carnival':
      // Small three-feather ornament and masquerade mask.
      poly(g,MINT,ink,.9,-4,-8,-10,-20,-3,-16,0,-8);
      poly(g,GOLD,ink,.9,-1,-9,1,-22,5,-16,4,-8);
      poly(g,PINK,ink,.9,4,-8,10,-18,11,-12,8,-7);
      poly(g,PURPLE,ink,1.1,-9,-4,-3,-5,1,-1,5,-5,11,-4,9,2,5,4,1,2,-3,4,-7,2);
      ellipse(g,5,0,2.5,1,WHITE,'',0);break;
    case 'pumpkin':
      ellipse(g,0,0,12.2,10.5,'#e88b2b',ink,1.5);
      arc(g,-3,0,8,Math.PI*.57,Math.PI*1.44,'#9e5322',1);arc(g,3,0,8,-Math.PI*.48,Math.PI*.48,'#9e5322',1);
      poly(g,'#4f8552',ink,.9,-2,-10,0,-14,4,-15,4,-11,2,-9);
      poly(g,DARK,DARK,0,1,-4,5,0,-1,0);poly(g,DARK,DARK,0,6,-3,10,1,5,0);line(g,DARK,1.5,1,4,4,6,9,4);break;
  }
  }
  g.restore();
  if(s.tronco)return;
  // Torso badges follow the spine; no limb lengths, joints, collision radii or timing change.
  g.save();torso(g,r);g.lineCap=g.lineJoin='round';
  switch(kind){
    case 'postit':poly(g,'#f5d65d',edge,.8,-4,-6,4,-6,4,1,-4,1);line(g,RED,1,-2,-3,1,-1,3,-4);break;
    case 'clip':line(g,t.paper,3,-3,-7,3,-3,3,3,-3,7);line(g,'#82949b',1.7,-3,-7,3,-3,3,3,-3,7);break;
    case 'brush':line(g,'#c79158',3,-3,-6,3,5);line(g,'#e4be90',1,-2,-5,3,4);break;
    case 'puppet':line(g,'#d5a277',3,-3,-6,3,6);ellipse(g,0,0,2.6,2.6,'#713e44',t.paper,.8);break;
    case 'match':poly(g,'#ffe09b',edge,.8,-4,7,-4,-7,0,-4,4,-7,4,7);line(g,'#a25d32',1,-2,-1,2,-1);break;
    case 'blot':ellipse(g,1,-2,3.2,4.4,'#f2daba',t.paper,.7,-.3);break;
    case 'chalk':for(const y of [-6,-2,2]){line(g,'#e5dfd2',3.3,-4,y,4,y);line(g,edge,.6,-3,y,3,y);}break;
    case 'raven':poly(g,'#8582a2',t.paper,.9,-3,-6,4,-6,0,3,-3,6);break;
    case 'diver':ellipse(g,0,-3,4,4,'#caa461',edge,1);line(g,edge,1,0,-3,2,-5);break;
    case 'clock':line(g,GOLD,2,-4,-8,4,7);ellipse(g,-1,0,3.4,3.4,'#c19b53',t.paper,.7);ellipse(g,-1,0,1.8,1.8,'#fff2cb',edge,.6);break;
    case 'knight':poly(g,'#aab6c0',edge,1,-5,-7,5,-7,4,1,0,6,-4,1);line(g,RED,2,0,-5,0,2);line(g,RED,2,-3,-2,3,-2);break;
    case 'dragon':for(const y of [-6,-1,4])poly(g,'#73c29a',edge,.7,-4,y,0,y-3,4,y,0,y+3);break;
    case 'inapagavel':line(g,'#2f6fb7',4.2,-5,-9,4,7);line(g,WHITE,1.2,-5,-9,4,7);ellipse(g,1,1,3,3,GOLD,ink,.9);break;
    case 'mestre':star(g,1,-5,5,GOLD,ink);break;
    case 'courier':line(g,'#c47a37',2.1,-2,-9,3,8);ellipse(g,1,4,2.2,2.2,GOLD,ink,.7);break;
    case 'scout':line(g,'#91b79a',2.1,-3,-8,2,8);break;
    case 'engineer':line(g,GOLD,2.5,-3,-6,-2,5);line(g,GOLD,2.5,3,-6,2,5);line(g,WHITE,1.3,-3,3,3,3);break;
    case 'origami':poly(g,WHITE,ink,.7,-4,-3,6,-5,1,5,-1,1,-4,-3);line(g,'#a59a86',.7,-1,1,6,-5);break;
    case 'star':ellipse(g,0,-2,3.2,3.2,NAVY,WHITE,.8);ellipse(g,0,-2,1.5,1.5,CYAN,'',0);break;
    case 'circuit':line(g,CYAN,1.4,-2,-9,-2,-3,3,-3,3,4);ellipse(g,3,4,1.7,1.7,accent,'',0);break;
    case 'samurai':line(g,GOLD,2.1,-4,4,4,4);break;
    case 'eclipse':ellipse(g,0,-3,3.1,3.1,DARK,GOLD,1.1);break;
    case 'royal':ellipse(g,0,-7,3.3,3.3,GOLD,ink,.9);ellipse(g,0,-7,1.2,1.2,RED,'',0);break;
    case 'newyear':poly(g,GOLD,ink,.8,-5,-5,0,-2,5,-5,5,1,0,-2,-5,1);break;
    case 'carnival':line(g,GOLD,1.5,-2,-5,3,-2,-3,2,2,5);break;
  }
  g.restore();
}
