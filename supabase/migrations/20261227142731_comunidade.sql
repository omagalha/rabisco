-- v0.29.0: perfil público, corridas conferidas e rankings.
-- O que o aparelho diz (nível, estrelas, figurinhas) fica marcado como declarado e nunca entra em ranking.
-- Marca só nasce de corrida refeita no servidor: quem grava é a função `corrida`, com a chave de serviço. O cliente não escreve em nenhuma tabela daqui.

create table interno.perfis (
  dono uuid primary key references public.jogadores (id) on delete cascade,
  publico boolean not null default false,                 -- desligado até a pessoa pedir. Só perfil público aparece em busca ou ranking
  mostra text[] not null default '{nivel,campanha,figurinhas,recordes,entrada}' check (mostra <@ '{nivel,campanha,figurinhas,recordes,entrada}'::text[]),
  vitrine jsonb not null default '{}'::jsonb,              -- declarado pelo aparelho: nível, título, estrelas, cadernos, até três figurinhas
  mudou_em timestamptz not null default now()
);
create table interno.largadas (                            -- corrida valendo no modo sem fim: a pista só é sorteada na hora de largar
  id uuid primary key default gen_random_uuid(),
  dono uuid not null references public.jogadores (id) on delete cascade,
  semente text not null, aberta_em timestamptz not null default now(), usada_em timestamptz
);
create index largadas_dono on interno.largadas (dono, aberta_em desc);
create table interno.corridas (
  id bigint generated always as identity primary key,
  dono uuid not null references public.jogadores (id) on delete cascade,
  largada uuid unique references interno.largadas (id) on delete set null,
  modo text not null check (modo in ('infinito', 'dia', 'campanha')),
  pista text not null, fisica integer not null,
  digital text not null,                                   -- impressão da pista com os gestos: a mesma corrida não entra duas vezes, nem por outra conta (veja digitais)
  codigo text not null check (length(codigo) <= 24000),    -- a gravação, para conferir de novo
  passos integer not null, pontos integer not null, metros integer not null, precisao integer not null, erros integer not null,
  situacao text not null default 'valida' check (situacao in ('valida', 'revisao', 'removida')),
  sinais jsonb not null default '{}'::jsonb,
  feita_em timestamptz not null default now()
);
create table interno.digitais (digital text primary key, dono uuid not null references public.jogadores (id) on delete cascade, feita_em timestamptz not null default now()); -- continua aqui mesmo depois de a gravação ser podada
create index digitais_dono on interno.digitais (dono);
create index corridas_pista on interno.corridas (pista) where situacao <> 'removida';
create index corridas_dono on interno.corridas (dono, feita_em desc);
create table interno.marcas (                              -- a melhor de cada pessoa em cada tabela. Uma linha por posição: a leitura não soma nada
  tabela text not null, criterio text not null check (criterio in ('distancia', 'pontos', 'tempo', 'precisao')), periodo text not null,
  dono uuid not null references public.jogadores (id) on delete cascade,
  valor integer not null,                                  -- o número que aparece. Em 'tempo', passos de 1/120 s
  ordem bigint not null,                                   -- maior é melhor, já com o desempate dentro
  corrida bigint not null references interno.corridas (id) on delete cascade,
  feita_em timestamptz not null default now(),
  primary key (tabela, criterio, periodo, dono)
);
create index marcas_ordem on interno.marcas (tabela, criterio, periodo, ordem desc, feita_em, dono); -- empate total: quem fez primeiro
create index marcas_corrida on interno.marcas (corrida);
create index marcas_dono on interno.marcas (dono);
create table interno.uso_corridas (dono uuid primary key references public.jogadores (id) on delete cascade, dia date not null, largadas integer not null default 0, envios integer not null default 0, buscas integer not null default 0, ultimo timestamptz not null default '-infinity');
alter table interno.perfis enable row level security; alter table interno.largadas enable row level security; alter table interno.corridas enable row level security; alter table interno.marcas enable row level security; alter table interno.digitais enable row level security; alter table interno.uso_corridas enable row level security;
revoke all on table interno.perfis, interno.largadas, interno.corridas, interno.marcas, interno.digitais, interno.uso_corridas from public, anon, authenticated;
create index jogadores_busca on public.jogadores (apelido_chave text_pattern_ops);

