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
  └── Edge Function horta-gerenciar-usuario — criação do usuário vendedor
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
| `horta_equipe` | Cadastro dos integrantes da equipe. |
| `horta_internal.contas_autorizadas` | Lista privada de contas permitidas no primeiro cadastro. |

O banco também mantém `horta_produtos` e `horta_vendas`, associadas à estrutura anterior. A interface 3.0 usa o catálogo e o registro de vendas acima.

## Regras garantidas no banco

- `horta_internal.horta_papel()` resolve o papel do usuário autenticado.
- O trigger `horta_internal.criar_perfil()` cria um perfil quando o e-mail consta na lista privada de contas autorizadas.
- `horta_internal.preparar_venda()` define o vendedor, usa o preço vigente e baixa o estoque atomicamente. Quantidade indisponível gera erro.
- `horta_internal.cancelar_venda()` restringe cancelamentos ao gestor e devolve a quantidade ao estoque.
- RLS está habilitado nas tabelas expostas pelo schema `public`.

## Criação de usuários

O primeiro cadastro de administrador depende da lista privada de autorizações. A criação da conta operacional de vendedor ocorre pela Edge Function `horta-gerenciar-usuario`, que exige JWT válido e papel `gestor` antes de usar a API administrativa do Auth.

## Projeto remoto

- Nome: Horta-Escolar
- Project ref: `tulvcrptkoafzmswslom`
- Região: São Paulo (`sa-east-1`)
- Dashboard: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom

## Limite de reprodutibilidade

O ZIP original não incluía os SQLs das três migrações que já existem no histórico remoto. A documentação descreve o estado inspecionado no projeto ativo, mas não substitui um snapshot SQL completo de schema, policies, triggers e functions.
