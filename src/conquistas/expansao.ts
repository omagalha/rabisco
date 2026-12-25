// RABISCO v2: mais 100 conquistas. Prefixo v2- mantém os IDs originais intactos.
import { CADERNOS, type Categoria, type Contexto, type Raridade, type Conquista, type Manobra } from './tipos';
import { n, concluiu, corrida, morreu, fases, todas, soma, total, moveNaCorrida, variedade, melhorCombo } from './metricas';

const item = (categoria:Categoria, raridade:Raridade, id:string, nome:string, descricao:string, icone:string, meta:number, medir:Conquista['medir'], oculta=false):Conquista =>
  ({id:'v2-'+id,nome,descricao,categoria,raridade,icone,meta,medir,oculta});
const regra = (categoria:Categoria, raridade:Raridade, id:string,nome:string,descricao:string,icone:string,teste:(c:Contexto)=>boolean,oculta=false) =>
  item(categoria,raridade,id,nome,descricao,icone,1,c=>Number(teste(c)),oculta);
const camp=(r:Raridade,id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],i='caderno')=>item('campanha',r,id,nome,desc,i,meta,f);
const park=(r:Raridade,id:string,nome:string,desc:string,f:(c:Contexto)=>boolean,i='salto')=>regra('parkour',r,id,nome,desc,i,f);
const flow=(r:Raridade,id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],i='raio')=>item('flow',r,id,nome,desc,i,meta,f);
const inf=(r:Raridade,id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],i='bandeira')=>item('infinito',r,id,nome,desc,i,meta,f);
const bor=(r:Raridade,id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],i='borracha')=>item('borracha',r,id,nome,desc,i,meta,f);
const car=(r:Raridade,id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],i='lapis')=>item('carreira',r,id,nome,desc,i,meta,f);
const sec=(r:Raridade,id:string,nome:string,desc:string,f:(c:Contexto)=>boolean,i='interrogacao')=>regra('segredo',r,id,nome,desc,i,f,true);

const r = corrida;
const m=(c:Contexto,k:Manobra)=>moveNaCorrida(c,k);
const dupla=(a:Manobra,b:Manobra,na=1,nb=1)=>(c:Contexto)=>m(c,a)>=na&&m(c,b)>=nb;
const b=(f:(c:Contexto)=>boolean)=>(c:Contexto)=>Number(f(c));
const isInf=(c:Contexto)=>c.corrida?.modo==='infinito';
const infRun=(c:Contexto,metros:number)=>isInf(c)&&n(r(c)?.metros)>=metros;
const noErrors=(c:Contexto)=>r(c)?.erros===0;
const perfect=(c:Contexto)=>n(r(c)?.notas?.[3]);
const acertos=(c:Contexto)=>(r(c)?.notas??[]).slice(1,4).reduce((a,v)=>a+n(v),0);
const accuracy=(c:Contexto)=>n(r(c)?.precisao);
const threeStars=(c:Contexto)=>todas(c).filter(f=>n(f?.vitorias)>0&&n(f?.estrelas)>=3).length;
const fullChallenges=(c:Contexto)=>todas(c).filter(f=>n(f?.vitorias)>0&&new Set(f?.desafios??[]).size>=3).length;
const secondWin=(c:Contexto)=>fases(c).filter(f=>n(f?.vitorias)>=2).length;
const inBook=(c:Contexto,index:number)=>concluiu(c)&&!!c.corrida?.fase?.startsWith(CADERNOS[index]+'-');
const infBest=(c:Contexto,k:'pontos'|'distancia'|'tempo')=>Math.max(n(c.save.semFim?.[k]),isInf(c)?n(k==='distancia'?r(c)?.metros:r(c)?.[k]):0);
const p=(c:Contexto)=>perfect(c);
const fails=(c:Contexto)=>morreu(r(c));
const multi=(c:Contexto,ks:readonly Manobra[])=>ks.every(k=>m(c,k)>0);

