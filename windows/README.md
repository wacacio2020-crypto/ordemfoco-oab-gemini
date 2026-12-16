# Ordem Foco para Windows

Aplicativo do Ordem Foco (preparação para a OAB) para computador, só no modo vinculado ao site: abre https://wacacio2020-crypto.github.io/ordemfoco-oab-gemini/ em janela própria, sem cópia embutida. Atualizações do site chegam sozinhas, sem reinstalar.

- Instalador NSIS em pt-BR com escolha de local, atalho "Ordem Foco" na Área de Trabalho, atalho no menu Iniciar, instalação por usuário sem admin.
- Sessão persistente própria (Google e progresso entre aberturas), janelinha do Google dentro do aplicativo, links externos no navegador padrão, tela clara sem internet, menu simples em pt-BR, janela maximizada.
- Instalador não assinado: o SmartScreen pode avisar (Mais informações → Executar assim mesmo).

## Gerar o instalador

Automático: o workflow `.github/workflows/gerar-instalador-windows.yml` roda no GitHub Actions (manual, em Actions → Gerar instalador Windows do Ordem Foco → Run workflow, ou ao subir mudança em `windows/**` na main), gera o ícone a partir do `icon.svg` da raiz, compila com electron-builder e publica o `.exe` como artifact e na release `v1.0.0`.

Manual (Windows): dentro de `windows/`, com `build/icon.ico` presente, `npm install` e `npx electron-builder --win nsis`. O `build/installer.nsi` é o assistente completo equivalente, para gerar com makensis depois de `electron-builder --win dir`.
