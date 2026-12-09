# Importar o código completo do ZIP para este repositório

O código de referência completo está no arquivo `Horta_Escolar_3_Login_Supabase.zip`. Para evitar publicar uma versão truncada, use este procedimento para copiar o projeto inteiro para o clone local e fazer o push para o GitHub.

## Windows PowerShell

1. Baixe e extraia o ZIP em uma pasta, por exemplo `C:\Projetos\Horta_Escolar_3_Login_Supabase`.
2. Clone este repositório:
```powershell
git clone https://github.com/PedroH0309/Horta-Escolar.git
```
3. Entre no clone e copie os arquivos extraídos por cima dele. Ajuste o caminho de origem para a pasta em que o ZIP foi extraído:
```powershell
cd Horta-Escolar
$origem = "C:\Projetos\Horta_Escolar_3_Login_Supabase"
Copy-Item "$origem\*" "." -Recurse -Force
```
4. Confirme que os arquivos da versão 3.0 estão na raiz:
```powershell
Get-ChildItem index.html,secure-app.js,secure.css,core.js,xlsx.js,manifest.json
```
5. Revise o que será enviado e publique:
```powershell
git status
git add .
git commit -m "feat: add complete Horta Escolar 3.0 project"
git push origin main
```

**Não envie** arquivos com senhas, tokens administrativos, chaves `sb_secret_` ou `service_role`. A chave publishable do frontend é pública; segredos administrativos ficam somente no Supabase.

## Fedora / Linux

```bash
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
cp -a /caminho/da/pasta-extraida/. .
git status
git add .
git commit -m "feat: add complete Horta Escolar 3.0 project"
git push origin main
```

Troque `/caminho/da/pasta-extraida` pelo caminho real da extração.

## Depois do push

A partir de qualquer computador:
```bash
git clone https://github.com/PedroH0309/Horta-Escolar.git
cd Horta-Escolar
```

Windows PowerShell:
```powershell
py -m http.server 8000
```

Fedora / Linux:
```bash
python3 -m http.server 8000
```

Abra http://localhost:8000 no navegador. O terminal precisa permanecer aberto enquanto o aplicativo estiver em execução. Encerre com Ctrl+C.

O app é estático; não exige `npm install` nem build para execução local. Node.js é necessário apenas para rodar os testes com `npm test`.
