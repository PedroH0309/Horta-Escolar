# Horta Escolar 3.0

Sistema web para gestão escolar de vendas, estoque, produção, equipe e movimentações financeiras. O frontend é estático e utiliza Supabase Auth, PostgreSQL e Row Level Security (RLS).

## Executar localmente

Windows PowerShell:
```powershell
py -m http.server 8000
```

Fedora / Linux:
```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. O servidor deve permanecer aberto durante o uso. Encerre com `Ctrl+C`.

## Testes

Requer Node.js:
```bash
npm test
npm run check
```

## Recursos

- Login individual por e-mail e senha para todos os usuários.
- Criação de contas de administrador e vendedor na seção **Equipe**.
- Listagem de contas com nome, e-mail e permissão.
- Registro de vendas com preço e estoque protegidos pelo banco.
- Gestão de estoque, financeiro, plantios, colheitas e exportação Excel.

## Supabase

- Project ref: `tulvcrptkoafzmswslom`
- Região: São Paulo (`sa-east-1`)
- Dashboard: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom

A chave `sb_publishable_...` presente em `secure-app.js` é pública e destinada ao navegador. Nunca versione `sb_secret_...`, `service_role`, tokens ou senhas.

### Edge Function de usuários

A função `supabase/functions/horta-gerenciar-usuario/index.ts` aceita apenas `list_users` e `create_user`. Exige JWT válido e confirma no banco que o chamador possui papel `gestor`. A chave administrativa permanece nos secrets da Edge Function.

A função precisa ser implantada no projeto Supabase para ativar o novo gerenciamento:
```bash
supabase login
supabase link --project-ref tulvcrptkoafzmswslom
supabase functions deploy horta-gerenciar-usuario
```

Mantenha `verify_jwt = true` em `supabase/config.toml`.

## Publicação no Render

Conecte o repositório ao Static Site:
- Branch: `main`
- Root Directory: `.`
- Build Command: vazio ou `echo "No build required"`
- Publish Directory: `.`

Consulte `SETUP_ACESSOS.md`, `docs/ARQUITETURA.md`, `docs/SEGURANCA.md` e `supabase/README.md` para detalhes de acesso e operação.
