const { app, BrowserWindow, Tray, Menu, ipcMain, shell, globalShortcut, screen } = require('electron')
const path = require('path')
const isDev = process.env.NODE_ENV !== 'production'

class JarvisApp {
  constructor() {
    this.mainWindow = null
    this.tray = null
    this.isVisible = true
  }

  async init() {
    await app.whenReady()
    this.createWindow()
    this.createTray()
    this.registerShortcuts()
    this.setupIPC()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) this.createWindow()
    })

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') app.quit()
    })

    app.on('will-quit', () => {
      globalShortcut.unregisterAll()
    })
  }

  createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize

    this.mainWindow = new BrowserWindow({
      width: Math.min(1440, width - 100),
      height: Math.min(900, height - 80),
      minWidth: 1000,
      minHeight: 600,
      title: 'JARVIS',
      frame: false,
      transparent: false,
      backgroundColor: '#050a0f',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js'),
      },
      show: false,
    })

    const startURL = isDev
      ? 'http://localhost:5173'
      : `file://${path.join(__dirname, '..', 'dist', 'index.html')}`

    this.mainWindow.loadURL(startURL)

    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow.show()
      if (isDev) this.mainWindow.webContents.openDevTools({ mode: 'detach' })
    })

    this.mainWindow.on('close', (e) => {
      if (this.tray) {
        e.preventDefault()
        this.mainWindow.hide()
        this.isVisible = false
      }
    })
  }

  createTray() {
    try {
      const iconPath = path.join(__dirname, '..', 'public', 'icon.png')
      this.tray = new Tray(iconPath)
    } catch {
      // Tray without icon if missing
      this.tray = null
      return
    }

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show JARVIS',
        click: () => { this.mainWindow?.show(); this.isVisible = true },
      },
      {
        label: 'Hide',
        click: () => { this.mainWindow?.hide(); this.isVisible = false },
      },
      { type: 'separator' },
      { label: 'Settings', click: () => { this.mainWindow?.show(); this.mainWindow?.webContents.send('navigate', '/settings') } },
      { type: 'separator' },
      { label: 'Quit JARVIS', click: () => { this.tray?.destroy(); app.exit(0) } },
    ])

    this.tray.setToolTip('JARVIS - AI Assistant')
    this.tray.setContextMenu(contextMenu)

    this.tray.on('double-click', () => {
      if (this.isVisible) {
        this.mainWindow?.hide()
        this.isVisible = false
      } else {
        this.mainWindow?.show()
        this.isVisible = true
      }
    })
  }

  registerShortcuts() {
    // Ctrl+Shift+J: Toggle JARVIS window
    globalShortcut.register('CommandOrControl+Shift+J', () => {
      if (this.isVisible) {
        this.mainWindow?.hide()
        this.isVisible = false
      } else {
        this.mainWindow?.show()
        this.mainWindow?.focus()
        this.isVisible = true
      }
    })
  }

  setupIPC() {
    ipcMain.handle('minimize-window', () => this.mainWindow?.minimize())
    ipcMain.handle('maximize-window', () => {
      if (this.mainWindow?.isMaximized()) this.mainWindow.unmaximize()
      else this.mainWindow?.maximize()
    })
    ipcMain.handle('close-window', () => this.mainWindow?.close())
    ipcMain.handle('set-always-on-top', (_, value) => this.mainWindow?.setAlwaysOnTop(value))
    ipcMain.handle('get-system-info', () => ({
      platform: process.platform,
      arch: process.arch,
      version: process.versions.electron,
      appVersion: app.getVersion(),
    }))
    ipcMain.handle('open-external', (_, url) => shell.openExternal(url))
  }
}

const jarvisApp = new JarvisApp()
jarvisApp.init()
