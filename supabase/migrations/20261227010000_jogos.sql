-- v0.28.1: jogos salvos na nuvem. Até três por conta, cada um com número próprio e revisão.
-- É a cópia de segurança do jogador. NÃO PROVA NADA: tudo aqui saiu do aparelho dele e pode ter sido editado.
-- Saldo, compra ou recorde que valha contra outra pessoa nunca pode ser lido destas tabelas.

create table public.jogos (
  id uuid primary key,                                       -- o número do jogo salvo, criado no aparelho. Chave única: o mesmo jogo não cabe em duas contas
  dono uuid not null references public.jogadores (id) on delete cascade,
  vaga smallint not null check (vaga between 1 and 3),
  rev integer not null default 1 check (rev > 0),            -- sobe a cada gravação; quem parte de uma revisão velha é recusado
  dados text not null,                                       -- texto exato do jogo salvo: guardado como veio, para voltar igual
  marca text not null check (marca ~ '^[0-9a-f]{16}$'),      -- impressão digital feita no aparelho, só para comparar sem baixar
  esquema integer not null, pontuacao integer not null,
  resumo jsonb not null default '{}'::jsonb,                 -- fases, estrelas e XP para a lista; calculado aqui
  origem text not null default 'aparelho' check (origem = 'aparelho'), -- lembrete no próprio dado: não verificado
  criado_em timestamptz not null default now(),
  guardado_em timestamptz not null default now(),
  unique (dono, vaga)
);
comment on table public.jogos is 'Cópia pessoal dos jogos salvos. Não verificada: nunca usar em ranking, saldo competitivo ou compra.';

create table public.jogos_copias (                           -- as cinco versões anteriores de cada jogo
  jogo uuid not null references public.jogos (id) on delete cascade,
  rev integer not null,
  dono uuid not null,
  dados text not null, marca text not null, resumo jsonb not null, guardado_em timestamptz not null,
  primary key (jogo, rev)
);
comment on table public.jogos_copias is 'Versões anteriores, para o jogador voltar atrás. Não verificada.';

revoke all on table public.jogos, public.jogos_copias from public, anon, authenticated;
grant select on table public.jogos, public.jogos_copias to authenticated; -- escrever, só pelas funções abaixo
grant select, insert, update, delete on table public.jogos, public.jogos_copias to service_role;
alter table public.jogos enable row level security;
alter table public.jogos_copias enable row level security;
create policy "lê os próprios jogos" on public.jogos for select to authenticated using ((select auth.uid()) = dono);
create policy "lê as próprias cópias" on public.jogos_copias for select to authenticated using ((select auth.uid()) = dono);

-- Formato e tamanho. Não julga se o progresso é verdadeiro: só se é um jogo salvo que o jogo consegue abrir
create function interno.confere_jogo(t text) returns jsonb language plpgsql immutable set search_path = '' as $$
declare d jsonb; s jsonb; k text; f jsonb; n int := 0; e int := 0; c int := 0; campo text;
begin
  if t is null or octet_length(t) > 400000 then raise exception 'jogo_grande' using errcode = 'PT413'; end if;
  begin d := t::jsonb; exception when others then raise exception 'jogo_invalido' using errcode = 'PT400'; end;
  s := d -> 'save';
  if jsonb_typeof(d) is distinct from 'object' or jsonb_typeof(s) is distinct from 'object' or s ? 'nuvem'
    or (d ->> 'v') !~ '^[1-9][0-9]{0,3}$' or (d ->> 'esquema') !~ '^[1-9][0-9]{0,3}$' or jsonb_typeof(d -> 'v') is distinct from 'number' or jsonb_typeof(d -> 'esquema') is distinct from 'number'
    or jsonb_typeof(s -> 'skin') is distinct from 'object' or jsonb_typeof(s -> 'fases') is distinct from 'object' or jsonb_typeof(s -> 'total') is distinct from 'object' or jsonb_typeof(s -> 'runs') is distinct from 'number'
  then raise exception 'jogo_invalido' using errcode = 'PT400'; end if;
  foreach campo in array array['economia', 'itens', 'conquistas', 'desafios', 'historia', 'habilidades', 'semFim', 'semFimT', 'corridas'] loop
    if s ? campo and jsonb_typeof(s -> campo) <> 'object' then raise exception 'jogo_invalido' using errcode = 'PT400'; end if;
  end loop;
  for k, f in select * from jsonb_each(s -> 'fases') loop
    c := c + 1;
    if c > 1000 or k !~ '^[a-z0-9-]{1,60}$' or jsonb_typeof(f) <> 'object' or coalesce(f ->> 'estrelas', '') !~ '^[0-3]$' or coalesce(f ->> 'vitorias', '') !~ '^[0-9]{1,9}$' then raise exception 'jogo_invalido' using errcode = 'PT400'; end if;
    if (f ->> 'vitorias')::int > 0 and k ~ '^caderno-' then n := n + 1; e := e + (f ->> 'estrelas')::int; end if;
  end loop;
  if s ? 'economia' and (coalesce(s -> 'economia' ->> 'saldo', '') !~ '^[0-9]{1,12}$' or coalesce(s -> 'economia' ->> 'xp', '') !~ '^[0-9]{1,12}$') then raise exception 'jogo_invalido' using errcode = 'PT400'; end if;
  return jsonb_build_object('esquema', (d ->> 'esquema')::int, 'v', (d ->> 'v')::int, 'resumo', jsonb_build_object('fases', n, 'estrelas', e, 'xp', coalesce((s -> 'economia' ->> 'xp')::bigint, 0)));
end $$;

