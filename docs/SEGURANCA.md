# Segurança e operação

## Chaves de API

- A chave `sb_publishable_...` presente no frontend é pública e pode ser entregue ao navegador.
- A proteção real dos dados depende das políticas RLS e da validação de permissões no banco.
- Nunca coloque `sb_secret_...`, `service_role`, tokens administrativos, senhas ou arquivos `.env` no GitHub.
- A Edge Function utiliza a chave administrativa somente no servidor, por meio dos segredos gerenciados pelo Supabase.

## Controles verificados

- Supabase Auth para autenticação e sessões.
- RLS habilitado nas tabelas expostas do schema `public`.
- Papel armazenado em `horta_profiles`, não em metadados editáveis pelo usuário.
- Vendedor consulta as próprias vendas; gestor pode consultar a equipe e realizar operações administrativas.
- Preço aplicado, vendedor responsável e baixa de estoque são definidos no PostgreSQL.
- Edge Function verifica a identidade e o perfil gestor antes de criar a conta do vendedor.
- CORS da Edge Function restringe as origens ao site configurado e às portas locais documentadas.

## Pendências de segurança

1. Habilitar **Leaked Password Protection** em Authentication → Password Security.
2. Usar senhas fortes e individuais.
3. Evitar compartilhar contas quando a auditoria individual por vendedor for necessária.
4. Realizar backups periódicos e testar restauração.
5. Migrar consumidores de chaves JWT legadas somente após inventariar integrações; não desligar anon/service_role sem validar todos os usos.
6. Revisar os avisos de índices de chaves estrangeiras se o volume de dados crescer.

## Desenvolvimento local

Portas aceitas por padrão na função:
- `http://localhost:8000` e `http://127.0.0.1:8000`
- `http://localhost:5500` e `http://127.0.0.1:5500`
- `http://localhost:3000` e `http://127.0.0.1:3000`

O Supabase Auth também precisa ter essas origens adicionadas em **Authentication → URL Configuration → Redirect URLs** quando utilizadas.

Não libere CORS com curinga para funções administrativas.
