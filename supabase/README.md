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

## Edge Function de gerenciamento de usuários

Código: `supabase/functions/horta-gerenciar-usuario/index.ts`.

A função aceita as ações `list_users` e `create_user`, mas somente depois de validar o JWT e confirmar que o usuário autenticado possui papel `gestor` em `public.horta_profiles`. A criação suporta os papéis `gestor` e `integrante`; senha de 12 a 128 caracteres. A função lista e combina perfis com os registros do Auth para apresentar nome, e-mail e permissão.

A plataforma também valida o JWT antes de executar o código porque `supabase/config.toml` mantém `verify_jwt = true`. Segredos administrativos permanecem em Edge Function Secrets.

Para ativar as mudanças do gerenciamento no projeto remoto, publique a função:

```bash
supabase login
supabase link --project-ref tulvcrptkoafzmswslom
supabase functions deploy horta-gerenciar-usuario
```

## Atenção

- Não execute `supabase db reset` no projeto de produção.
- Faça backup antes de qualquer migração de schema.
- Não copie segredos do painel para arquivos versionados.