-- Quanto cada conta já pediu hoje. Passou do teto, recusa: protege o plano e o banco
create function interno.gasta(p_dono uuid, p_que text) returns void language plpgsql security definer set search_path = '' as $$
declare u interno.uso_corridas; hoje date := (now() at time zone 'utc')::date;
begin
  insert into interno.uso_corridas as x (dono, dia) values (p_dono, hoje) on conflict (dono) do update set dia = hoje,
    largadas = case when x.dia = hoje then x.largadas else 0 end, envios = case when x.dia = hoje then x.envios else 0 end, buscas = case when x.dia = hoje then x.buscas else 0 end returning * into u;
  if p_que = 'largadas' and u.largadas >= 300 or p_que = 'envios' and u.envios >= 200 or p_que = 'buscas' and u.buscas >= 1000 then raise exception 'muitos_hoje' using errcode = 'PT429'; end if;
  if p_que = 'envios' and u.ultimo > now() - interval '2 seconds' then raise exception 'devagar' using errcode = 'PT429'; end if;
  update interno.uso_corridas x set largadas = x.largadas + (p_que = 'largadas')::int, envios = x.envios + (p_que = 'envios')::int, buscas = x.buscas + (p_que = 'buscas')::int, ultimo = case when p_que = 'envios' then now() else x.ultimo end where x.dono = p_dono;
end $$;

create function interno.eu() returns uuid language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  if not exists (select 1 from public.jogadores j where j.id = auth.uid()) then raise exception 'sem_ficha' using errcode = 'PT401'; end if;
  return auth.uid();
end $$;

-- ——— Perfil ———
create function interno.vitrine_boa(v jsonb) returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(v) = 'object' and pg_column_size(v) < 900
    and not exists (select 1 from jsonb_object_keys(v) k where k not in ('nivel', 'titulo', 'estrelas', 'cadernos', 'figurinhas'))
    and coalesce(v ->> 'nivel', '1') ~ '^\d{1,3}$' and coalesce(v ->> 'estrelas', '0') ~ '^\d{1,3}$' and coalesce(v ->> 'cadernos', '0') ~ '^\d{1,2}$'
    and coalesce(v ->> 'titulo', '') ~ '^[a-z0-9-]{0,40}$'
    and (not v ? 'figurinhas' or jsonb_typeof(v -> 'figurinhas') = 'array')
    and (not v ? 'figurinhas' or (jsonb_array_length(case when jsonb_typeof(v -> 'figurinhas') = 'array' then v -> 'figurinhas' else '[]' end) <= 3
      and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v -> 'figurinhas') = 'array' then v -> 'figurinhas' else '[]' end) f where jsonb_typeof(f) <> 'string' or (f #>> '{}') !~ '^[a-z0-9-]{1,40}$')))
$$;

-- O que os outros veem. Nunca sai daqui: e-mail, id da conta, id da corrida, situação de revisão
create function interno.cartao(p_dono uuid, p_dono_ve boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('apelido', j.apelido, 'codigo', j.codigo, 'aparencia', j.aparencia, 'publico', p.publico, 'mostra', case when p_dono_ve then to_jsonb(p.mostra) end,
    'nivel', case when 'nivel' = any (p.mostra) then p.vitrine -> 'nivel' end, 'titulo', case when 'nivel' = any (p.mostra) then p.vitrine -> 'titulo' end,
    'estrelas', case when 'campanha' = any (p.mostra) then p.vitrine -> 'estrelas' end, 'cadernos', case when 'campanha' = any (p.mostra) then p.vitrine -> 'cadernos' end,
    'escolhidas', case when p_dono_ve then p.vitrine -> 'figurinhas' end,
    'figurinhas', case when 'figurinhas' = any (p.mostra) then p.vitrine -> 'figurinhas' end,
    'entrada', case when 'entrada' = any (p.mostra) then to_jsonb(to_char(j.criado_em at time zone 'America/Sao_Paulo', 'YYYY-MM')) end,
    'recordes', case when 'recordes' = any (p.mostra) then coalesce((select jsonb_agg(jsonb_build_object('tabela', m.tabela, 'criterio', m.criterio, 'valor', m.valor) order by m.feita_em desc) from (select * from interno.marcas m where m.dono = p_dono and m.periodo = 'sempre' and m.tabela like 'infinito/%' order by m.feita_em desc limit 6) m), '[]') end,
    'fases', case when 'recordes' = any (p.mostra) then (select count(distinct m.tabela) from interno.marcas m where m.dono = p_dono and m.tabela like 'fase/%' and m.criterio = 'tempo') end))
  from public.jogadores j join interno.perfis p on p.dono = j.id where j.id = p_dono
$$;
create function interno.meu_perfil() returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); begin return interno.cartao(eu, true); end $$; -- null: ainda não criou
create function interno.salva_perfil(p_publico boolean, p_mostra text[], p_vitrine jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); m text[];
begin
  select coalesce(array_agg(distinct x), '{}') into m from unnest(p_mostra) x;
  if p_publico is null or not (m <@ '{nivel,campanha,figurinhas,recordes,entrada}'::text[]) or not coalesce(interno.vitrine_boa(p_vitrine), false) then raise exception 'perfil_invalido' using errcode = 'PT400'; end if;
  perform interno.gasta(eu, 'buscas');
  insert into interno.perfis as p (dono, publico, mostra, vitrine) values (eu, p_publico, m, p_vitrine) on conflict (dono) do update set publico = excluded.publico, mostra = excluded.mostra, vitrine = excluded.vitrine, mudou_em = now();
  return interno.cartao(eu, true);
