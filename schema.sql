-- ATENÇÃO: este arquivo é para um projeto Supabase NOVO e vazio.
-- O projeto JogoPerfeito (dzxkvtjcuuzpmncnyzlt) JÁ recebeu uma migração adaptada às tabelas antigas dele
-- (nome: caos_tropical_online): colunas color/stats no profiles, tabela saves, funções com ids uuid. Não rode de novo lá.
-- =====================================================================
-- Caos Tropical / Maré Alta — schema do Supabase (cole no SQL Editor e rode UMA vez)
-- Segurança: RLS em tudo, escrita só via funções SECURITY DEFINER, nada de service_role no navegador.
-- Antes: Authentication > Sign In / Providers > habilite "Allow anonymous sign-ins" (convidado)
--        e, pra testar rápido, desligue "Confirm email" (o e-mail embutido do plano grátis tem limite baixo).
-- =====================================================================

-- ---------- tabelas ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  color text not null default '#ff5a5f',
  stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_fmt check (username ~ '^[A-Za-z0-9_À-ÿ]{3,14}$')
);
create unique index if not exists profiles_username_key on public.profiles (lower(username));

create table if not exists public.saves (          -- progresso privado (inventário, moedas, casa, barraca...)
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  version integer not null default 1,              -- controle de concorrência (otimista)
  updated_at timestamptz not null default now()
);

create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
create index if not exists friendships_addressee on public.friendships (addressee);

create table if not exists public.direct_messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists dm_recipient on public.direct_messages (recipient, id desc);
create index if not exists dm_sender on public.direct_messages (sender, id desc);

-- ---------- RLS: ninguém escreve direto; leitura só do que é seu ----------
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.friendships enable row level security;
alter table public.direct_messages enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (true);   -- perfil público
drop policy if exists saves_own on public.saves;
create policy saves_own on public.saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists friendships_own on public.friendships;
create policy friendships_own on public.friendships for select to authenticated
  using ((select auth.uid()) in (requester, addressee));
drop policy if exists dm_own on public.direct_messages;
create policy dm_own on public.direct_messages for select to authenticated
  using ((select auth.uid()) in (sender, recipient));

revoke all on public.profiles, public.saves, public.friendships, public.direct_messages from anon, authenticated;
grant select on public.profiles, public.saves, public.friendships, public.direct_messages to authenticated;

-- ---------- perfil automático no cadastro (e-mail ou convidado) ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare base text; cand text; n int := 0;
begin
  base := left(regexp_replace(coalesce(new.raw_user_meta_data->>'username', ''), '[^A-Za-z0-9_À-ÿ]', '', 'g'), 14);
  if char_length(base) < 3 then base := 'Ilheu'; end if;
  cand := base;
  loop
    begin
      insert into public.profiles (id, username) values (new.id, cand);
      exit;
    exception when unique_violation then
      n := n + 1; if n > 25 then raise; end if;
      cand := left(base, 10) || lpad((floor(random() * 10000))::int::text, 4, '0');
    end;
  end loop;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- nome de usuário ----------
