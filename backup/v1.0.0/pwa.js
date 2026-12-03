(() => {
  if (!('serviceWorker' in navigator)) return;

  const style = document.createElement('style');
  style.textContent = `
    .pwa-action{
      position:fixed;z-index:20000;right:16px;bottom:16px;
      border:1px solid #806b49;border-radius:8px;padding:9px 13px;
      background:#252633;color:#f3e6c6;font:600 12px system-ui;
      box-shadow:0 5px 20px #0003;cursor:pointer
    }
    .pwa-action:hover{background:#343344}
    .pwa-action[hidden]{display:none}
    .pwa-status{
      position:fixed;z-index:20000;left:16px;bottom:16px;
      border:1px solid #555568;border-radius:7px;padding:7px 10px;
      background:#252633;color:#e7e4ef;font:11px system-ui;
      box-shadow:0 5px 20px #0003
    }
    .pwa-status[hidden]{display:none}
  `;
  document.head.append(style);

  const installButton = document.createElement('button');
  installButton.className = 'pwa-action';
  installButton.type = 'button';
  installButton.textContent = 'Instalar DM Station';
  installButton.hidden = true;
  document.body.append(installButton);

  const status = document.createElement('div');
  status.className = 'pwa-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Sin conexión · modo local';
  status.hidden = navigator.onLine;
  document.body.append(status);

  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  let installPrompt = null;

  if (!standalone) {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      installPrompt = event;
      installButton.hidden = false;
    });
  }

  installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
  });

  const updateButton = document.createElement('button');
  updateButton.className = 'pwa-action';
  updateButton.type = 'button';
  updateButton.textContent = 'Actualizar DM Station';
  updateButton.hidden = true;
  document.body.append(updateButton);

  let waitingWorker = null;
  let hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;

  const showUpdate = worker => {
    waitingWorker = worker;
    updateButton.hidden = false;
  };

  updateButton.addEventListener('click', () => {
    if (!waitingWorker) return;
    updateButton.disabled = true;
    updateButton.textContent = 'Actualizando…';
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  const updateStatus = () => {
    status.hidden = navigator.onLine;
  };
  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none'
      });

      if (registration.waiting && navigator.serviceWorker.controller) {
        showUpdate(registration.waiting);
      }

      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdate(worker);
          }
        });
      });

      registration.update().catch(() => {});
    } catch (error) {
      console.error('No se pudo activar el modo PWA de DM Station:', error);
    }
  });
})();
