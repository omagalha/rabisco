import { EXPANSAO } from './expansao';
import { DIARIAS, DOS_NOVOS } from './reservadas';
import { type Conquista, type Categoria, type Raridade, type Contexto, type Manobra, MANOBRAS } from './tipos';
import { n, concluiu, morreu, corrida, feitas, estrelas, estrelasOriginais, desafios, desafiosOriginais, total, soma, melhorCombo, melhorPrecisao, viu, moveNaCorrida, variedade } from './metricas';
const c = (id:string,nome:string,descricao:string,categoria:Categoria,raridade:Raridade,icone:string,meta:number,medir:Conquista['medir'],oculta=false):Conquista => ({id,nome,descricao,categoria,raridade,icone,meta,medir,oculta});
const bool = (f:(x:Contexto)=>boolean) => (x:Contexto)=>Number(f(x));
const camp = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='caderno') => c(id,nome,desc,'campanha',r,i,meta,f);
const park = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='salto') => c(id,nome,desc,'parkour',r,i,meta,f);
const flow = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='raio') => c(id,nome,desc,'flow',r,i,meta,f);
const inf = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='bandeira') => c(id,nome,desc,'infinito',r,i,meta,f);
const bor = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='borracha') => c(id,nome,desc,'borracha',r,i,meta,f);
const car = (id:string,nome:string,desc:string,meta:number,f:Conquista['medir'],r:Raridade='comum',i='lapis') => c(id,nome,desc,'carreira',r,i,meta,f);
const sec = (id:string,nome:string,desc:string,f:(x:Contexto)=>boolean,r:Raridade='rara',i='interrogacao')=>c(id,nome,desc,'segredo',r,i,1,bool(f),true);

