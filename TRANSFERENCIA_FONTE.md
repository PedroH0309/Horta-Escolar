# Fonte do projeto

O frontend oficial da Horta Escolar 3.0 já está versionado na raiz deste repositório. Não é mais necessário copiar o pacote ZIP para conseguir executar o site.

Os arquivos de entrada são `index.html`, `secure-app.js`, `secure.css`, `core.js`, `xlsx.js` e `manifest.json`. O favicon fica em `assets/favicon.svg`.

Para trabalhar localmente, clone o repositório e execute um servidor estático:

Windows PowerShell:
```powershell
py -m http.server 8000
```

Fedora / Linux:
```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Não envie arquivos `.env`, chaves secret/service_role, senhas ou tokens para o GitHub.