-- Guarda um jogo. base = a revisão que o aparelho conhece (0 = primeira vez). Repetir o mesmo pedido não grava de novo.
create function interno.guarda_jogo(p_jogo uuid, p_base integer, p_dados text, p_marca text, p_vaga integer) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); r public.jogos; q jsonb; lugar int;
begin
  if eu is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  if p_jogo is null or p_base is null or p_base < 0 or p_marca is null or p_marca !~ '^[0-9a-f]{16}$' then raise exception 'jogo_invalido' using errcode = 'PT400'; end if;
  if not exists (select 1 from public.jogadores j where j.id = eu) then raise exception 'sem_ficha' using errcode = 'PT401'; end if;
  q := interno.confere_jogo(p_dados);
  perform pg_advisory_xact_lock(hashtextextended(eu::text, 281)); -- um pedido por vez em cada conta: dois aparelhos ao mesmo tempo entram em fila
  select * into r from public.jogos j where j.id = p_jogo for update;

  if found and r.dono <> eu then raise exception 'jogo_de_outra_conta' using errcode = 'PT409'; end if;
  if found then
    if r.dados = p_dados then return jsonb_build_object('rev', r.rev, 'vaga', r.vaga, 'guardado_em', r.guardado_em, 'repetido', true); end if; -- a resposta anterior se perdeu, ou nada mudou
    if r.rev <> p_base then raise exception 'conflito' using errcode = 'PT409'; end if;
    if (q ->> 'esquema')::int < r.esquema or (q ->> 'v')::int < r.pontuacao then raise exception 'jogo_antigo' using errcode = 'PT409'; end if;
    if r.guardado_em > now() - interval '2 seconds' then raise exception 'devagar' using errcode = 'PT429'; end if;
    insert into public.jogos_copias (jogo, rev, dono, dados, marca, resumo, guardado_em) values (r.id, r.rev, r.dono, r.dados, r.marca, r.resumo, r.guardado_em);
    delete from public.jogos_copias c where c.jogo = r.id and c.rev <= r.rev - 5;
    update public.jogos j set rev = j.rev + 1, dados = p_dados, marca = p_marca, esquema = (q ->> 'esquema')::int, pontuacao = (q ->> 'v')::int, resumo = q -> 'resumo', guardado_em = now() where j.id = p_jogo returning * into r;
  else
    if p_base <> 0 then raise exception 'sumiu' using errcode = 'PT409'; end if;
    select v into lugar from generate_series(1, 3) v where not exists (select 1 from public.jogos j where j.dono = eu and j.vaga = v) order by (v = p_vaga) desc nulls last, v limit 1;
    if lugar is null then raise exception 'nuvem_cheia' using errcode = 'PT409'; end if;
    insert into public.jogos (id, dono, vaga, dados, marca, esquema, pontuacao, resumo) values (p_jogo, eu, lugar, p_dados, p_marca, (q ->> 'esquema')::int, (q ->> 'v')::int, q -> 'resumo')
      on conflict (id) do nothing returning * into r;
    if r.id is null then raise exception 'jogo_de_outra_conta' using errcode = 'PT409'; end if;
  end if;
  return jsonb_build_object('rev', r.rev, 'vaga', r.vaga, 'guardado_em', r.guardado_em, 'repetido', false);
end $$;

-- Tira um jogo da nuvem, com as versões anteriores dele. O que está nos aparelhos não muda
create function interno.tira_jogo(p_jogo uuid, p_base integer) returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); atual int;
begin
  if eu is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  select j.rev into atual from public.jogos j where j.id = p_jogo and j.dono = eu for update;
  if atual is null then return; end if; -- já saiu: repetir não é erro
  if atual is distinct from p_base then raise exception 'conflito' using errcode = 'PT409'; end if;
  delete from public.jogos j where j.id = p_jogo and j.dono = eu;
end $$;

create function public.guardar_jogo(p_jogo uuid, p_base integer, p_dados text, p_marca text, p_vaga integer default null) returns jsonb language sql security invoker set search_path = '' as $$ select interno.guarda_jogo(p_jogo, p_base, p_dados, p_marca, p_vaga) $$;
create function public.tirar_jogo(p_jogo uuid, p_base integer) returns void language sql security invoker set search_path = '' as $$ select interno.tira_jogo(p_jogo, p_base) $$;

-- A exportação passa a levar os jogos
create or replace function public.exportar_meus_dados() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('formato', 2, 'gerado_em', now(), 'conta', jsonb_build_object('id', auth.uid(), 'email', auth.jwt() ->> 'email'),
    'jogador', (select to_jsonb(j) - 'apelido_chave' from public.jogadores j where j.id = auth.uid()),
    'jogos', coalesce((select jsonb_agg(to_jsonb(g) - 'dados' - 'dono' || jsonb_build_object('dados', g.dados::jsonb) order by g.vaga) from public.jogos g where g.dono = auth.uid()), '[]'::jsonb),
    'versoes_anteriores', coalesce((select jsonb_agg(jsonb_build_object('jogo', c.jogo, 'rev', c.rev, 'guardado_em', c.guardado_em, 'dados', c.dados::jsonb) order by c.jogo, c.rev) from public.jogos_copias c where c.dono = auth.uid()), '[]'::jsonb))
$$;

revoke all on function interno.confere_jogo(text), interno.guarda_jogo(uuid, integer, text, text, integer), interno.tira_jogo(uuid, integer), public.guardar_jogo(uuid, integer, text, text, integer), public.tirar_jogo(uuid, integer) from public, anon, authenticated;
grant execute on function interno.guarda_jogo(uuid, integer, text, text, integer), interno.tira_jogo(uuid, integer), public.guardar_jogo(uuid, integer, text, text, integer), public.tirar_jogo(uuid, integer) to authenticated;
