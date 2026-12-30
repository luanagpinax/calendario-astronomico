-- Testes do banco do Estrelário (pgTAP).
-- Rodar com o Supabase local: npx supabase start && npx supabase test db
-- Tudo acontece dentro de uma transação desfeita no fim: nada fica salvo.

begin;
select plan(24);

-- Duas contas de teste: Ana (com nome vindo do Google) e Bia (sem nome).
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000aa', 'ana@exemplo.com', '{"full_name": "Ana Teste"}'),
  ('00000000-0000-0000-0000-0000000000bb', 'bia@exemplo.com', '{}');

-- 1. Conta nova já ganha perfil e preferências com os padrões ---------------
select is((select nome from public.perfis where id = '00000000-0000-0000-0000-0000000000aa'),
  'Ana Teste', 'Perfil criado com o nome vindo do Google');
select is((select nome from public.perfis where id = '00000000-0000-0000-0000-0000000000bb'),
  null, 'Perfil criado mesmo sem nome');
select results_eq(
  $$ select antecedencia::text, avisar_eclipses, avisar_superluas, avisar_fases_lua, avisar_chuvas_meteoros
     from public.preferencias_avisos where usuario_id = '00000000-0000-0000-0000-0000000000aa' $$,
  $$ values ('1_dia', true, true, false, true) $$,
  'Preferências criadas com os padrões do protótipo');

-- Bia salva um local e liga um aviso (como dona dos dados)
insert into public.locais_escolhidos (usuario_id, nome, latitude, longitude, fuso)
  values ('00000000-0000-0000-0000-0000000000bb', 'Recife, PE', -8.05, -34.88, 'America/Recife');
insert into public.avisos_por_evento (usuario_id, evento_id)
  values ('00000000-0000-0000-0000-0000000000bb', 'superlua-2027-01-22');

-- 2. Quem não entrou na conta não vê nada -----------------------------------
set local role anon;
select throws_ok('select * from public.perfis', '42501', null, 'Sem conta: não lê perfis');
select throws_ok('select * from public.locais_escolhidos', '42501', null, 'Sem conta: não lê locais');
select throws_ok('select * from public.avisos_por_evento', '42501', null, 'Sem conta: não lê avisos');
select throws_ok('select public.excluir_minha_conta()', '42501', null, 'Sem conta: não chama a exclusão');
reset role;

-- 3. Ana só vê e só muda o que é dela ---------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000aa", "role": "authenticated"}';

select is((select count(*)::int from public.perfis), 1, 'Ana vê um perfil só: o dela');
select is((select count(*)::int from public.locais_escolhidos), 0, 'Ana não vê o local da Bia');
select is((select count(*)::int from public.avisos_por_evento), 0, 'Ana não vê os avisos da Bia');

update public.perfis set nome = 'Invasora' where id = '00000000-0000-0000-0000-0000000000bb';
update public.preferencias_avisos set antecedencia = 'na_hora' where usuario_id = '00000000-0000-0000-0000-0000000000bb';
delete from public.locais_escolhidos where usuario_id = '00000000-0000-0000-0000-0000000000bb';

select lives_ok($$ update public.perfis set nome = 'Ana' where id = '00000000-0000-0000-0000-0000000000aa' $$,
  'Ana muda o próprio nome');
select lives_ok($$ update public.preferencias_avisos set antecedencia = '1_hora'
                   where usuario_id = '00000000-0000-0000-0000-0000000000aa' $$,
  'Ana muda a própria antecedência');

select throws_ok($$ insert into public.locais_escolhidos (usuario_id, nome, latitude, longitude, fuso)
                    values ('00000000-0000-0000-0000-0000000000bb', 'X', 0, 0, 'UTC') $$,
  '42501', null, 'Ana não salva local na conta da Bia');
select throws_ok($$ insert into public.avisos_por_evento (usuario_id, evento_id)
                    values ('00000000-0000-0000-0000-0000000000bb', 'eclipse-solar-2027-02-06') $$,
  '42501', null, 'Ana não liga aviso na conta da Bia');

select lives_ok($$ insert into public.locais_escolhidos (usuario_id, nome, latitude, longitude, fuso)
                   values ('00000000-0000-0000-0000-0000000000aa', 'São Paulo, SP', -23.550520, -46.633308, 'America/Sao_Paulo') $$,
  'Ana salva o próprio local');
select results_eq($$ select latitude, longitude from public.locais_escolhidos $$,
  $$ values (-23.55::numeric, -46.63::numeric) $$,
  'Coordenadas guardadas com 2 casas (cerca de 1 km)');
select throws_ok($$ update public.locais_escolhidos set fuso = 'Brasil/Sampa' $$,
  '22023', null, 'Fuso desconhecido é recusado');

select lives_ok($$ insert into public.avisos_por_evento (usuario_id, evento_id, ligado)
                   values ('00000000-0000-0000-0000-0000000000aa', 'eclipse-solar-2027-02-06', false) $$,
  'Ana desliga o aviso de um eclipse que entrou sozinho');
select throws_ok($$ update public.avisos_por_evento set usuario_id = '00000000-0000-0000-0000-0000000000bb' $$,
  '42501', null, 'Ana não passa um aviso para a conta da Bia');
select throws_ok($$ insert into public.avisos_por_evento (usuario_id, evento_id)
                    values ('00000000-0000-0000-0000-0000000000aa', 'Eclipse Solar!') $$,
  '23514', null, 'Identificador de evento fora do formato é recusado');

-- 4. Ana exclui a conta: some tudo dela, nada da Bia -------------------------
select lives_ok('select public.excluir_minha_conta()', 'Ana exclui a própria conta');
reset role;

select is((select count(*)::int from auth.users where id = '00000000-0000-0000-0000-0000000000aa'),
  0, 'A conta da Ana sumiu');
select is(
  (select (select count(*) from public.perfis where id = '00000000-0000-0000-0000-0000000000aa')
        + (select count(*) from public.locais_escolhidos where usuario_id = '00000000-0000-0000-0000-0000000000aa')
        + (select count(*) from public.preferencias_avisos where usuario_id = '00000000-0000-0000-0000-0000000000aa')
        + (select count(*) from public.avisos_por_evento where usuario_id = '00000000-0000-0000-0000-0000000000aa'))::int,
  0, 'Todos os dados da Ana sumiram junto');
select results_eq(
  $$ select p.nome, l.nome, a.evento_id, pr.antecedencia::text
     from public.perfis p
     join public.locais_escolhidos l on l.usuario_id = p.id
     join public.avisos_por_evento a on a.usuario_id = p.id
     join public.preferencias_avisos pr on pr.usuario_id = p.id
     where p.id = '00000000-0000-0000-0000-0000000000bb' $$,
  $$ values (null::text, 'Recife, PE', 'superlua-2027-01-22', '1_dia') $$,
  'Os dados da Bia continuam intactos');

select * from finish();
rollback;
