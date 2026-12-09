# Horta Escolar 3.0 — configuração de acessos

## Administrador

O acesso administrativo é controlado pelo Supabase Auth e pela tabela privada `horta_internal.contas_autorizadas`. O banco cria um perfil `gestor` somente para um e-mail previamente autorizado.

1. No Supabase SQL Editor, confirme que o e-mail do responsável está cadastrado com o papel `gestor`.
2. Abra o site local ou publicado.
3. Selecione **Administrador** e use **Primeiro acesso? Cadastrar**.
4. Cadastre exatamente o e-mail autorizado e uma senha forte.
5. Confirme o e-mail quando o Supabase exigir.
6. Volte à tela de login e entre com as credenciais.

Nunca armazene e-mails pessoais ou senhas no repositório.

Consulta de contagem de autorizações:

```sql
select papel, count(*) as quantidade
from horta_internal.contas_autorizadas
group by papel;
```

Para autorizar outro administrador, substitua os valores com dados reais no SQL Editor:

```sql
insert into horta_internal.contas_autorizadas (email, papel, nome)
values (lower('EMAIL_DO_RESPONSAVEL'), 'gestor', 'Administrador')
on conflict (email) do update
set papel = excluded.papel,
    nome = excluded.nome;
```

Não remova o administrador atual antes de confirmar o novo acesso.

## Vendedor

1. Entre como administrador.
2. Abra **Configurações → Ativar conta do vendedor**.
3. Defina uma senha forte com pelo menos 12 caracteres.
4. O sistema cria a conta operacional com login `usuario123`.
5. Entregue a senha ao vendedor por canal privado.

A função `horta-gerenciar-usuario` exige JWT válido, confirma o papel `gestor` no banco e só então cria o usuário pelo endpoint administrativo do Supabase Auth.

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

## Produto e estoque iniciais

O catálogo remoto foi verificado com Alface crespa, R$ 4,00 por pé, estoque zero e estoque mínimo de 10 unidades. O administrador deve informar o estoque real antes de liberar vendas.

O preço utilizado e a baixa de estoque são definidos pelo banco. O banco rejeita vendas sem saldo e devolve a quantidade ao estoque quando o gestor cancela uma venda.

## URLs do Auth

No Supabase Dashboard, em **Authentication → URL Configuration**:
- Configure **Site URL** para a URL HTTPS final do site.
- Adicione a URL publicada e `http://localhost:8000/**` às Redirect URLs.
- Adicione outras portas locais somente quando forem utilizadas.

## Recuperação

- Usuários: **Authentication → Users**.
- Políticas RLS: **Database → Policies**.
- Edge Function: **Edge Functions → horta-gerenciar-usuario**.

Não promova usuários diretamente por `user_metadata`. O papel confiável está no banco.
