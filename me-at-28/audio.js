(() => {
  const player = document.querySelector('.audio-player');
  if (!player) return;

  const playButton = player.querySelector('.audio-play-btn');
  const stopButton = player.querySelector('.audio-stop-btn');
  const progress = player.querySelector('.audio-progress-fill');
  const time = player.querySelector('.audio-time');
  const status = player.querySelector('.audio-status');
  const audio = new Audio(new URL('./me-at-28-audio.mp3', document.baseURI));
  audio.preload = 'metadata';

  const playIcon = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5L4 2.5z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="4" height="12" rx="1"/><rect x="9" y="2" width="4" height="12" rx="1"/></svg>';
  let stopped = true;

  const formatTime = (seconds) => {
    const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  };

  const render = () => {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const elapsed = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const playing = !audio.paused && !audio.ended;

    progress.style.width = `${duration ? (elapsed / duration) * 100 : 0}%`;
    time.textContent = `${formatTime(elapsed)} / ${formatTime(duration)}`;
    if (playButton.dataset.playing !== String(playing)) {
      playButton.innerHTML = playing ? pauseIcon : playIcon;
      playButton.dataset.playing = String(playing);
    }
    playButton.setAttribute('aria-label', playing ? 'Pause' : stopped ? 'Play' : 'Resume');
    stopButton.hidden = stopped;
  };

  playButton.addEventListener('click', async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      if (audio.ended) audio.currentTime = 0;
      await audio.play();
    } catch {
      status.textContent = 'Audio playback is unavailable.';
    }
  });

  stopButton.addEventListener('click', () => {
    audio.pause();
    audio.currentTime = 0;
    stopped = true;
    status.textContent = 'Article stopped';
    render();
  });

  audio.addEventListener('loadedmetadata', render);
  audio.addEventListener('durationchange', render);
  audio.addEventListener('timeupdate', render);
  audio.addEventListener('play', () => {
    stopped = false;
    status.textContent = 'Playing article';
    render();
  });
  audio.addEventListener('pause', () => {
    if (!stopped && !audio.ended) status.textContent = 'Article paused';
    render();
  });
  audio.addEventListener('ended', () => {
    stopped = true;
    status.textContent = 'Article finished';
    render();
  });
  audio.addEventListener('error', () => {
    playButton.disabled = true;
    status.textContent = 'Audio playback is unavailable.';
  });

  render();
  audio.load();
})();
