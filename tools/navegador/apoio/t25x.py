from lib24 import *
from g1b import espera
import json
RAP="()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.game.over?rab.tick(1/60):__passo();rab.view.draw=d}"
CAI="()=>{const d=rab.view.draw;rab.view.draw=()=>{};let n=0;while(rab.mode==='play'&&n++<60000)rab.tick(1/60);rab.view.draw=d}"
fic=lambda p:ev(p,"rab.estante.fichas.map(f=>({id:f.id,m:f.meta,fav:f.favorita,b:f.bytes,p:rab.estante.papeis().get(f.id)}))")
limpo=lambda s:{k:v for k,v in s.items() if k!='corridas'}
def fila(p): ev(p,"async()=>{await rab.estante.vez}")