// IDs são contrato de save: nunca renomeie ou recicle identificadores que já foram publicados.
export const CATALOGO_V1: readonly Conquista[] = [
  // 01–18 | Campanha. As três metas de páginas eram 5, 10 e 15: abriam sempre junto com a do caderno, porque um só destrava o outro. Os IDs ficaram
  camp('primeiro-rabisco','Primeiro Rabisco','Conclua sua primeira fase da campanha.',1,feitas),
  camp('cinco-paginas','Primeiras Páginas','Conclua 3 fases diferentes da campanha.',3,feitas),
  camp('dez-paginas','Virando Páginas','Conclua 8 fases diferentes da campanha.',8,feitas,'incomum'),
  camp('quinze-paginas','História em Movimento','Conclua 12 fases diferentes da campanha.',12,feitas,'rara'),
  camp('caderno-escolar','Saí da Escola','Conclua as cinco fases de O Primeiro Rabisco.',5,x=>feitas(x,'caderno-1'),'incomum'),
  camp('caderno-projeto','Fora das Linhas','Conclua as cinco fases do segundo caderno.',5,x=>feitas(x,'caderno-2'),'rara','compasso'),
  camp('caderno-gibi','Fora do Quadro','Conclua as cinco fases do terceiro caderno.',5,x=>feitas(x,'caderno-3'),'epica','quadro'),
  camp('cinco-estrelas','Brilhou no Papel','Acumule 5 estrelas na campanha.',5,estrelas,'comum','estrela'),
  camp('quinze-estrelas','Constelação de Grafite','Acumule 15 estrelas na campanha.',15,estrelas,'incomum','estrela'),
  camp('trinta-estrelas','Céu de Rabiscos','Acumule 30 estrelas na campanha.',30,estrelas,'rara','estrela'),
  camp('quarenta-cinco-estrelas','Cadernos Impecáveis','Conquiste as 45 estrelas dos três primeiros cadernos.',45,estrelasOriginais,'lendaria','estrela'),
  camp('escola-impecavel','Aluno Nota Dez','Conquiste as 15 estrelas do primeiro caderno.',15,x=>estrelas(x,'caderno-1'),'epica','estrela'),
  camp('projeto-impecavel','Projeto Perfeito','Conquiste as 15 estrelas do segundo caderno.',15,x=>estrelas(x,'caderno-2'),'epica','compasso'),
  camp('gibi-impecavel','Página de Colecionador','Conquiste as 15 estrelas do terceiro caderno.',15,x=>estrelas(x,'caderno-3'),'epica','quadro'),
  camp('primeiro-desafio','Tarefa Entregue','Conclua um desafio opcional da campanha.',1,desafios,'comum','check'),
  camp('dez-desafios','Dever de Casa','Conclua 10 desafios opcionais da campanha.',10,desafios,'incomum','check'),
  camp('vinte-cinco-desafios','Trabalho Extra','Conclua 25 desafios opcionais da campanha.',25,desafios,'rara','check'),
  camp('quarenta-cinco-desafios','Até a Última Questão','Conclua 45 desafios opcionais nos três primeiros cadernos.',45,desafiosOriginais,'lendaria','check'),

  // 19–38 | Parkour: as 14 Move reais, inclusive salto básico
  ...([
    ['speed','Passou Voando','Speed Vault','vault'],
    ['kong','Mãos Primeiro','Kong Vault','vault'],
    ['lazy','Sem Pressa','Lazy Vault','vault'],
    ['dash','Pés à Frente','Dash Vault','vault'],
    ['wallrun','Desafiando a Gravidade','Wall Run','parede'],
    ['climb','A Subida é Minha','Wall Climb','parede'],
    ['flip','Virou o Mundo','Front Flip','mortal'],
    ['roll','Rolando no Papel','Safety Roll','rolo'],
    ['slide','Por Baixo de Tudo','Slide','slide'],
    ['precision','Na Ponta do Pé','Precision Jump','alvo'],
    ['jump','Primeiro Salto','salto comum','salto'],
    ['mola','Pulo de Mola','Spring Jump','mola'],
    ['dobra','Além da Dobra','Page Leap','dobra'],
    ['barreira','Lápis? Que Lápis?','Hurdle','lapis']
  ] as readonly (readonly [Manobra,string,string,string])[]).map(([m,nome,mov,icone])=>park('move-'+m,nome,'Execute '+mov+' com sucesso.',1,x=>viu(x,m),'comum',icone)),
  park('quatro-vaults','Repertório Completo','Execute os quatro tipos de vault em uma mesma corrida.',4,x=>(['speed','kong','lazy','dash'] as const).filter(m=>moveNaCorrida(x,m)>0).length,'incomum','vault'),
  park('seis-manobras','Improviso','Execute 6 tipos de manobra em uma mesma corrida.',6,variedade,'comum'),
  park('dez-manobras','Acrobata de Tinta','Execute 10 tipos de manobra em uma mesma corrida.',10,variedade,'incomum'),
  park('todas-manobras','Mestre do Parkour','Descubra as 14 manobras disponíveis.',MANOBRAS.length,x=>x.estado.manobrasVistas.length,'rara'),
  park('cinco-wallrun','Parede é Pista','Execute 5 Wall Runs em uma mesma corrida.',5,x=>moveNaCorrida(x,'wallrun'),'incomum','parede'),
  park('cinco-precision','Precisão Milimétrica','Execute 5 Precision Jumps em uma mesma corrida.',5,x=>moveNaCorrida(x,'precision'),'incomum','alvo'),

  // 39–53 | Flow e precisão
  ...([
    [3,'Pegou o Ritmo','comum'],[6,'No Embalo','comum'],[10,'Em Sintonia','incomum'],
    [15,'Flow Máximo','incomum'],[30,'Uma Linha Só','rara'],[50,'Risco Contínuo','epica'],[100,'Não Tem Freio','lendaria']
  ] as const).map(([meta,nome,r])=>flow('combo-'+meta,nome,'Alcance um combo de '+meta+' em uma corrida.',meta,melhorCombo,r)),
  ...([
    [3,'Três na Mosca','comum'],[5,'Mão Firme','incomum'],[10,'Pulso de Ferro','rara'],[20,'Traço de Mestre','lendaria']
  ] as const).map(([meta,nome,r])=>flow('perfeitos-seguidos-'+meta,nome,'Faça '+meta+' PERFEITOS consecutivos em uma corrida.',meta,x=>n(corrida(x)?.sequencia),r,'alvo')),
  ...([
    [10,'Tinta Veloz','incomum'],[30,'Turbina de Grafite','rara'],[60,'Minuto de Flow','epica']
  ] as const).map(([meta,nome,r])=>flow('flow-tempo-'+meta,nome,'Acumule '+meta+' segundos em Flow Máximo em uma mesma corrida.',meta,x=>Math.max(n(corrida(x)?.flowMaximo),n(x.save.semFim?.flowMaximo)),r)),
  flow('precisao-95','Caneta Cirúrgica','Alcance 95% de precisão numa vitória de campanha ou corrida infinita de pelo menos 250 m.',95,melhorPrecisao,'epica','alvo'),

  // 54–68 | Sem Última Página
  inf('primeiro-infinito','Sem Última Página','Registre sua primeira corrida no modo infinito.',1,x=>n(x.save.semFim?.partidas)),
  ...([
    [100,'Saiu da Margem','comum'],[250,'Pé na Página','comum'],[500,'Meio Quilômetro de Tinta','incomum'],
    [1000,'Quilômetro Rabiscado','incomum'],[2000,'Corredor de Caderno','rara'],[3000,'Sem Ponto Final','rara'],
    [5000,'Maratonista de Papel','epica'],[10000,'Fim? Que Fim?','lendaria']
  ] as const).map(([meta,nome,r])=>inf('infinito-distancia-'+meta,nome,'Percorra '+(meta>=1000?(meta/1000)+' km':meta+' m')+' em uma única corrida infinita.',meta,x=>Math.max(n(x.save.semFim?.distancia),x.corrida?.modo==='infinito'?n(corrida(x)?.metros):0),r)),
  inf('infinito-total-10km','Caderno de Bordo','Acumule 10 km no modo infinito.',10000,x=>n(x.save.semFim?.metros),'incomum'),
  inf('infinito-total-50km','Atlas de Rabiscos','Acumule 50 km no modo infinito.',50000,x=>n(x.save.semFim?.metros),'epica'),
  ...([
    [60,'Um Minuto Vivo','comum'],[300,'Cinco Minutos de Fuga','rara'],[600,'Dez Minutos sem Apagar','epica']
  ] as const).map(([meta,nome,r])=>inf('infinito-tempo-'+meta,nome,'Sobreviva '+(meta/60)+' min em uma única corrida infinita.',meta,x=>Math.max(n(x.save.semFim?.tempo),x.corrida?.modo==='infinito'?n(corrida(x)?.tempo):0),r,'relogio')),
  inf('infinito-pontos-100k','O Papel Vale Ouro','Marque 100.000 pontos em uma única corrida infinita.',100000,x=>Math.max(n(x.save.semFim?.pontos),x.corrida?.modo==='infinito'?n(corrida(x)?.pontos):0),'epica','trofeu'),

  // 69–80 | Borracha e sobrevivência
  bor('primeiro-apagado','Apagaram Meu Risco','Seja alcançado pela borracha pela primeira vez.',1,x=>soma(x,'apagado')),
  bor('dez-apagados','Borracha, de Novo?','Seja alcançado pela borracha 10 vezes ao longo das partidas.',10,x=>soma(x,'apagado'),'incomum'),
  bor('primeira-queda','O Chão Sumiu','Sofra sua primeira queda fatal.',1,x=>soma(x,'quedas'),'comum','buraco'),
  bor('primeiro-resgate','Ainda Estou Aqui','Faça seu primeiro resgate completo de uma beirada.',1,x=>soma(x,'resgates'),'incomum','mao'),
  bor('cinco-resgates','Agarra, Rabisco!','Complete 5 resgates de beirada em qualquer modo oficial.',5,x=>soma(x,'resgates'),'rara','mao'),
  bor('vinte-cinco-resgates','Dedos de Aço','Complete 25 resgates de beirada em qualquer modo oficial.',25,x=>soma(x,'resgates'),'epica','mao'),
  bor('primeira-fuga','Por um Triz','Escape do bote da borracha pela primeira vez.',1,x=>soma(x,'fugas'),'incomum'),
  bor('cinco-fugas','Escorregadio','Escape de 5 botes ao longo das partidas.',5,x=>soma(x,'fugas'),'rara'),
  bor('vinte-cinco-fugas','Inapagável','Escape de 25 botes ao longo das partidas.',25,x=>soma(x,'fugas'),'epica'),
  bor('resgate-vitoria','Voltei do Abismo','Vença uma fase após completar pelo menos um resgate de beirada.',1,bool(x=>concluiu(x)&&n(corrida(x)?.resgates)>0),'rara','mao'),
  bor('fuga-vitoria','Não Hoje, Borracha','Vença uma fase após escapar de um bote.',1,bool(x=>concluiu(x)&&n(corrida(x)?.fugas)>0),'rara'),
  bor('duas-fugas-corrida','Duas Vidas de Tinta','Escape de dois botes na mesma corrida.',2,x=>n(corrida(x)?.fugas),'rara'),

  // 81–90 | Carreira (contadores históricos existentes)
  ...([
    [10,'Criou o Hábito','comum'],[50,'Caderno Usado','incomum'],[100,'Tinta Não Acaba','rara']
  ] as const).map(([meta,nome,r])=>car('carreira-partidas-'+meta,nome,'Registre '+meta+' partidas oficiais, somando campanha e infinito.',meta,x=>soma(x,'partidas'),r)),
  car('carreira-vitorias-10','Veterano de Página','Vença 10 corridas de campanha (repetições contam).',10,x=>total(x,'vitorias'),'incomum','trofeu'),
  car('carreira-vitorias-50','Professor de Parkour','Vença 50 corridas de campanha (repetições contam).',50,x=>total(x,'vitorias'),'epica','trofeu'),
  car('carreira-5km','Muito Chão de Papel','Acumule 5 km entre campanha e modo infinito.',5000,x=>soma(x,'metros'),'comum','bandeira'),
  car('carreira-25km','Viagem de Grafite','Acumule 25 km entre campanha e modo infinito.',25000,x=>soma(x,'metros'),'rara','bandeira'),
  car('carreira-perfeitos-100','Cem Traços Certos','Faça 100 PERFEITOS ao longo da campanha.',100,x=>total(x,'perfeitos'),'incomum','alvo'),
  car('carreira-perfeitos-500','Quinhentos Traços Certos','Faça 500 PERFEITOS ao longo da campanha.',500,x=>total(x,'perfeitos'),'rara','alvo'),
  car('carreira-hora','Uma Hora de Rabisco','Acumule 60 minutos de gameplay registrada entre os dois modos.',3600,x=>total(x,'tempo')+n(x.save.semFim?.segundos),'rara','relogio'),

  // 91–100 | Segredos: nome, descrição e progresso ocultos até a conquista
  sec('segredo-noob','Noob','Sofra uma derrota antes de percorrer 40 metros.',x=>{const r=corrida(x);return !!r&&morreu(r)&&r.metros<40;},'comum','buraco'),
  sec('segredo-gravidade','A Gravidade Mandou Lembranças','Caia fatalmente antes dos 100 metros.',x=>{const r=corrida(x);return !!r&&r.fim==='fell'&&r.metros<100;},'incomum','buraco'),
  sec('segredo-quase','Faltou um Risco','Perca uma corrida de campanha após chegar a pelo menos 95% do percurso.',x=>x.corrida?.modo==='campanha'&&morreu(corrida(x))&&n(corrida(x)?.pct)>=95,'rara','bandeira'),
  sec('segredo-recuperacao','Recuperação Paralela','Vença uma fase depois de cometer pelo menos 3 erros.',x=>concluiu(x)&&n(corrida(x)?.erros)>=3),
  sec('segredo-sem-rasura','Sem Rasura','Vença uma fase sem erros, com 95% de precisão ou mais e pelo menos 15 acertos.',x=>{const r=corrida(x);return !!r&&concluiu(x)&&r.erros===0&&n(r.precisao)>=95&&r.notas.slice(1,4).reduce((a,b)=>a+n(b),0)>=15;},'epica','alvo'),
  sec('segredo-um-erro','Só um Rabisco Torto','Percorra pelo menos 1 km no infinito cometendo exatamente um erro.',x=>x.corrida?.modo==='infinito'&&n(corrida(x)?.umErro)>=1000,'epica'),
  sec('segredo-economia','O Importante é Passar','Vença uma fase com no máximo 3 PERFEITOS.',x=>concluiu(x)&&n(corrida(x)?.notas[3])<=3,'rara'),
  sec('segredo-dramatico','Isso Daria um Quadrinho','Complete um resgate de beirada e escape de um bote na mesma corrida.',x=>n(corrida(x)?.resgates)>0&&n(corrida(x)?.fugas)>0,'rara','quadro'),
  sec('segredo-perseguicao','Ela Ainda Está Atrás','Percorra 1 km no infinito e escape de um bote durante a mesma corrida.',x=>x.corrida?.modo==='infinito'&&n(corrida(x)?.metros)>=1000&&n(corrida(x)?.fugas)>0,'rara'),
  sec('segredo-lenco','O Original Nunca Sai de Moda','Vença uma fase usando a skin original com lenço vermelho e traço de caneta.',x=>{const s=x.corrida?.skin;return concluiu(x)&&!!s&&(!s.preset||s.preset==='rabisco')&&(!s.lenco||s.lenco==='lenco-classico')&&s.acc==='cachecol'&&s.cor==='vermelho'&&s.traco==='caneta';},'incomum','lenco'),
];

