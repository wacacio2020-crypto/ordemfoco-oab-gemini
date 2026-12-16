// Ordem Foco para Windows — modo vinculado ao site.
// O aplicativo abre o site publicado em janela própria, sem cópia
// embutida: toda atualização do site chega sozinha, sem reinstalar.
const { app, BrowserWindow, Menu, shell, session, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const SITE_URL = 'https://wacacio2020-crypto.github.io/ordemfoco-oab-gemini/';
const SITE_HOST = 'wacacio2020-crypto.github.io';

// Endereços que ficam dentro do aplicativo: o próprio site e a
// janela de conexão com a conta Google (login para sincronizar o progresso).
const INTERNAL_HOSTS = new Set([
  SITE_HOST,
  'ordem-foco-oab.firebaseapp.com',
  'accounts.google.com',
  'apis.google.com',
]);

function isInternal(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && INTERNAL_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

let mainWindow = null;

// Uma janela só: abrir de novo traz a existente para frente.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}

function createWindow() {
  // Sessão persistente: conexão com o Google e o progresso
  // continuam valendo entre aberturas, como no navegador.
  const ses = session.fromPartition('persist:ordemfoco');

  // Permissões que o aplicativo usa: microfone/câmera,
  // notificações e área de transferência.
  ses.setPermissionRequestHandler((webContents, permission, callback) => {
    const allowed = ['media', 'notifications', 'clipboard-sanitized-write', 'fullscreen'];
    callback(allowed.includes(permission));
  });

  // Baixar arquivo (backup, exportações) pergunta onde guardar.
  ses.on('will-download', async (event, item) => {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Guardar arquivo',
      defaultPath: item.getFilename(),
    });
    if (canceled || !filePath) item.cancel();
    else item.setSavePath(filePath);
  });

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    show: false,
    title: 'Ordem Foco',
    icon: fs.existsSync(path.join(process.resourcesPath || '', '..', 'icon.ico'))
      ? path.join(process.resourcesPath, '..', 'icon.ico')
      : path.join(__dirname, '..', 'build', 'icon.ico'),
    backgroundColor: '#16295E',
    autoHideMenuBar: false,
    webPreferences: {
      session: ses,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.maximize();
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
    mainWindow.setTitle('Ordem Foco');
  });

  buildMenu();
  wireNavigation(mainWindow.webContents);
  mainWindow.loadURL(SITE_URL);
}

function wireNavigation(webContents) {
  // Janelinha do Google (conectar para sincronizar o progresso) abre dentro do
  // aplicativo, na mesma sessão. Qualquer outro link externo abre
  // no navegador padrão.
  webContents.setWindowOpenHandler(({ url }) => {
    if (isInternal(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 640,
          title: 'Ordem Foco',
          autoHideMenuBar: true,
          webPreferences: {
            session: session.fromPartition('persist:ordemfoco'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  webContents.on('did-create-window', (child) => wireNavigation(child.webContents));

  // Navegação da janela principal: site e Google ficam dentro;
  // o resto vai para o navegador padrão.
  webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('file://')) return; // tela "sem internet"
    if (!isInternal(url)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  // Sem internet: tela clara em português, nunca tela branca.
  webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return; // -3 = navegação cancelada
    if (validatedURL && validatedURL.startsWith('file://')) return;
    webContents.loadFile(path.join(__dirname, 'offline.html'));
  });
}

function buildMenu() {
  const template = [
    {
      label: 'Arquivo',
      submenu: [
        { label: 'Recarregar', accelerator: 'CmdOrCtrl+R', click: () => mainWindow && mainWindow.webContents.reload() },
        { type: 'separator' },
        { label: 'Sair', accelerator: 'Alt+F4', click: () => app.quit() },
      ],
    },
    {
      label: 'Editar',
      submenu: [
        { label: 'Desfazer', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: 'Refazer', accelerator: 'CmdOrCtrl+Y', role: 'redo' },
        { type: 'separator' },
        { label: 'Recortar', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: 'Copiar', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Colar', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: 'Selecionar tudo', accelerator: 'CmdOrCtrl+A', role: 'selectAll' },
      ],
    },
    {
      label: 'Exibir',
      submenu: [
        { label: 'Aumentar zoom', accelerator: 'CmdOrCtrl+=', click: () => zoom(0.5) },
        { label: 'Diminuir zoom', accelerator: 'CmdOrCtrl+-', click: () => zoom(-0.5) },
        { label: 'Zoom normal', accelerator: 'CmdOrCtrl+0', click: () => mainWindow && mainWindow.webContents.setZoomLevel(0) },
        { type: 'separator' },
        { label: 'Tela cheia', accelerator: 'F11', click: () => mainWindow && mainWindow.setFullScreen(!mainWindow.isFullScreen()) },
      ],
    },
    {
      label: 'Ajuda',
      submenu: [
        { label: 'Abrir o Ordem Foco no navegador', click: () => shell.openExternal(SITE_URL) },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function zoom(delta) {
  if (!mainWindow) return;
  const level = mainWindow.webContents.getZoomLevel() + delta;
  mainWindow.webContents.setZoomLevel(Math.max(-3, Math.min(3, level)));
}
