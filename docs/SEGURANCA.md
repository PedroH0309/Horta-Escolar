# Segurança e operação

## Chaves de API

- A chave `sb_publishable_...` presente no frontend é pública e destinada ao navegador.
- A proteção dos dados depende das políticas RLS e da validação de permissões no banco.
- Nunca coloque `sb_secret_...`, `service_role`, tokens administrativos, senhas ou arquivos `.env` no GitHub.
- A Edge Function utiliza a chave administrativa somente no servidor, por meio dos segredos gerenciados pelo Supabase.

## Controles

- Supabase Auth para autenticação e sessões.
- RLS habilitado nas tabelas expostas do schema `public`.
- Papel armazenado em `horta_profiles`, não em metadados editáveis pelo usuário.
- A Edge Function verifica a identidade e o perfil `gestor` antes de listar ou criar contas.
- Preço aplicado, vendedor responsável e baixa de estoque são definidos no PostgreSQL.
- CORS da Edge Function restringe origens ao site configurado e às portas locais documentadas.

## Pendências de segurança

1. Habilitar **Leaked Password Protection** em Authentication → Password Security.
2. Usar senhas fortes e individuais.
3. Realizar backups periódicos e testar restauração.
4. Revisar periodicamente as políticas RLS e os logs da Edge Function.

## Desenvolvimento local

Portas aceitas por padrão na função:
- `http://localhost:8000` e `http://127.0.0.1:8000`
- `http://localhost:5500` e `http://127.0.0.1:5500`
- `http://localhost:3000` e `http://127.0.0.1:3000`

O Supabase Auth também precisa ter as origens locais utilizadas adicionadas em **Authentication → URL Configuration → Redirect URLs**.

Não libere CORS com curinga para funções administrativas.