end $$;
create function interno.ve_perfil(p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); d uuid;
begin
  perform interno.gasta(eu, 'buscas');
  select j.id into d from public.jogadores j join interno.perfis p on p.dono = j.id and p.publico where j.codigo = upper(p_codigo);
  return case when d is null then null else interno.cartao(d, false) end; -- não existe e está escondido dão a mesma resposta
end $$;
-- Começo do apelido (3 letras ou mais) ou o código inteiro. No máximo dez, e só quem é público
create function interno.busca(p_texto text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); k text := lower(translate(trim(p_texto), 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ', 'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn') collate "C");
begin
  if k is null or k !~ '^[a-z0-9_]{3,16}$' then raise exception 'busca_curta' using errcode = 'PT400'; end if;
  perform interno.gasta(eu, 'buscas');
  return coalesce((select jsonb_agg(jsonb_build_object('apelido', q.apelido, 'codigo', q.codigo, 'aparencia', q.aparencia) order by q.apelido_chave) from (
    select j.* from public.jogadores j join interno.perfis p on p.dono = j.id and p.publico where j.apelido_chave like replace(k, '_', '\_') || '%' or j.codigo = upper(k) order by j.apelido_chave limit 10) q), '[]');
end $$;

-- ——— Corridas valendo ———
create function interno.larga() returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); r interno.largadas; s text := ''; b bytea := extensions.gen_random_bytes(10); i int;
begin
  if not exists (select 1 from interno.perfis p where p.dono = eu and p.publico) then raise exception 'perfil_fechado' using errcode = 'PT403'; end if;
  perform interno.gasta(eu, 'largadas');
  delete from interno.largadas l where l.dono = eu and l.usada_em is null and l.aberta_em < now() - interval '1 day';
  for i in 0..9 loop s := s || substr('23456789bcdfghjkmnpqrstvwxz', 1 + get_byte(b, i) % 27, 1); end loop;
  insert into interno.largadas (dono, semente) values (eu, s) returning * into r;
  return jsonb_build_object('id', r.id, 'semente', r.semente);
end $$;
-- Antes de refazer: recusa barato o que nem precisa ser simulado. Só a chave de serviço chama
create function interno.abre_envio(p_dono uuid, p_modo text, p_largada uuid, p_semente text, p_passos integer, p_dia date) returns void language plpgsql security definer set search_path = '' as $$
declare l interno.largadas;
begin
  if not exists (select 1 from interno.perfis p where p.dono = p_dono and p.publico) then raise exception 'perfil_fechado' using errcode = 'PT403'; end if;
  perform interno.gasta(p_dono, 'envios');
  if p_modo = 'infinito' then
    select * into l from interno.largadas x where x.id = p_largada and x.dono = p_dono;
    if l.id is null or l.semente is distinct from p_semente then raise exception 'sem_largada' using errcode = 'PT409'; end if;
    if l.usada_em is not null then raise exception 'corrida_repetida' using errcode = 'PT409'; end if;
    if l.aberta_em < now() - interval '1 day' then raise exception 'largada_vencida' using errcode = 'PT409'; end if;
    if now() < l.aberta_em + make_interval(secs => p_passos / 120.0 - 2) then raise exception 'rapido_demais' using errcode = 'PT409'; end if; -- terminou antes de dar tempo de correr
  elsif p_modo = 'dia' then -- a data é a do aparelho: vale do primeiro fuso ao último, com duas horas para terminar
    if p_dia is null or p_dia > (now() at time zone 'utc' + interval '14 hours')::date or p_dia < (now() at time zone 'utc' - interval '14 hours')::date then raise exception 'fora_do_dia' using errcode = 'PT409'; end if;
  end if;
end $$;
create function interno.poe_marca(p_tabela text, p_criterio text, p_periodo text, p_dono uuid, p_valor integer, p_ordem bigint, p_corrida bigint) returns boolean language sql security definer set search_path = '' as $$
  with x as (insert into interno.marcas as m (tabela, criterio, periodo, dono, valor, ordem, corrida) values (p_tabela, p_criterio, p_periodo, p_dono, p_valor, p_ordem, p_corrida)
    on conflict (tabela, criterio, periodo, dono) do update set valor = excluded.valor, ordem = excluded.ordem, corrida = excluded.corrida, feita_em = now() where excluded.ordem > m.ordem returning 1) select exists (select 1 from x)
$$;
create function interno.semana(t timestamptz) returns text language sql stable set search_path = '' as $$ select to_char(t at time zone 'America/Sao_Paulo', 'IYYY"-S"IW') $$;
create function interno.marca_corrida(c interno.corridas) returns text[] language plpgsql security definer set search_path = '' as $$
declare t text; n text[] := '{}'; per text;
begin
  if c.modo = 'infinito' then t := 'infinito/' || split_part(c.pista, ':', 1) || '/f' || c.fisica;
    foreach per in array array['sempre', interno.semana(c.feita_em)] loop
      if interno.poe_marca(t, 'distancia', per, c.dono, c.metros, c.metros::bigint * 100000000 + c.pontos, c.id) then n := n || ('distancia/' || per); end if;
      if interno.poe_marca(t, 'pontos', per, c.dono, c.pontos, c.pontos::bigint * 1000000 + c.metros, c.id) then n := n || ('pontos/' || per); end if;
    end loop;
  else t := case c.modo when 'dia' then 'dia/' else 'fase/' end || c.pista || '/f' || c.fisica;
    if interno.poe_marca(t, 'tempo', 'sempre', c.dono, c.passos, -c.passos::bigint * 100000000 + c.pontos, c.id) then n := n || 'tempo/sempre'::text; end if;
    if interno.poe_marca(t, 'pontos', 'sempre', c.dono, c.pontos, c.pontos::bigint * 1000000 - c.passos, c.id) then n := n || 'pontos/sempre'::text; end if;
    if c.modo = 'campanha' and interno.poe_marca(t, 'precisao', 'sempre', c.dono, c.precisao, c.precisao::bigint * 100000000 + c.pontos, c.id) then n := n || 'precisao/sempre'::text; end if;
  end if;
  return n;
end $$;
-- As melhores de outras pessoas nesta pista, para comparar os gestos: cópia com retoques vai para revisão
create function interno.vizinhas(p_dono uuid, p_pista text) returns setof text language sql stable security definer set search_path = '' as $$
  select c.codigo from interno.corridas c where c.pista = p_pista and c.dono <> p_dono and c.situacao <> 'removida' order by c.id desc limit 20
$$;
create function interno.registra_corrida(p_dono uuid, p_largada uuid, p_modo text, p_pista text, p_fisica integer, p_digital text, p_codigo text, p_r jsonb, p_situacao text, p_sinais jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c interno.corridas; n text[] := '{}';
begin
  if p_situacao not in ('valida', 'revisao') then raise exception 'situacao' using errcode = 'PT400'; end if;
  if p_largada is not null then update interno.largadas l set usada_em = now() where l.id = p_largada and l.dono = p_dono and l.usada_em is null; if not found then raise exception 'corrida_repetida' using errcode = 'PT409'; end if; end if;
  insert into interno.digitais (digital, dono) values (p_digital, p_dono) on conflict do nothing; if not found then raise exception 'corrida_repetida' using errcode = 'PT409'; end if;
  insert into interno.corridas (dono, largada, modo, pista, fisica, digital, codigo, passos, pontos, metros, precisao, erros, situacao, sinais)
    values (p_dono, p_largada, p_modo, p_pista, p_fisica, p_digital, p_codigo, (p_r ->> 'passos')::int, (p_r ->> 'pontos')::int, (p_r ->> 'metros')::int, (p_r ->> 'precisao')::int, (p_r ->> 'erros')::int, p_situacao, p_sinais) returning * into c;
  if c.situacao = 'valida' then n := interno.marca_corrida(c); end if;
  -- só fica a gravação que sustenta uma marca, a que espera revisão e as 5 últimas
  delete from interno.corridas x where x.dono = p_dono and x.situacao = 'valida' and not exists (select 1 from interno.marcas m where m.corrida = x.id) and x.id not in (select y.id from interno.corridas y where y.dono = p_dono order by y.id desc limit 5);
  return jsonb_build_object('situacao', c.situacao, 'novas', to_jsonb(n));
end $$;
-- Moderação, só pelo painel: tira uma corrida (e a marca), ou aceita uma que estava em revisão. A marca anterior volta se a gravação dela ainda existir
create function interno.julga(p_corrida bigint, p_situacao text) returns void language plpgsql security definer set search_path = '' as $$
declare c interno.corridas; q interno.corridas;
begin
  update interno.corridas x set situacao = p_situacao where x.id = p_corrida returning * into c; if c.id is null then raise exception 'nao_achei'; end if;
  if p_situacao <> 'valida' then delete from interno.marcas m where m.corrida = c.id; for q in select * from interno.corridas x where x.dono = c.dono and x.pista = c.pista and x.situacao = 'valida' loop perform interno.marca_corrida(q); end loop; else perform interno.marca_corrida(c); end if;
end $$;

-- ——— Rankings ——— vinte por folha, a partir de onde parou. Sem contar linhas puladas: a página mil custa o mesmo que a primeira
create function interno.ranking(p_tabela text, p_criterio text, p_periodo text, p_depois jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := interno.eu(); per text := case when p_periodo = 'semana' then interno.semana(now()) else 'sempre' end; o bigint := (p_depois ->> 'ordem')::bigint; f timestamptz := (p_depois ->> 'em')::timestamptz; k text := p_depois ->> 'codigo'; pos integer := coalesce((p_depois ->> 'pos')::int, 0); l jsonb; mim interno.marcas; meu jsonb;
begin
  perform interno.gasta(eu, 'buscas');
  select coalesce(jsonb_agg(jsonb_build_object('apelido', q.apelido, 'codigo', q.codigo, 'aparencia', q.aparencia, 'valor', q.valor, 'eu', q.dono = eu, 'ordem', q.ordem::text, 'em', q.feita_em) order by q.ordem desc, q.feita_em, q.codigo), '[]') into l from (
    select m.dono, m.valor, m.ordem, m.feita_em, j.apelido, j.codigo, j.aparencia from interno.marcas m join interno.perfis p on p.dono = m.dono and p.publico and 'recordes' = any (p.mostra) join public.jogadores j on j.id = m.dono
    where m.tabela = p_tabela and m.criterio = p_criterio and m.periodo = per and (o is null or m.ordem < o or m.ordem = o and (m.feita_em > f or m.feita_em = f and j.codigo > k))
    order by m.ordem desc, m.feita_em, j.codigo limit 20) q;
  if o is null then select * into mim from interno.marcas m where m.tabela = p_tabela and m.criterio = p_criterio and m.periodo = per and m.dono = eu;
    if mim.dono is not null then meu := jsonb_build_object('valor', mim.valor, 'pos', 1 + (select count(*) from interno.marcas m join interno.perfis p on p.dono = m.dono and p.publico and 'recordes' = any (p.mostra) where m.tabela = p_tabela and m.criterio = p_criterio and m.periodo = per and (m.ordem > mim.ordem or m.ordem = mim.ordem and m.feita_em < mim.feita_em))); end if; end if;
  return jsonb_build_object('linhas', l, 'meu', meu, 'periodo', per, 'mais', jsonb_array_length(l) = 20);
end $$;

-- Portas da API: quem chama usa os próprios poderes; o trabalho é das funções de dentro
create function public.meu_perfil() returns jsonb language sql security invoker set search_path = '' as $$ select interno.meu_perfil() $$;
create function public.salvar_perfil(p_publico boolean, p_mostra text[], p_vitrine jsonb) returns jsonb language sql security invoker set search_path = '' as $$ select interno.salva_perfil(p_publico, p_mostra, p_vitrine) $$;
create function public.ver_perfil(p_codigo text) returns jsonb language sql security invoker set search_path = '' as $$ select interno.ve_perfil(p_codigo) $$;
create function public.buscar_jogadores(p_texto text) returns jsonb language sql security invoker set search_path = '' as $$ select interno.busca(p_texto) $$;
create function public.largar() returns jsonb language sql security invoker set search_path = '' as $$ select interno.larga() $$;
create function public.ranking(p_tabela text, p_criterio text, p_periodo text default 'sempre', p_depois jsonb default null) returns jsonb language sql security invoker set search_path = '' as $$ select interno.ranking(p_tabela, p_criterio, p_periodo, p_depois) $$;
create function public.corridas_vizinhas(p_dono uuid, p_pista text) returns setof text language sql security invoker set search_path = '' as $$ select interno.vizinhas(p_dono, p_pista) $$;
create function public.abrir_envio(p_dono uuid, p_modo text, p_largada uuid, p_semente text, p_passos integer, p_dia date) returns void language sql security invoker set search_path = '' as $$ select interno.abre_envio(p_dono, p_modo, p_largada, p_semente, p_passos, p_dia) $$;
create function public.registrar_corrida(p_dono uuid, p_largada uuid, p_modo text, p_pista text, p_fisica integer, p_digital text, p_codigo text, p_r jsonb, p_situacao text, p_sinais jsonb) returns jsonb language sql security invoker set search_path = '' as $$ select interno.registra_corrida(p_dono, p_largada, p_modo, p_pista, p_fisica, p_digital, p_codigo, p_r, p_situacao, p_sinais) $$;

-- Baixar meus dados passa a trazer perfil, marcas e corridas; apagar a conta já leva tudo junto (on delete cascade)
create function interno.meus_dados_da_comunidade() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('perfil', (select to_jsonb(p) - 'dono' from interno.perfis p where p.dono = auth.uid()),
    'marcas', coalesce((select jsonb_agg(to_jsonb(m) - 'dono' - 'corrida' - 'ordem' order by m.tabela, m.criterio, m.periodo) from interno.marcas m where m.dono = auth.uid()), '[]'),
    'corridas', coalesce((select jsonb_agg(to_jsonb(c) - 'dono' - 'largada' - 'sinais' order by c.id) from interno.corridas c where c.dono = auth.uid()), '[]'))
$$;
create or replace function public.exportar_meus_dados() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('formato', 3, 'gerado_em', now(), 'conta', jsonb_build_object('id', auth.uid(), 'email', auth.jwt() ->> 'email'),
    'jogador', (select to_jsonb(j) - 'apelido_chave' from public.jogadores j where j.id = auth.uid()),
    'jogos', coalesce((select jsonb_agg(to_jsonb(g) - 'dados' - 'dono' || jsonb_build_object('dados', g.dados::jsonb) order by g.vaga) from public.jogos g where g.dono = auth.uid()), '[]'::jsonb),
    'versoes_anteriores', coalesce((select jsonb_agg(jsonb_build_object('jogo', c.jogo, 'rev', c.rev, 'guardado_em', c.guardado_em, 'dados', c.dados::jsonb) order by c.jogo, c.rev) from public.jogos_copias c where c.dono = auth.uid()), '[]'::jsonb),
    'comunidade', interno.meus_dados_da_comunidade())
$$;

do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'interno') and p.proname in ('gasta', 'eu', 'vitrine_boa', 'cartao', 'meu_perfil', 'salva_perfil', 've_perfil', 'busca', 'larga', 'abre_envio', 'poe_marca', 'semana', 'marca_corrida', 'registra_corrida', 'julga', 'ranking', 'salvar_perfil', 'ver_perfil', 'buscar_jogadores', 'largar', 'vizinhas', 'corridas_vizinhas', 'abrir_envio', 'registrar_corrida', 'meus_dados_da_comunidade') loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f); end loop; end $$;
grant execute on function public.meu_perfil(), public.salvar_perfil(boolean, text[], jsonb), public.ver_perfil(text), public.buscar_jogadores(text), public.largar(), public.ranking(text, text, text, jsonb),
  interno.meu_perfil(), interno.salva_perfil(boolean, text[], jsonb), interno.ve_perfil(text), interno.busca(text), interno.larga(), interno.ranking(text, text, text, jsonb), interno.meus_dados_da_comunidade() to authenticated;
grant usage on schema interno to service_role;
grant execute on function public.corridas_vizinhas(uuid, text), interno.vizinhas(uuid, text), public.abrir_envio(uuid, text, uuid, text, integer, date), public.registrar_corrida(uuid, uuid, text, text, integer, text, text, jsonb, text, jsonb), interno.abre_envio(uuid, text, uuid, text, integer, date), interno.registra_corrida(uuid, uuid, text, text, integer, text, text, jsonb, text, jsonb) to service_role;
