# Horta Escolar 3.0 — configuração de acessos

## Como entrar

Todos os usuários entram com o próprio e-mail e senha. O sistema identifica o papel do usuário no perfil protegido do banco e direciona para a área correspondente. Não existe login compartilhado de vendedor nem cadastro público.

O primeiro administrador continua sendo a conta já autorizada e configurada no projeto Supabase. Não remova essa conta antes de confirmar outro administrador.

## Criar administrador ou vendedor

1. Entre no sistema com uma conta que já tenha papel `gestor`.
2. Abra **Equipe**.
3. Em **Criar conta de acesso**, informe nome completo, e-mail, senha inicial e permissão.
4. Escolha **Vendedor** para liberar vendas e consulta de estoque, ou **Administrador** para conceder acesso completo.
5. Clique em **Criar usuário** e compartilhe as credenciais por um canal privado.

A senha precisa ter de 12 a 128 caracteres. O e-mail deve ser exclusivo no Supabase Auth. Contas existentes aparecem na mesma página com nome, e-mail e permissão.

A criação usa a Edge Function `horta-gerenciar-usuario`. Ela exige JWT válido, verifica o papel `gestor` no banco e só então usa a API administrativa do Supabase Auth. O perfil `horta_profiles` é criado/atualizado pelo serviço administrativo; o cliente público nunca recebe a chave secreta.

## Matriz de permissões

| Recurso | Administrador | Vendedor |
|---|---:|---:|
| Consultar estoque e preço | Sim | Sim |
| Registrar vendas | Sim | Sim |
| Consultar todas as vendas | Sim | Não, somente as próprias |
| Cancelar vendas | Sim | Não |
| Alterar preço e estoque | Sim | Não |
| Lançar receitas, despesas e investimentos | Sim | Não |
| Gerenciar plantios e colheitas | Sim | Não |
| Gerenciar equipe e acessos | Sim | Não |
| Exportar Excel e backup | Sim | Não |

As permissões também são aplicadas por Row Level Security (RLS). Esconder um botão na interface não é uma medida de segurança.

## URLs do Auth

No Supabase Dashboard, em **Authentication → URL Configuration**:
- Configure **Site URL** para a URL HTTPS final do site.
- Adicione a URL publicada e `http://localhost:8000/**` às Redirect URLs.
- Adicione outras portas locais somente quando forem utilizadas.

## Recuperação e operação

- Usuários: **Authentication → Users**.
- Políticas RLS: **Database → Policies**.
- Edge Function: **Edge Functions → horta-gerenciar-usuario**.

Não promova usuários diretamente por `user_metadata`. O papel confiável está em `horta_profiles`. Nunca compartilhe ou versione segredos administrativos.
