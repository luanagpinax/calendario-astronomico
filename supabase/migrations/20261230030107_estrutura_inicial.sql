-- =============================================================================
-- Estrelário: estrutura inicial do banco (30/12/2026)
--
-- Explicação em linguagem simples: docs/banco-de-dados.md
--
-- O que este arquivo cria:
--   perfis               um por conta: o nome da pessoa
--   locais_escolhidos    um por conta: a cidade ou ponto de onde ela olha o céu
--   preferencias_avisos  um por conta: com quanta antecedência avisar e
--                        quais tipos de evento entram sozinhos nos avisos
--   avisos_por_evento    os eventos em que a pessoa ligou ou desligou o aviso
--   excluir_minha_conta  função que apaga a conta e tudo o que é dela
--
-- Regras de acesso (RLS): cada pessoa só vê e só muda as próprias linhas.
-- Quem não entrou na conta (papel "anon") não vê nada.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------

-- As quatro opções da seção "Quando avisar" da aba Avisos.
create type public.antecedencia_aviso as enum ('na_hora', '1_hora', '1_dia', '1_semana');

comment on type public.antecedencia_aviso is
  'Quanto tempo antes do evento o aviso chega: na hora, 1 hora, 1 dia ou 1 semana antes.';


-- -----------------------------------------------------------------------------
-- Funções de apoio
-- -----------------------------------------------------------------------------

-- Atualiza a coluna atualizado_em sempre que uma linha muda.
create function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

-- Recusa fusos que o Postgres não conhece (o app guarda nomes IANA,
-- como "America/Sao_Paulo"). Sem isso, um fuso errado só daria problema
-- na hora de mostrar os horários.
create function public.validar_fuso()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.fuso) then
    raise exception 'Fuso desconhecido: %', new.fuso using errcode = '22023';
  end if;
  return new;
end;
$$;


-- -----------------------------------------------------------------------------
-- perfis
-- -----------------------------------------------------------------------------
-- O e-mail e a senha ficam com o próprio Supabase (auth.users), não aqui.

create table public.perfis (
  id            uuid primary key references auth.users (id) on delete cascade,
  nome          text check (char_length(nome) <= 100),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Um por conta. Criado sozinho quando a conta é criada.';

create trigger perfis_atualizado_em
  before update on public.perfis
  for each row execute function public.tocar_atualizado_em();


-- -----------------------------------------------------------------------------
-- locais_escolhidos
-- -----------------------------------------------------------------------------
-- Latitude e longitude com 2 casas decimais (cerca de 1 km). Para calcular o
-- céu é mais que suficiente, e o banco não guarda o endereço exato de ninguém:
-- valores com mais casas são arredondados ao salvar.

create table public.locais_escolhidos (
  usuario_id    uuid primary key references auth.users (id) on delete cascade,
  nome          text not null check (char_length(nome) between 1 and 120),
  latitude      numeric(4, 2) not null check (latitude between -90 and 90),
  longitude     numeric(5, 2) not null check (longitude between -180 and 180),
  fuso          text not null,
  atualizado_em timestamptz not null default now()
);

comment on table public.locais_escolhidos is
  'O local de onde a pessoa olha o céu. Um por conta; trocar de local substitui o anterior.';
comment on column public.locais_escolhidos.fuso is
  'Fuso IANA do local, como America/Sao_Paulo. Os horários são exibidos nele.';

create trigger locais_escolhidos_fuso
  before insert or update of fuso on public.locais_escolhidos
  for each row execute function public.validar_fuso();

create trigger locais_escolhidos_atualizado_em
  before update on public.locais_escolhidos
  for each row execute function public.tocar_atualizado_em();


-- -----------------------------------------------------------------------------
-- preferencias_avisos
-- -----------------------------------------------------------------------------
-- Os padrões seguem o protótipo: avisar 1 dia antes; eclipses, superluas e
-- chuvas de meteoros entram sozinhos; fases da Lua não.

create table public.preferencias_avisos (
  usuario_id             uuid primary key references auth.users (id) on delete cascade,
  antecedencia           public.antecedencia_aviso not null default '1_dia',
  avisar_eclipses        boolean not null default true,
  avisar_superluas       boolean not null default true,
  avisar_fases_lua       boolean not null default false,
  avisar_chuvas_meteoros boolean not null default true,
  atualizado_em          timestamptz not null default now()
);

comment on table public.preferencias_avisos is
  'Um por conta. Criado sozinho com os padrões quando a conta é criada.';
comment on column public.preferencias_avisos.avisar_eclipses is
  'Seção "Avisar sozinho": eclipses novos já entram nos avisos sem a pessoa ligar um por um.';

create trigger preferencias_avisos_atualizado_em
  before update on public.preferencias_avisos
  for each row execute function public.tocar_atualizado_em();


-- -----------------------------------------------------------------------------
-- avisos_por_evento
-- -----------------------------------------------------------------------------
-- Guarda só as escolhas feitas evento por evento:
--   ligado = true   a pessoa tocou em "Avisar antes" nesse evento
--   ligado = false  a pessoa desligou o aviso de um evento que tinha entrado
--                   sozinho pelo tipo (por exemplo, um eclipse)
-- Sem linha, vale a regra do tipo em preferencias_avisos.
--
-- Os eventos não ficam no banco: o app calcula no aparelho. Por isso evento_id
-- é um texto combinado com os cálculos (ex.: "eclipse-solar-2027-02-06").

create table public.avisos_por_evento (
  usuario_id    uuid not null references auth.users (id) on delete cascade,
  evento_id     text not null check (evento_id ~ '^[a-z0-9][a-z0-9._-]{2,99}$'),
  ligado        boolean not null default true,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (usuario_id, evento_id)
);

comment on table public.avisos_por_evento is
  'Avisos ligados ou desligados evento por evento. Sem linha, vale o tipo em preferencias_avisos.';
comment on column public.avisos_por_evento.evento_id is
  'Identificador estável do evento calculado no app, em minúsculas: tipo-AAAA-MM-DD.';

create trigger avisos_por_evento_atualizado_em
  before update on public.avisos_por_evento
  for each row execute function public.tocar_atualizado_em();


-- -----------------------------------------------------------------------------
-- Conta nova: cria o perfil e as preferências com os padrões
-- -----------------------------------------------------------------------------
-- Roda dentro do Supabase sempre que alguém cria conta (e-mail ou Google).
-- O nome vem do Google (full_name ou name) ou do cadastro do app (nome).

create function public.preparar_conta_nova()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome)
  values (
    new.id,
    left(nullif(trim(coalesce(
      new.raw_user_meta_data ->> 'nome',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )), ''), 100)
  )
  on conflict (id) do nothing;

  insert into public.preferencias_avisos (usuario_id)
  values (new.id)
  on conflict (usuario_id) do nothing;

  return new;
