-- v0.28.2: sincronização automática. Muda só o que ela exige; os jogos já guardados não são tocados.
-- 1. O pedido diz de qual conta é: se o aparelho trocou de conta no meio, é recusado.
-- 2. As versões anteriores passam a cobrir dias, e não só as últimas gravações.
-- 3. Teto diário por conta, para um defeito ou um robô não encher o banco.
-- A v0.28.1 continua funcionando: os argumentos novos têm valor padrão.

alter table public.jogos_copias add column fixa boolean not null default false; -- true = perdeu uma escolha entre dois aparelhos: fica guardada por mais tempo
create index jogos_copias_dono on public.jogos_copias (dono);

create table interno.uso (dono uuid primary key references public.jogadores (id) on delete cascade, dia date not null, n integer not null);
alter table interno.uso enable row level security;
revoke all on table interno.uso from public, anon, authenticated;

create function interno.conta_uso(p_dono uuid) returns void language plpgsql security definer set search_path = '' as $$
declare q integer; hoje date := (now() at time zone 'utc')::date;
begin
  insert into interno.uso as u (dono, dia, n) values (p_dono, hoje, 1) on conflict (dono) do update set n = case when u.dia = hoje then u.n + 1 else 1 end, dia = hoje returning u.n into q;
  if q > 600 then raise exception 'muitos_hoje' using errcode = 'PT429'; end if;
end $$;

-- Ficam: as 3 últimas, a última de cada um dos 4 dias mais recentes e as 3 últimas que perderam uma escolha. No pior caso, 10 por jogo
create function interno.poda_copias(p_jogo uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.jogos_copias c where c.jogo = p_jogo
    and c.rev not in (select x.rev from public.jogos_copias x where x.jogo = p_jogo order by x.rev desc limit 3)
    and c.rev not in (select max(x.rev) from public.jogos_copias x where x.jogo = p_jogo group by (x.guardado_em at time zone 'utc')::date order by 1 desc limit 4)
    and c.rev not in (select x.rev from public.jogos_copias x where x.jogo = p_jogo and x.fixa order by x.rev desc limit 3)
$$;

drop function public.guardar_jogo(uuid, integer, text, text, integer);
drop function public.tirar_jogo(uuid, integer);
drop function interno.guarda_jogo(uuid, integer, text, text, integer);
drop function interno.tira_jogo(uuid, integer);

create function interno.guarda_jogo(p_jogo uuid, p_base integer, p_dados text, p_marca text, p_vaga integer, p_dono uuid, p_troca boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); r public.jogos; q jsonb; lugar int;
begin
  if eu is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  if p_dono is not null and p_dono <> eu then raise exception 'outra_sessao' using errcode = 'PT409'; end if; -- o aparelho trocou de conta no meio do envio: nada entra na conta errada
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
    perform interno.conta_uso(eu);
    insert into public.jogos_copias (jogo, rev, dono, dados, marca, resumo, guardado_em, fixa) values (r.id, r.rev, r.dono, r.dados, r.marca, r.resumo, r.guardado_em, coalesce(p_troca, false));
    perform interno.poda_copias(r.id);
    update public.jogos j set rev = j.rev + 1, dados = p_dados, marca = p_marca, esquema = (q ->> 'esquema')::int, pontuacao = (q ->> 'v')::int, resumo = q -> 'resumo', guardado_em = now() where j.id = p_jogo returning * into r;
  else
    if p_base <> 0 then raise exception 'sumiu' using errcode = 'PT409'; end if;
    select v into lugar from generate_series(1, 3) v where not exists (select 1 from public.jogos j where j.dono = eu and j.vaga = v) order by (v = p_vaga) desc nulls last, v limit 1;
    perform interno.conta_uso(eu);
    if lugar is null then raise exception 'nuvem_cheia' using errcode = 'PT409'; end if;
    insert into public.jogos (id, dono, vaga, dados, marca, esquema, pontuacao, resumo) values (p_jogo, eu, lugar, p_dados, p_marca, (q ->> 'esquema')::int, (q ->> 'v')::int, q -> 'resumo')
      on conflict (id) do nothing returning * into r;
    if r.id is null then raise exception 'jogo_de_outra_conta' using errcode = 'PT409'; end if;
  end if;
  return jsonb_build_object('rev', r.rev, 'vaga', r.vaga, 'guardado_em', r.guardado_em, 'repetido', false);
end $$;

create function interno.tira_jogo(p_jogo uuid, p_base integer, p_dono uuid) returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); atual int;
begin
  if eu is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  if p_dono is not null and p_dono <> eu then raise exception 'outra_sessao' using errcode = 'PT409'; end if;
  select j.rev into atual from public.jogos j where j.id = p_jogo and j.dono = eu for update;
  if atual is null then return; end if; -- já saiu: repetir não é erro
  if atual is distinct from p_base then raise exception 'conflito' using errcode = 'PT409'; end if;
  delete from public.jogos j where j.id = p_jogo and j.dono = eu;
end $$;

create function public.guardar_jogo(p_jogo uuid, p_base integer, p_dados text, p_marca text, p_vaga integer default null, p_dono uuid default null, p_troca boolean default false) returns jsonb language sql security invoker set search_path = '' as $$ select interno.guarda_jogo(p_jogo, p_base, p_dados, p_marca, p_vaga, p_dono, p_troca) $$;
create function public.tirar_jogo(p_jogo uuid, p_base integer, p_dono uuid default null) returns void language sql security invoker set search_path = '' as $$ select interno.tira_jogo(p_jogo, p_base, p_dono) $$;

revoke all on function interno.conta_uso(uuid), interno.poda_copias(uuid), interno.guarda_jogo(uuid, integer, text, text, integer, uuid, boolean), interno.tira_jogo(uuid, integer, uuid), public.guardar_jogo(uuid, integer, text, text, integer, uuid, boolean), public.tirar_jogo(uuid, integer, uuid) from public, anon, authenticated;
grant execute on function interno.guarda_jogo(uuid, integer, text, text, integer, uuid, boolean), interno.tira_jogo(uuid, integer, uuid), public.guardar_jogo(uuid, integer, text, text, integer, uuid, boolean), public.tirar_jogo(uuid, integer, uuid) to authenticated;
