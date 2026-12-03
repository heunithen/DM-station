(() => {
  const welcome = document.getElementById('welcomeScreen');
  const campaigns = document.getElementById('campaignScreen');
  const enter = document.getElementById('welcomeEnter');
  if (!welcome || !campaigns || !enter) return;

  let entering = false;
  enter.addEventListener('click', async () => {
    if (entering) return;
    entering = true;
    enter.disabled = true;
    enter.textContent = 'Entrando…';

    // La solicitud se realiza dentro del gesto del usuario, como exige el navegador.
    // Si el modo PWA/navegador no admite fullscreen, la navegación continúa igualmente.
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      }
    } catch (error) {
      console.info('DM Station continuará en modo ventana: el navegador no permitió activar pantalla completa.', error);
    } finally {
      welcome.classList.add('hidden');
      campaigns.classList.remove('hidden');
      entering = false;
      enter.disabled = false;
    }
  });
})();