end;
$$;

create trigger ao_criar_conta
  after insert on auth.users
  for each row execute function public.preparar_conta_nova();


-- -----------------------------------------------------------------------------
-- Excluir conta (exigência da Google Play)
-- -----------------------------------------------------------------------------
-- O app chama: supabase.rpc('excluir_minha_conta'), e logo depois sai da conta.
-- Apaga a pessoa de auth.users; o "on delete cascade" de cada tabela leva junto
-- perfil, local, preferências e avisos. Só apaga quem está chamando.

create function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  quem uuid := auth.uid();
begin
  if quem is null then
    raise exception 'É preciso estar na conta para excluí-la.' using errcode = '42501';
  end if;

  delete from auth.users where id = quem;
end;
$$;

comment on function public.excluir_minha_conta() is
  'Apaga a conta de quem chama e todos os dados dela. Não dá para desfazer.';


-- -----------------------------------------------------------------------------
-- Permissões
-- -----------------------------------------------------------------------------
-- Primeiro tira tudo de todo mundo, depois devolve só o necessário.
-- Quem não entrou na conta (anon) não recebe nada.

revoke all on public.perfis, public.locais_escolhidos, public.preferencias_avisos, public.avisos_por_evento
  from public, anon, authenticated;

grant select, update                 on public.perfis              to authenticated;
grant select, insert, update, delete on public.locais_escolhidos   to authenticated;
grant select, insert, update         on public.preferencias_avisos to authenticated;
grant select, insert, update, delete on public.avisos_por_evento   to authenticated;

grant all on public.perfis, public.locais_escolhidos, public.preferencias_avisos, public.avisos_por_evento
  to service_role;

revoke all on function public.tocar_atualizado_em()  from public, anon, authenticated;
revoke all on function public.validar_fuso()         from public, anon, authenticated;
revoke all on function public.preparar_conta_nova()  from public, anon, authenticated;
revoke all on function public.excluir_minha_conta()  from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;


-- -----------------------------------------------------------------------------
-- Regras de acesso (RLS)
-- -----------------------------------------------------------------------------
-- "(select auth.uid())" é o id de quem está usando o app. Escrito assim, o
-- Postgres calcula uma vez por consulta, não uma vez por linha.

alter table public.perfis              enable row level security;
alter table public.locais_escolhidos   enable row level security;
alter table public.preferencias_avisos enable row level security;
alter table public.avisos_por_evento   enable row level security;

-- perfis: ver e mudar o próprio. Criar e apagar só pelo próprio banco.
create policy "Ver o próprio perfil" on public.perfis
  for select to authenticated using ((select auth.uid()) = id);
create policy "Mudar o próprio perfil" on public.perfis
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- locais_escolhidos: tudo, só na própria linha.
create policy "Ver o próprio local" on public.locais_escolhidos
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "Salvar o próprio local" on public.locais_escolhidos
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "Trocar o próprio local" on public.locais_escolhidos
  for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);
create policy "Apagar o próprio local" on public.locais_escolhidos
  for delete to authenticated using ((select auth.uid()) = usuario_id);

-- preferencias_avisos: ver, criar (se faltar) e mudar as próprias.
create policy "Ver as próprias preferências" on public.preferencias_avisos
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "Criar as próprias preferências" on public.preferencias_avisos
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "Mudar as próprias preferências" on public.preferencias_avisos
  for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);

-- avisos_por_evento: tudo, só nas próprias linhas.
create policy "Ver os próprios avisos" on public.avisos_por_evento
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "Ligar avisos" on public.avisos_por_evento
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "Mudar os próprios avisos" on public.avisos_por_evento
  for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);
create policy "Apagar os próprios avisos" on public.avisos_por_evento
  for delete to authenticated using ((select auth.uid()) = usuario_id);
