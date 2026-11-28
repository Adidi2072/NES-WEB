(() => {
  const fileInput = document.getElementById('rom-file');
  const resetButton = document.getElementById('reset-button');
  const screen = document.getElementById('nes-screen');
  const status = document.getElementById('status');
  const message = document.getElementById('message');
  const liveDot = document.querySelector('.live-dot');
  let emulator = null;
  let currentRom = null;

  function setStatus(text, active = false) {
    status.textContent = text;
    liveDot.classList.toggle('active', active);
  }

  function startRom(romData) {
    if (!window.jsnes || !window.jsnes.Browser) {
      throw new Error('Le moteur JSNES ne s’est pas chargé. Vérifie ta connexion Internet puis recharge la page.');
    }
    if (emulator && typeof emulator.destroy === 'function') emulator.destroy();
    screen.innerHTML = '';
    emulator = new window.jsnes.Browser({
      container: screen,
      onError: (error) => {
        console.error(error);
        message.textContent = 'Erreur pendant l’émulation. Essaie une autre ROM.';
        setStatus('ERREUR');
      }
    });
    emulator.loadROM(romData);
    currentRom = romData;
    resetButton.disabled = false;
    setStatus('EN COURS', true);
    message.textContent = 'Jeu chargé ! Clique sur le jeu puis utilise les commandes clavier.';
  }

  fileInput.addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.nes')) {
      message.textContent = 'Ce fichier ne semble pas être une ROM NES (.nes).';
      return;
    }
    try {
      message.textContent = 'Chargement de ' + file.name + '…';
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const romData = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
      startRom(romData);
    } catch (error) {
      console.error(error);
      message.textContent = error.message || 'Impossible de charger ce fichier.';
      setStatus('ERREUR');
    }
    fileInput.value = '';
  });

  resetButton.addEventListener('click', () => {
    if (!currentRom) return;
    try { startRom(currentRom); }
    catch (error) { message.textContent = error.message; }
  });

  if (!window.jsnes) {
    message.textContent = 'JSNES sera disponible dès que la connexion Internet sera active.';
  }
})();