export const EXPANSAO: readonly Conquista[] = [
  // 101–115 | Campanha: polimento das fases, sem depender de cadernos novos.
  camp('rara','tres-paginas-ouro','Três Páginas Douradas','Obtenha 3 estrelas em 3 fases diferentes.',3,threeStars,'estrela'),
  camp('epica','sete-paginas-ouro','Margem Dourada','Obtenha 3 estrelas em 7 fases diferentes.',7,threeStars,'estrela'),
  camp('epica','doze-paginas-ouro','Edição de Luxo','Obtenha 3 estrelas em 12 fases diferentes.',12,threeStars,'estrela'),
  ...CADERNOS.map((k,i)=>camp('rara','duas-estrelas-'+k,['Boletim Azul','Projeto Aprovado','História Bem Contada'][i],'Vença todas as 5 fases do caderno '+(i+1)+' com pelo menos 2 estrelas em cada.',5,c=>fases(c,k).filter(f=>n(f?.vitorias)>0&&n(f?.estrelas)>=2).length,'estrela')),
  ...CADERNOS.map((k,i)=>camp('epica','tarefas-'+k,['Sem Lição Pendente','Revisor de Plantas','Revisor de Quadrinhos'][i],'Conclua os 3 desafios de cada uma das 5 fases do caderno '+(i+1)+'.',5,c=>fases(c,k).filter(f=>n(f?.vitorias)>0&&new Set(f?.desafios??[]).size>=3).length,'check')),
  ...CADERNOS.map((k,i)=>camp('rara','limpo-'+k,['Caderno Novo','Sem Erro de Projeto','Herói de Tinta'][i],'Vença uma fase do caderno '+(i+1)+' sem erros e com ao menos 10 manobras acertadas.',1,b(c=>inBook(c,i)&&noErrors(c)&&acertos(c)>=10),'check')),
  camp('epica','releitura','Vale a Releitura','Vença cada uma das 15 fases originais pelo menos duas vezes.',15,secondWin),
  camp('rara','tarefas-cinco','Cinco Páginas Completas','Conclua todos os 3 desafios em 5 fases diferentes.',5,fullChallenges,'check'),
  camp('epica','tarefas-dez','Dez Páginas Completas','Conclua todos os 3 desafios em 10 fases diferentes.',10,fullChallenges,'check'),

  // 116–135 | Parkour: combinações na mesma corrida, não necessariamente consecutivas.
  park('comum','dupla-speed-roll','Corre e Rola','Execute um Speed Vault e um Safety Roll na mesma corrida.',dupla('speed','roll'),'vault'),
  park('incomum','dupla-kong-dash','Troca de Apoio','Execute 2 Kong Vaults e 2 Dash Vaults na mesma corrida.',dupla('kong','dash',2,2),'vault'),
  park('comum','dupla-lazy-slide','Economia de Movimento','Execute um Lazy Vault e um Slide na mesma corrida.',dupla('lazy','slide'),'slide'),
  park('incomum','dupla-wall-climb','Pelos Ares e Paredes','Execute 2 Wall Runs e 2 Wall Climbs na mesma corrida.',dupla('wallrun','climb',2,2),'parede'),
  park('incomum','dupla-flip-roll','Aterrissagem de Cinema','Execute 2 Front Flips e 2 Safety Rolls na mesma corrida.',dupla('flip','roll',2,2),'mortal'),
  park('rara','dupla-precision-dobra','Milímetro de Papel','Execute 3 Precision Jumps e um Page Leap na mesma corrida.',dupla('precision','dobra',3,1),'alvo'),
  park('comum','dupla-mola-barreira','Material Escolar Radical','Execute um Spring Jump e um Hurdle na mesma corrida.',dupla('mola','barreira'),'mola'),
  park('incomum','dupla-speed-wall','Parede Expressa','Execute 3 Speed Vaults e 2 Wall Runs na mesma corrida.',dupla('speed','wallrun',3,2),'parede'),
  park('incomum','dupla-slide-precision','Fino e Preciso','Execute 3 Slides e 2 Precision Jumps na mesma corrida.',dupla('slide','precision',3,2),'alvo'),
  park('rara','dupla-flip-dobra','Virada de Página Aérea','Execute 3 Front Flips e um Page Leap na mesma corrida.',dupla('flip','dobra',3,1),'dobra'),
  ...([
    ['speed','Linha Expressa','Speed Vault','vault'],['kong','Mãos de Grafite','Kong Vault','vault'],['lazy','Sem Fazer Esforço','Lazy Vault','vault'],
    ['dash','Chute de Partida','Dash Vault','vault'],['roll','Rolamento Contínuo','Safety Roll','rolo'],['slide','Lixa de Papel','Slide','slide'],
    ['flip','Ginasta de Bolso','Front Flip','mortal'],['climb','Alpinista Escolar','Wall Climb','parede']
  ] as const).map(([k,nome,mov,i])=>item('parkour',k==='climb'?'epica':'rara','oito-'+k,nome,'Execute 8 '+mov+' na mesma corrida.',i,8,c=>m(c,k))),
  park('rara','trinca-aerea','Três Jeitos de Voar','Execute salto comum, Spring Jump, Front Flip e Page Leap na mesma corrida.',c=>multi(c,['jump','mola','flip','dobra']),'salto'),
  park('epica','oito-tipos-limpo','Dicionário sem Rasura','Execute 8 tipos de manobra na mesma corrida sem cometer erros.',c=>variedade(c)>=8&&noErrors(c),'check'),

  // 136–150 | Flow: metas complementares e consistência.
  flow('comum','perfeitos-15','Traço Caprichado','Faça 15 PERFEITOS em uma única corrida.',15,p,'alvo'),
  flow('rara','perfeitos-35','Chuva de PERFEITOS','Faça 35 PERFEITOS em uma única corrida.',35,p,'alvo'),
  flow('epica','perfeitos-75','Caligrafia de Elite','Faça 75 PERFEITOS em uma única corrida.',75,p,'alvo'),
  flow('lendaria','perfeitos-150','Papel em Estado Puro','Faça 150 PERFEITOS em uma única corrida.',150,p,'alvo'),
  flow('incomum','vitoria-85','Mandou Bem','Vença uma fase com pelo menos 85% de precisão e 15 acertos.',1,b(c=>concluiu(c)&&accuracy(c)>=85&&acertos(c)>=15),'alvo'),
  flow('epica','vitoria-98','Cirurgia de Grafite','Vença uma fase com pelo menos 98% de precisão e 15 acertos.',1,b(c=>concluiu(c)&&accuracy(c)>=98&&acertos(c)>=15),'alvo'),
  flow('lendaria','vitoria-100','Obra sem Retoque','Vença uma fase com 100% de precisão e pelo menos 15 acertos.',1,b(c=>concluiu(c)&&accuracy(c)>=100&&acertos(c)>=15),'alvo'),
  flow('rara','cem-acertos','Sem Tirar o Lápis','Acerte 100 manobras em uma única corrida.',100,acertos,'check'),
  flow('epica','duzentos-acertos','Pulso Incansável','Acerte 200 manobras em uma única corrida.',200,acertos,'check'),
  flow('incomum','flow-e-perfeitos','Motor de Caneta','Acumule 15 s de Flow Máximo e 15 PERFEITOS na mesma corrida.',1,b(c=>n(r(c)?.flowMaximo)>=15&&p(c)>=15)),
  flow('epica','flow-e-combo','Corrente de Tinta','Acumule 45 s de Flow Máximo e alcance combo 40 na mesma corrida.',1,b(c=>n(r(c)?.flowMaximo)>=45&&n(r(c)?.combo)>=40)),
  flow('epica','flow-120','Dois Minutos de Tinta','Acumule 120 s de Flow Máximo em uma única corrida.',120,c=>Math.max(n(r(c)?.flowMaximo),n(c.save.semFim?.flowMaximo))),
  flow('lendaria','combo-25-perfeitos','Vinte e Cinco sem Vacilar','Faça 25 PERFEITOS seguidos em uma corrida.',25,c=>n(r(c)?.sequencia),'alvo'),
  flow('epica','combo-75','Sem Soltar o Ritmo','Alcance combo 75 em uma corrida.',75,melhorCombo),
  flow('lendaria','combo-150','O Traço Virou Estrada','Alcance combo 150 em uma corrida.',150,melhorCombo),

  // 151–165 | Infinito: novas marcas e provas de controle.
  ...([[10000,'Dez Mil Riscos','comum'],[25000,'Papel Valioso','incomum'],[50000,'Cinquenta Mil Rabiscos','rara'],[200000,'Papel de Recordista','lendaria']] as const).map(([meta,nome,rar])=>inf(rar,'pontos-'+meta,nome,'Marque '+meta.toLocaleString('pt-BR')+' pontos em uma corrida infinita.',meta,c=>infBest(c,'pontos'),'trofeu')),
  ...([[750,'Três Quartos de Fôlego','comum'],[1500,'Mais Uma Margem','incomum'],[7500,'Além do Caderno','epica']] as const).map(([meta,nome,rar])=>inf(rar,'distancia-'+meta,nome,'Percorra '+meta.toLocaleString('pt-BR')+' m em uma corrida infinita.',meta,c=>infBest(c,'distancia'))),
  inf('rara','500-limpo','Meio Quilômetro sem Rasura','Percorra 500 m no infinito sem cometer erros.',1,b(c=>isInf(c)&&n(r(c)?.limpo)>=500),'check'),
  inf('epica','1500-limpo','Caderno sem Marcas','Percorra 1.500 m no infinito sem cometer erros.',1,b(c=>isInf(c)&&n(r(c)?.limpo)>=1500),'check'),
  inf('epica','1000-90','Cuidado em Velocidade','Percorra 1 km no infinito com precisão de pelo menos 90%.',1,b(c=>infRun(c,1000)&&accuracy(c)>=90),'alvo'),
  inf('epica','3000-combo','Risco de Maratona','Percorra 3 km no infinito e alcance combo 50 na mesma corrida.',1,b(c=>infRun(c,3000)&&n(r(c)?.combo)>=50),'raio'),
  inf('incomum','vinte-partidas','Caderno de Tentativas','Registre 20 corridas infinitas.',20,c=>n(c.save.semFim?.partidas)),
  inf('rara','cem-partidas','Mais Uma Corridinha','Registre 100 corridas infinitas.',100,c=>n(c.save.semFim?.partidas)),
  inf('epica','total-100km','A Longa Estrada de Papel','Acumule 100 km no modo infinito.',100000,c=>n(c.save.semFim?.metros)),
  inf('rara','tempo-total-2h','Horas de Grafite','Acumule 2 horas jogando no modo infinito.',7200,c=>n(c.save.semFim?.segundos),'relogio'),

  // 166–175 | Borracha, falhas e recuperação; nenhuma recompensa econômica por perder.
  bor('comum','cinco-quedas','Conheço Esse Buraco','Sofra 5 quedas fatais ao longo das partidas.',5,c=>soma(c,'quedas'),'buraco'),
  bor('rara','vinte-quedas','Papel à Prova de Tombo','Sofra 20 quedas fatais ao longo das partidas.',20,c=>soma(c,'quedas'),'buraco'),
  bor('rara','vinte-cinco-apagados','Borracha Gasta','Seja alcançado pela borracha 25 vezes ao longo das partidas.',25,c=>soma(c,'apagado')),
  bor('rara','dez-resgates','Unhas de Grafite','Complete 10 resgates de beirada ao longo das partidas.',10,c=>soma(c,'resgates'),'mao'),
  bor('rara','dez-fugas','Quem Rir por Último','Escape de 10 botes ao longo das partidas.',10,c=>soma(c,'fugas')),
  bor('epica','cinquenta-fugas','Pesadelo da Borracha','Escape de 50 botes ao longo das partidas.',50,c=>soma(c,'fugas')),
  bor('epica','cinquenta-resgates','Agarre de Aço','Complete 50 resgates de beirada ao longo das partidas.',50,c=>soma(c,'resgates'),'mao'),
  bor('rara','resgate-500','Abismo Superado','Complete um resgate e percorra 500 m na mesma corrida infinita.',1,b(c=>infRun(c,500)&&n(r(c)?.resgates)>0),'mao'),
  bor('rara','fuga-combo','Ninguém Me Alcança','Escape de um bote e alcance combo 30 na mesma corrida.',1,b(c=>n(r(c)?.fugas)>0&&n(r(c)?.combo)>=30)),
  bor('rara','resgate-combo','Mão Firme Até no Abismo','Complete um resgate e alcance combo 30 na mesma corrida.',1,b(c=>n(r(c)?.resgates)>0&&n(r(c)?.combo)>=30),'mao'),

  // 176–185 | Carreira.
  car('epica','250-partidas','Caderno de Uso Diário','Registre 250 partidas oficiais.',250,c=>soma(c,'partidas')),
  car('lendaria','500-partidas','Arquivo de Tinta','Registre 500 partidas oficiais.',500,c=>soma(c,'partidas')),
  car('rara','vitorias-25','Aluno Veterano','Vença 25 partidas de campanha.',25,c=>total(c,'vitorias'),'trofeu'),
  car('lendaria','vitorias-100','Diretor do Caderno','Vença 100 partidas de campanha.',100,c=>total(c,'vitorias'),'trofeu'),
  car('rara','1000-perfeitos','Mil Traços Certos','Faça 1.000 PERFEITOS na campanha.',1000,c=>total(c,'perfeitos'),'alvo'),
  car('lendaria','2500-perfeitos','Caligrafia Profissional','Faça 2.500 PERFEITOS na campanha.',2500,c=>total(c,'perfeitos'),'alvo'),
  car('epica','50km','Maratonista de Grafite','Acumule 50 km entre campanha e infinito.',50000,c=>soma(c,'metros'),'bandeira'),
  car('lendaria','150km','Papel sem Fronteiras','Acumule 150 km entre campanha e infinito.',150000,c=>soma(c,'metros'),'bandeira'),
  car('epica','5h','Cinco Horas de Traços','Acumule 5 horas de gameplay registrada.',18000,c=>total(c,'tempo')+n(c.save.semFim?.segundos),'relogio'),
  car('lendaria','10h','Mestre do Caderno','Acumule 10 horas de gameplay registrada.',36000,c=>total(c,'tempo')+n(c.save.semFim?.segundos),'relogio'),

  // 186–200 | Segredos. O álbum não revela seus nomes nem condições até a conquista.
  sec('incomum','desastre-escolar','Calma, Atleta!','Caia fatalmente entre 40 e 75 metros com no máximo 2 acertos.',c=>r(c)?.fim==='fell'&&n(r(c)?.metros)>=40&&n(r(c)?.metros)<75&&acertos(c)<=2,'buraco'),
  sec('comum','apagou-antes-do-pulo','Nem Deu Tempo de Pular','Seja apagado antes dos 100 m sem acertar nenhum salto comum.',c=>r(c)?.fim==='caught'&&n(r(c)?.metros)<100&&m(c,'jump')===0,'borracha'),
  sec('rara','recorde-com-tombo','Final Inesperado','Caia fatalmente no modo infinito após percorrer pelo menos 2 km.',c=>infRun(c,2000)&&r(c)?.fim==='fell','buraco'),
  sec('rara','uma-estrela','Passei Raspando','Vença uma fase depois de cometer exatamente 2 erros e fazer 10 ou mais PERFEITOS.',c=>concluiu(c)&&r(c)?.erros===2&&p(c)>=10),
  sec('rara','sem-vault','As Mãos Estão no Bolso','Vença uma fase com 10 acertos ou mais sem executar nenhum vault.',c=>concluiu(c)&&acertos(c)>=10&&['speed','kong','lazy','dash'].every(k=>m(c,k as Manobra)===0),'vault'),
  sec('rara','sem-perfect-infinito','Coração de Estudante','Percorra 500 m no infinito com zero PERFEITOS e pelo menos 10 acertos.',c=>infRun(c,500)&&p(c)===0&&acertos(c)>=10),
  sec('rara','um-tombo-um-resgate','A Gravidade Está Confusa','Complete um resgate de beirada e depois sofra uma queda fatal na mesma corrida.',c=>r(c)?.fim==='fell'&&n(r(c)?.resgates)>0,'mao'),
  sec('rara','fuga-apagado','A Borracha Guardou Rancor','Escape de um bote e seja apagado depois na mesma corrida.',c=>r(c)?.fim==='caught'&&n(r(c)?.fugas)>0,'borracha'),
  sec('incomum','combo-falha','O Show Acabou','Alcance combo 15 e termine a corrida em derrota.',c=>fails(c)&&n(r(c)?.combo)>=15,'raio'),
  sec('epica','quase-perfeito','Um Único Arranhão','Vença uma fase com exatamente um erro, pelo menos 15 PERFEITOS e precisão mínima de 90%.',c=>concluiu(c)&&r(c)?.erros===1&&p(c)>=15&&accuracy(c)>=90,'alvo'),
  sec('rara','prova-de-margem','Saiu no Lucro','Vença uma fase após escapar de um bote e executar pelo menos um Slide e um Safety Roll.',c=>concluiu(c)&&n(r(c)?.fugas)>0&&multi(c,['slide','roll']),'quadro'),
  sec('epica','nem-flow','Piloto sem Turbina','Percorra 1 km no infinito sem entrar no Flow Máximo e acerte pelo menos 20 manobras.',c=>infRun(c,1000)&&r(c)?.flowMaximo===0&&acertos(c)>=20,'raio'),
  sec('rara','acrobata-azarado','Aplausos e Tombo','Execute um Front Flip, um Wall Run e um Precision Jump e termine em queda fatal.',c=>r(c)?.fim==='fell'&&multi(c,['flip','wallrun','precision']),'mortal'),
  sec('rara','tres-vaults-sem-speed','Eu Faço do Meu Jeito','Execute Kong, Lazy e Dash Vault sem nenhum Speed Vault na mesma corrida.',c=>multi(c,['kong','lazy','dash'])&&m(c,'speed')===0,'vault'),
  sec('epica','final-de-cinema','Já Pode Rolar os Créditos','Vença uma fase com pelo menos um resgate, uma fuga, 10 PERFEITOS e combo 15.',c=>concluiu(c)&&n(r(c)?.resgates)>0&&n(r(c)?.fugas)>0&&p(c)>=10&&n(r(c)?.combo)>=15,'quadro'),
];

// Validações de elegibilidade, persistência e segredos continuam no motor original.
