# Arquitetura da Horta Escolar 3.0

## Visão geral

```text
Navegador (index.html)
  ├── secure-app.js — interface, autenticação e chamadas REST
  ├── secure.css — estilos
  ├── core.js — regras e cálculos
  └── xlsx.js — exportação XLSX
          │
          ▼
Supabase (sa-east-1)
  ├── Auth — usuários e sessões
  ├── PostgreSQL — dados e triggers
  ├── RLS — autorização por perfil
  └── Edge Function horta-gerenciar-usuario — listagem e criação de usuários
```

## Tabelas principais

| Tabela | Finalidade |
|---|---|
| `horta_profiles` | Perfil `gestor` ou `integrante` associado ao usuário Auth. |
| `horta_catalogo` | Produto, preço, estoque e estoque mínimo do catálogo de venda. |
| `horta_vendas_registradas` | Registro de vendas, vendedor, preço histórico e cancelamento. |
| `horta_lancamentos` | Receitas, despesas e investimentos administrativos. |
| `horta_plantios` | Planejamento e acompanhamento dos plantios. |
| `horta_colheitas` | Quantidade colhida e perdas. |
| `horta_equipe` | Cadastro operacional dos integrantes da equipe. |
| `horta_internal.contas_autorizadas` | Lista privada de contas permitidas no primeiro cadastro. |

## Regras garantidas no banco

- `horta_internal.horta_papel()` resolve o papel do usuário autenticado.
- O trigger `horta_internal.criar_perfil()` cria um perfil quando o e-mail consta na lista privada de contas autorizadas.
- `horta_internal.preparar_venda()` define o vendedor, usa o preço vigente e baixa o estoque atomicamente. Quantidade indisponível gera erro.
- `horta_internal.cancelar_venda()` restringe cancelamentos ao gestor e devolve a quantidade ao estoque.
- RLS está habilitado nas tabelas expostas pelo schema `public`.

## Gerenciamento de usuários

O login é individual por e-mail para todos os perfis. Não existe cadastro público nem conta compartilhada de vendedor.

A criação de administradores e vendedores ocorre pela Edge Function `horta-gerenciar-usuario`, acionada somente na seção **Equipe**. A função exige JWT válido e confirma no banco que o chamador tem papel `gestor`. Em seguida, cria o usuário pela API administrativa do Supabase Auth e grava o perfil em `public.horta_profiles`. A listagem une os perfis aos usuários do Auth para exibir nome, e-mail e papel.

A função aceita somente as ações `list_users` e `create_user`, valida nome, e-mail, senha e papel, e reverte a conta do Auth caso a gravação do perfil falhe. A chave administrativa permanece nos secrets do Supabase e nunca é enviada ao navegador.

## Projeto remoto

- Nome: Horta-Escolar
- Project ref: `tulvcrptkoafzmswslom`
- Região: São Paulo (`sa-east-1`)
- Dashboard: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom

## Limite de reprodutibilidade

O ZIP original não incluía os SQLs das três migrações históricas que já constam no projeto remoto. A documentação descreve o estado inspecionado no projeto ativo, mas não substitui um snapshot SQL completo de schema, policies, triggers e functions.
