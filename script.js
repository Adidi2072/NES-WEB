(() => {
  const fileInput = document.getElementById('rom-file');
  const resetButton = document.getElementById('reset-button');
  const fullscreenButton = document.getElementById('fullscreen-button');
  const screen = document.getElementById('nes-screen');
  const status = document.getElementById('status');
  const message = document.getElementById('message');
  const liveDot = document.querySelector('.live-dot');
  let emulator = null;
  let currentRom = null;

  const BUTTONS = {
    A: window.jsnes?.Controller?.BUTTON_A, B: window.jsnes?.Controller?.BUTTON_B,
    UP: window.jsnes?.Controller?.BUTTON_UP, DOWN: window.jsnes?.Controller?.BUTTON_DOWN,
    LEFT: window.jsnes?.Controller?.BUTTON_LEFT, RIGHT: window.jsnes?.Controller?.BUTTON_RIGHT,
    SELECT: window.jsnes?.Controller?.BUTTON_SELECT, START: window.jsnes?.Controller?.BUTTON_START
  };

  function setStatus(text, active = false) {
    status.textContent = text;
    liveDot.classList.toggle('active', active);
  }

  function startRom(romData) {
    if (!window.jsnes || !window.jsnes.Browser) throw new Error('Le moteur JSNES ne s’est pas chargé. Vérifie ta connexion Internet puis recharge la page.');
    if (emulator?.destroy) emulator.destroy();
    screen.innerHTML = '';
    emulator = new window.jsnes.Browser({
      container: screen,
      onError: (error) => { console.error(error); message.textContent = 'Erreur pendant l’émulation. Essaie une autre ROM.'; setStatus('ERREUR'); }
    });
    emulator.loadROM(romData);
    requestAnimationFrame(() => emulator?.fitInParent?.());
    currentRom = romData;
    resetButton.disabled = false;
    setStatus('EN COURS', true);
    message.textContent = 'Jeu chargé ! Clavier ou commandes tactiles disponibles.';
  }

  fileInput.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.nes')) { message.textContent = 'Ce fichier ne semble pas être une ROM NES (.nes).'; return; }
    try {
      message.textContent = 'Chargement de ' + file.name + '…';
      startRom(new Uint8Array(await file.arrayBuffer()));
    } catch (error) {
      console.error(error); message.textContent = error.message || 'Impossible de charger ce fichier.'; setStatus('ERREUR');
    }
    fileInput.value = '';
  });

  resetButton.addEventListener('click', () => {
    if (!currentRom) return;
    try { startRom(currentRom); } catch (error) { message.textContent = error.message; }
  });

  fullscreenButton.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await screen.requestFullscreen();
      else await document.exitFullscreen();
      requestAnimationFrame(() => emulator?.fitInParent?.());
    } catch { message.textContent = 'Le plein écran n’est pas disponible dans ce navigateur.'; }
  });

  document.querySelectorAll('[data-button]').forEach((button) => {
    const value = BUTTONS[button.dataset.button];
    if (value === undefined) return;
    const press = (event) => {
      event.preventDefault();
      if (!emulator?.nes) return;
      try { button.setPointerCapture(event.pointerId); } catch {}
      emulator.nes.buttonDown(1, value);
    };
    const release = (event) => {
      event.preventDefault();
      if (emulator?.nes) emulator.nes.buttonUp(1, value);
    };
    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('contextmenu', event => event.preventDefault());
  });

  window.addEventListener('resize', () => emulator?.fitInParent?.());
  if (!window.jsnes) message.textContent = 'JSNES sera disponible dès que la connexion Internet sera active.';
})();
