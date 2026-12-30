# Supabase

Banco de dados do Estrelário: tabelas, regras de acesso e testes. A explicação em linguagem simples está em `docs/banco-de-dados.md`.

- `migrations/`: mudanças no banco, em ordem. Um arquivo já aplicado nunca é editado; mudança nova é arquivo novo (`npx supabase migration new <nome>`).
- `tests/database/`: testes do banco (`npx supabase test db`, com o Supabase local rodando).
- `config.jsonc`: configuração do Supabase local, gerada pelo `supabase init`.

Nada com segredo vai para esta pasta. As chaves do app ficam no `.env` (modelo em `.env.example`).
