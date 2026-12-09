# Supabase — Horta Escolar

O projeto remoto já existe e está ativo em São Paulo:

- Project ref: `tulvcrptkoafzmswslom`
- Dashboard: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom
- Edge Function: `horta-gerenciar-usuario`

## Estado remoto verificado em 09/12/2026

O projeto ativo contém tabelas, RLS, triggers e funções descritas em [Arquitetura](../docs/ARQUITETURA.md). O histórico de migrações remoto registra:

- `20261109012226` — `horta_escolar_initial_schema`
- `20261109013338` — `horta_roles_sales_stock_prices`
- `20261109014458` — `horta_authenticated_table_grants`

O ZIP original não continha o conteúdo SQL dessas três migrações. Não inventamos as migrações nem afirmamos que uma instalação nova pode ser recriada do zero com os arquivos atuais. Antes de provisionar outro Supabase, exporte e versione o schema real em `supabase/migrations/`.

## Edge Function

Código versionado: `supabase/functions/horta-gerenciar-usuario/index.ts`.

Deploy no projeto existente:

```bash
supabase login
supabase link --project-ref tulvcrptkoafzmswslom
supabase functions deploy horta-gerenciar-usuario
```

A função exige JWT do usuário. Apenas um perfil `gestor` pode executar a ação `create_seller`. Segredos administrativos permanecem em Edge Function Secrets.

## Atenção

- Não execute `supabase db reset` no projeto de produção.
- Faça backup antes de qualquer migração de schema.
- Não copie segredos do painel para arquivos versionados.
