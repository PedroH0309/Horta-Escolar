# Horta Escolar 3.0

Sistema web para gestão escolar de vendas, estoque, produção, equipe e movimentações financeiras. A versão principal usa Supabase Auth, PostgreSQL e Row Level Security (RLS).

## Executar localmente

O projeto é estático: não exige `npm install` nem etapa de build. Depois de clonar o repositório:

### Windows (PowerShell)
```powershell
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
py -m http.server 8000
```

Abra http://localhost:8000. Se `py` não estiver disponível, use `python -m http.server 8000`. Mantenha o terminal aberto durante o uso e encerre com Ctrl+C.

### Fedora / Linux
```bash
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
python3 -m http.server 8000
```

Abra http://localhost:8000.

## Testes
Requer Node.js 18 ou superior; não há dependências externas.
```bash
npm test
# ou
node --test test/*.test.js
```

## Supabase
- Projeto: Horta-Escolar
- Project ref: `tulvcrptkoafzmswslom`
- Região: São Paulo (`sa-east-1`)
- Dashboard: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom

O frontend utiliza uma chave **publishable** (`sb_publishable_...`), que é destinada ao navegador. RLS continua sendo a barreira de segurança. Nunca grave `sb_secret_...`, `service_role`, tokens administrativos ou senhas no GitHub.

A função de criação do vendedor fica em `supabase/functions/horta-gerenciar-usuario/index.ts`. Leia [SETUP_ACESSOS.md](SETUP_ACESSOS.md), [docs/ARQUITETURA.md](docs/ARQUITETURA.md), [docs/SEGURANCA.md](docs/SEGURANCA.md) e [supabase/README.md](supabase/README.md).

## Publicação no Render
Crie um serviço **Static Site** conectado a este repositório:
- Branch: `main`
- Root Directory: `.`
- Build Command: vazio ou `echo "No build required"`
- Publish Directory: `.`

O arquivo de entrada é `index.html`.

## Estrutura e versão
`index.html` é a entrada da versão 3.0 e carrega `secure-app.js`, `secure.css`, `core.js` e `xlsx.js`. Os arquivos `app.js`, `styles.css` e `PUBLICACAO_SITE.html` correspondem ao protótipo 2.0 e são apenas materiais históricos.

## Situação conhecida
O banco remoto já possui as tabelas, gatilhos e políticas RLS da aplicação. O ZIP original não incluiu os SQLs das três migrações históricas; por isso, uma instalação Supabase nova ainda precisa de um snapshot versionado do schema. Dados locais da versão 2.0 não são migrados automaticamente.

O Supabase Advisor também indica que a proteção contra senhas vazadas está desativada; habilite-a em Authentication → Password Security.