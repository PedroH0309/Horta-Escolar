# Horta Escolar 3.0

Sistema web de gestão escolar para vendas, estoque, produção, equipe e movimentações financeiras. O backend Supabase existente está conectado e a Edge Function de criação da conta de vendedor foi atualizada.

> **Estado do repositório:** a documentação e o código da Edge Function já estão versionados. O frontend completo do ZIP ainda precisa ser copiado para este repositório seguindo [TRANSFERENCIA_FONTE.md](TRANSFERENCIA_FONTE.md). Por isso, este clone ainda não está pronto para executar o site até concluir essa importação.

## Fonte do frontend

Use o pacote integral `Horta_Escolar_3_Login_Supabase.zip` fornecido para este projeto. Os arquivos de entrada da aplicação são:
- `index.html`
- `secure-app.js`
- `secure.css`
- `core.js`
- `xlsx.js`
- `manifest.json`
- `assets/favicon.svg`

Copie todo o conteúdo extraído para a raiz do repositório, preservando `docs/`, `supabase/`, `.github/` e os documentos deste repositório. O guia traz comandos PowerShell e Linux: [TRANSFERENCIA_FONTE.md](TRANSFERENCIA_FONTE.md).

## Executar após importar o frontend

Windows PowerShell:
```powershell
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
py -m http.server 8000
```

Fedora / Linux:
```bash
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
python3 -m http.server 8000
```

Abra http://localhost:8000. O terminal precisa permanecer aberto. Encerre o servidor com Ctrl+C. O aplicativo é estático, sem etapa de build nem instalação de pacotes para execução local.

## Testes após importar

Requer Node.js:
```bash
npm test
npm run check
```

## Supabase conectado

- Projeto: `Horta-Escolar`
- Project ref: `tulvcrptkoafzmswslom`
- Região: São Paulo (`sa-east-1`)
- Painel: https://supabase.com/dashboard/project/tulvcrptkoafzmswslom

O banco ativo contém tabelas, políticas RLS e gatilhos. O histórico remoto registra três migrações (09/11/2026), mas seus arquivos SQL não estavam no ZIP recebido. Não execute `supabase db reset` em produção nem tente recriar as tabelas com SQL inventado.

### Edge Function de vendedor

O código versionado está em `supabase/functions/horta-gerenciar-usuario/index.ts`. Ela exige JWT válido e papel `gestor`, permite somente a ação de criação de vendedor e exige senha com pelo menos 12 caracteres.

Deploy:
```bash
supabase login
supabase link --project-ref tulvcrptkoafzmswslom
supabase functions deploy horta-gerenciar-usuario
```

A função foi implantada no Supabase ativo como versão 4 com verificação JWT habilitada. Segredos administrativos ficam no Supabase; nunca os comite no GitHub.

## Publicação no Render

Depois que a importação do frontend for concluída, crie um Static Site conectado ao repositório:
- Branch: `main`
- Root Directory: `.`
- Build Command: vazio ou `echo "No build required"`
- Publish Directory: `.`

Leia também:
- [Configuração de acessos](SETUP_ACESSOS.md)
- [Arquitetura](docs/ARQUITETURA.md)
- [Segurança](docs/SEGURANCA.md)
- [Operação Supabase](supabase/README.md)
- [Importação do código completo](TRANSFERENCIA_FONTE.md)