create or replace function public.set_username(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  if p_name is null or p_name !~ '^[A-Za-z0-9_À-ÿ]{3,14}$' then return jsonb_build_object('ok', false, 'reason', 'Use 3 a 14 letras, números ou _'); end if;
  update public.profiles set username = p_name, updated_at = now() where id = uid;
  return jsonb_build_object('ok', true, 'username', p_name);
exception when unique_violation then
  return jsonb_build_object('ok', false, 'reason', 'Esse nome já está em uso');
end $$;

-- ---------- save com validação de servidor ----------
-- Regras: só o dono salva; versão otimista (dois aparelhos não se sobrescrevem às cegas);
-- ganho de moedas limitado por tempo decorrido (200 + 6/s, no máx. 1h) => bloqueia "moedas infinitas" do cliente.
-- Limite conhecido: itens comprados não são recalculados no servidor (o preço está no cliente).
create or replace function public.save_progress(p_data jsonb, p_expected integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); cur public.saves%rowtype; oldc numeric; newc numeric; maxgain numeric; nv integer; items int; col text;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 20000 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_data'); end if;
  if jsonb_typeof(p_data->'k') <> 'number' then return jsonb_build_object('ok', false, 'reason', 'invalid_data'); end if;
  newc := (p_data->>'k')::numeric;
  if newc < 0 or newc > 100000000 then return jsonb_build_object('ok', false, 'reason', 'invalid_data'); end if;

  select * into cur from public.saves where user_id = uid for update;
  if not found then
    if newc > 50000 then return jsonb_build_object('ok', false, 'reason', 'rejected_coins', 'version', 0, 'data', '{}'::jsonb); end if;
    insert into public.saves (user_id, data, version) values (uid, p_data, 1) on conflict (user_id) do nothing;
    nv := 1;
  else
    if p_expected is distinct from cur.version then
      return jsonb_build_object('ok', false, 'reason', 'conflict', 'version', cur.version, 'data', cur.data); end if;
    oldc := coalesce((cur.data->>'k')::numeric, 0);
    maxgain := 200 + least(extract(epoch from (now() - cur.updated_at)), 3600) * 6;
    if newc - oldc > maxgain then
      return jsonb_build_object('ok', false, 'reason', 'rejected_coins', 'version', cur.version, 'data', cur.data); end if;
    update public.saves set data = p_data, version = version + 1, updated_at = now() where user_id = uid returning version into nv;
  end if;

  items := case when jsonb_typeof(p_data->'o') = 'array' then jsonb_array_length(p_data->'o') else 0 end;
  col := p_data->>'c';
  update public.profiles set stats = jsonb_build_object('coins', newc, 'items', items), updated_at = now(),
         color = case when col ~ '^#[0-9a-fA-F]{6}$' then col else color end
   where id = uid;
  return jsonb_build_object('ok', true, 'version', nv);
end $$;

-- ---------- amizades ----------
create or replace function public.friend_request(p_username text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tgt uuid; f public.friendships%rowtype; pend int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  select id into tgt from public.profiles where lower(username) = lower(coalesce(p_username, ''));
  if tgt is null then return jsonb_build_object('ok', false, 'reason', 'Jogador não encontrado'); end if;
  if tgt = uid then return jsonb_build_object('ok', false, 'reason', 'Você não pode se adicionar'); end if;
  select * into f from public.friendships where least(requester, addressee) = least(uid, tgt) and greatest(requester, addressee) = greatest(uid, tgt);
  if found then
    if f.status = 'accepted' then return jsonb_build_object('ok', false, 'reason', 'Vocês já são amigos'); end if;
    if f.addressee = uid then update public.friendships set status = 'accepted' where id = f.id; return jsonb_build_object('ok', true, 'accepted', true); end if;
    return jsonb_build_object('ok', false, 'reason', 'Pedido já enviado');
  end if;
  select count(*) into pend from public.friendships where requester = uid and status = 'pending';
  if pend >= 50 then return jsonb_build_object('ok', false, 'reason', 'Muitos pedidos pendentes'); end if;
  insert into public.friendships (requester, addressee) values (uid, tgt);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.friend_respond(p_id bigint, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  if p_accept then update public.friendships set status = 'accepted' where id = p_id and addressee = uid and status = 'pending';
  else delete from public.friendships where id = p_id and addressee = uid and status = 'pending'; end if;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0);
end $$;

create or replace function public.friend_remove(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  delete from public.friendships where id = p_id and uid in (requester, addressee);
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0);
end $$;

-- ---------- mensagem privada (só entre amigos, com limite de velocidade) ----------
create or replace function public.send_dm(p_to uuid, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); b text := btrim(coalesce(p_body, '')); lastm timestamptz;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_authenticated'); end if;
  if char_length(b) < 1 or char_length(b) > 200 then return jsonb_build_object('ok', false, 'reason', 'Mensagem inválida'); end if;
  if not exists (select 1 from public.friendships where status = 'accepted'
                 and ((requester = uid and addressee = p_to) or (requester = p_to and addressee = uid))) then
    return jsonb_build_object('ok', false, 'reason', 'Só dá pra enviar pra amigos'); end if;
  select max(created_at) into lastm from public.direct_messages where sender = uid;
  if lastm is not null and now() - lastm < interval '500 milliseconds' then return jsonb_build_object('ok', false, 'reason', 'Devagar!'); end if;
  insert into public.direct_messages (sender, recipient, body) values (uid, p_to, b);
  return jsonb_build_object('ok', true);
end $$;

-- ---------- permissões das funções: só contas logadas (inclui convidado) ----------
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_username(text), public.save_progress(jsonb, integer), public.friend_request(text),
  public.friend_respond(bigint, boolean), public.friend_remove(bigint), public.send_dm(uuid, text) from public, anon;
grant execute on function public.set_username(text), public.save_progress(jsonb, integer), public.friend_request(text),
  public.friend_respond(bigint, boolean), public.friend_remove(bigint), public.send_dm(uuid, text) to authenticated;

-- ---------- Realtime (Postgres Changes respeita RLS) ----------
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'direct_messages') then
    alter publication supabase_realtime add table public.direct_messages; end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'friendships') then
    alter publication supabase_realtime add table public.friendships; end if;
end $$;
