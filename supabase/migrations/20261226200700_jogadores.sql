-- v0.28.0: contas. Uma tabela só, com o mínimo: quem é o jogador e como ele aparece.
-- Regra da casa: o cliente nunca escreve id, código, datas, saldo ou inventário. Tabela nova nasce fechada; cada permissão é dada à mão.

create schema if not exists interno;                       -- fora da API: ninguém de fora chama nada daqui
revoke all on schema interno from public, anon, authenticated;
alter default privileges in schema interno revoke execute on functions from public;

create table public.jogadores (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  codigo text not null unique,                             -- identificador permanente e público: nunca muda, mesmo trocando o apelido
  apelido text not null constraint apelido_formato check (apelido ~ '^[A-Za-z0-9_ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ]{3,16}$'),
  apelido_chave text not null generated always as (        -- "José", "jose" e "JOSÉ" são o mesmo apelido
    lower(translate(apelido, 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ', 'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn') collate "C")
  ) stored constraint apelido_unico unique,
  aparencia jsonb not null default '{}'::jsonb,            -- o personagem equipado: só nomes de peças, é enfeite e não prova posse
  criado_em timestamptz not null default now(),
  apelido_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on table public.jogadores is 'Ficha do jogador. Privada: cada um lê só a sua.';

-- Confere e completa toda gravação. Roda com os poderes do dono; quem grava não tem acesso ao esquema interno
create function interno.confere_jogador() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  letras constant text := '23456789BCDFGHJKMNPQRSTVWXZ';   -- sem vogais nem letras que se confundem
  chave text; k text; v jsonb; i int; bytes bytea;
begin
  -- a coluna gerada ainda não existe num gatilho "before": a chave é refeita aqui
  chave := lower(translate(new.apelido, 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ', 'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn') collate "C");
  if (tg_op = 'INSERT' or new.apelido is distinct from old.apelido)
    and (replace(chave, '_', '') ~ '^(o|a)?(rabisco|desenhista|borracha|professora|visitante|jogador|sistema|null|undefined)$' or chave ~ '(admin|moderador|suporte|oficial)') then
    raise exception 'apelido_reservado' using errcode = 'PT409';
  end if;

  if jsonb_typeof(new.aparencia) <> 'object' or pg_column_size(new.aparencia) > 1500 then raise exception 'aparencia_invalida' using errcode = 'PT400'; end if;
  for k, v in select * from jsonb_each(new.aparencia) loop
    if k !~ '^[a-z]{2,16}$' or jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^[a-z0-9-]{1,40}$' then raise exception 'aparencia_invalida' using errcode = 'PT400'; end if;
  end loop;

  if tg_op = 'INSERT' then
    loop
      bytes := extensions.gen_random_bytes(8); new.codigo := '';
      for i in 0..7 loop new.codigo := new.codigo || substr(letras, 1 + get_byte(bytes, i) % length(letras), 1); end loop;
      exit when not exists (select 1 from public.jogadores j where j.codigo = new.codigo);
    end loop;
    new.criado_em := now(); new.apelido_em := now(); new.atualizado_em := now();
    return new;
  end if;

  new.id := old.id; new.codigo := old.codigo; new.criado_em := old.criado_em; new.apelido_em := old.apelido_em; new.atualizado_em := old.atualizado_em;
  if new.apelido is not distinct from old.apelido and new.aparencia is not distinct from old.aparencia then return new; end if;
  if new.apelido is distinct from old.apelido then
    if old.apelido_em > now() - interval '24 hours' then raise exception 'apelido_recente' using errcode = 'PT429'; end if;
    new.apelido_em := now();
  elsif old.atualizado_em > now() - interval '2 seconds' then
    raise exception 'devagar' using errcode = 'PT429';
  end if;
  new.atualizado_em := now();
  return new;
end $$;
create trigger confere before insert or update on public.jogadores for each row execute function interno.confere_jogador();

-- Permissões: primeiro tira tudo, depois dá só o necessário
revoke all on table public.jogadores from public, anon, authenticated;
grant select, insert (apelido, aparencia), update (apelido, aparencia) on table public.jogadores to authenticated;
grant select, insert, update, delete on table public.jogadores to service_role;

alter table public.jogadores enable row level security;
create policy "lê a própria ficha" on public.jogadores for select to authenticated using ((select auth.uid()) = id);
create policy "cria a própria ficha" on public.jogadores for insert to authenticated with check ((select auth.uid()) = id);
create policy "muda a própria ficha" on public.jogadores for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- apagar não existe para o cliente: a ficha some junto com a conta

-- Tudo que guardamos sobre quem pede. Roda com os poderes de quem chama: o RLS vale aqui também
create function public.exportar_meus_dados() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('formato', 1, 'gerado_em', now(), 'conta', jsonb_build_object('id', auth.uid(), 'email', auth.jwt() ->> 'email'),
    'jogador', (select to_jsonb(j) - 'apelido_chave' from public.jogadores j where j.id = auth.uid()))
$$;

-- Apaga a conta de quem chama, e só a dele: não existe parâmetro para escolher outra. O código repetido evita apagar sem querer
create function interno.exclui_conta(confirma text) returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem_sessao' using errcode = 'PT401'; end if;
  if exists (select 1 from public.jogadores j where j.id = eu and j.codigo is distinct from confirma) then raise exception 'confirmacao' using errcode = 'PT400'; end if;
  delete from auth.users u where u.id = eu; -- leva junto a ficha e as sessões
end $$;
create function public.excluir_minha_conta(confirma text) returns void language sql security invoker set search_path = '' as $$ select interno.exclui_conta(confirma) $$;

revoke all on function public.exportar_meus_dados(), public.excluir_minha_conta(text), interno.exclui_conta(text), interno.confere_jogador() from public, anon, authenticated;
grant usage on schema interno to authenticated;
grant execute on function public.exportar_meus_dados(), public.excluir_minha_conta(text), interno.exclui_conta(text) to authenticated;
