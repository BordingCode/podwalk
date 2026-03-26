/* === Audio player === */
const AudioPlayer = (() => {
  let audio = null;
  let currentId = null;
  let playBtn = null;
  let progressBar = null;
  let barContainer = null;
  let timeCurrent = null;
  let timeTotal = null;

  function formatTime(sec) {
    if (isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function init(container, locationId, audioSrc) {
    destroy();
    currentId = locationId;

    audio = new Audio(audioSrc);
    audio.preload = 'metadata';

    playBtn = container.querySelector('.audio-play-btn');
    progressBar = container.querySelector('.audio-bar');
    barContainer = container.querySelector('.audio-bar-container');
    timeCurrent = container.querySelector('.audio-time-current');
    timeTotal = container.querySelector('.audio-time-total');

    playBtn.addEventListener('click', togglePlay);
    barContainer.addEventListener('click', seek);

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = pct + '%';
        timeCurrent.textContent = formatTime(audio.currentTime);
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      timeTotal.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('ended', () => {
      updatePlayIcon(false);
      progressBar.style.width = '0%';
      timeCurrent.textContent = '0:00';
    });
  }

  function togglePlay() {
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      updatePlayIcon(true);
    } else {
      audio.pause();
      updatePlayIcon(false);
    }
  }

  function updatePlayIcon(playing) {
    if (!playBtn) return;
    if (playing) {
      playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    } else {
      playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>';
    }
  }

  function seek(e) {
    if (!audio || !audio.duration) return;
    const rect = barContainer.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  }

  function destroy() {
    if (audio) {
      audio.pause();
      audio.src = '';
      audio = null;
    }
    currentId = null;
  }

  return { init, destroy };
})();