// Ordem do álbum e do cadastro. Um pacote novo entra no fim: basta outra lista aqui
const UNIDADE: readonly [NonNullable<Conquista['unidade']>, string][] = [
  ['m', 'infinito-distancia-100 infinito-distancia-250 infinito-distancia-500 infinito-distancia-1000 infinito-distancia-2000 infinito-distancia-3000 infinito-distancia-5000 infinito-distancia-10000 infinito-total-10km infinito-total-50km carreira-5km carreira-25km v2-distancia-750 v2-distancia-1500 v2-distancia-7500 v2-total-100km v2-50km v2-150km'],
  ['s', 'flow-tempo-10 flow-tempo-30 flow-tempo-60 v2-flow-120 infinito-tempo-60 infinito-tempo-300 infinito-tempo-600 carreira-hora v2-tempo-total-2h v2-5h v2-10h'], ['%', 'precisao-95'],
], UN = new Map(UNIDADE.flatMap(([u, l]) => l.split(' ').map(id => [id, u] as const)));
const TUDO: readonly Conquista[] = [...CATALOGO_V1, ...EXPANSAO, ...DIARIAS, ...DOS_NOVOS].map(d => UN.has(d.id) ? { ...d, unidade: UN.get(d.id) } : d);
export const CATALOGO: readonly Conquista[] = TUDO.filter(d => !d.reserva);
export const RESERVADAS: readonly Conquista[] = TUDO.filter(d => d.reserva);
