// Lofi player built on the YouTube IFrame API. The first video is the main one, the rest are backups.
// To change the music, edit the ids below (keep only videos that play inside test.html).
const VIDEOS = [
  { id: 'sF80I-TQiW0', name: '90s Lofi Rain' },
  { id: '9kzE8isXlQY', name: 'Less Talk Lofi' },
  { id: 'Y9mRoCerrpY', name: 'Library Lofi' },
  { id: 'edlJaN2Xwhg', name: 'Lofi Café ' },

];

// How long a video may stay stuck before we try the next one
const LOAD_TIMEOUT = 15000;

const $ = (selector) => document.querySelector(selector);

let player;
let apiPromise;
let current = 0;
let failures = 0;
let wantsPlay = false;
let watchdog;

const setStatus = (text) => ($('#musicStatus').textContent = text);

// While loading, the overlay is shown and the play button is disabled
function setLoading(on, text) {
  $('#musicLoading').hidden = !on;
  $('#musicToggle').disabled = on;
  if (text) setStatus(text);
}

// The YouTube script is only downloaded when the player is opened
function loadApi() {
  apiPromise ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = reject;
    document.head.append(script);
  });
  return apiPromise;
}

// Some unavailable videos never report an error: if nothing starts in time, try the next one
function watch() {
  clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    const state = player.getPlayerState();
    if (state === YT.PlayerState.UNSTARTED) onError();
    else if (state === YT.PlayerState.BUFFERING) watch(); // slow connection, keep waiting
  }, LOAD_TIMEOUT);
}

// Plays right away if the user already pressed play, otherwise only prepares the video
function load(index) {
  setLoading(true, `Loading: ${VIDEOS[index].name}...`);
  if (wantsPlay) player.loadVideoById(VIDEOS[index].id);
  else player.cueVideoById(VIDEOS[index].id);
  watch();
}

function onStateChange({ data }) {
  const { ENDED, PLAYING, PAUSED, BUFFERING, CUED } = YT.PlayerState;
  const playing = data === PLAYING;
  $('#musicToggle').textContent = playing ? '⏸' : '▶';
  $('#musicToggle').setAttribute('aria-label', playing ? 'Pause music' : 'Play music');

  if (data === BUFFERING) {
    setStatus('Buffering...');
    watch();
  }
  if (data === CUED) {
    clearTimeout(watchdog);
    setLoading(false, 'Ready, press play');
  }
  if (data === PAUSED) {
    wantsPlay = false;
    clearTimeout(watchdog);
    setLoading(false, 'Paused');
  }
  if (playing) {
    wantsPlay = true;
    failures = 0;
    clearTimeout(watchdog);
    setLoading(false, `Now playing: ${VIDEOS[current].name}`);
  }
  // Loop: start the same video again when it ends
  if (data === ENDED) player.loadVideoById(VIDEOS[current].id);
}

// If a video is unavailable or cannot be embedded, try the next one
function onError(event) {
  console.warn('Music error:', event?.data ?? 'no response (timeout)', VIDEOS[current].id);
  failures++;
  if (failures >= VIDEOS.length) {
    clearTimeout(watchdog);
    return setLoading(false, 'Music is unavailable. Check the ids in src/music.js');
  }
  current = (current + 1) % VIDEOS.length;
  load(current);
  setStatus(`Video unavailable, trying ${VIDEOS[current].name}...`);
}

async function createPlayer() {
  setLoading(true, 'Loading player...');
  try {
    await loadApi();
  } catch {
    apiPromise = undefined; // allows trying again later
    return setLoading(false, 'Could not load the player');
  }
   player = new YT.Player('musicPlayer', {
    width: '100%',
    height: '100%',
    playerVars: { rel: 0, playsinline: 1, origin: location.origin },
    events: {
      // Load the first video the same way "next" does, so the ready event always fires
      onReady: () => load(current),
      onStateChange,
      onError,
    },
  });
}

function togglePlay() {
  if (!player?.getPlayerState) return;
  if (player.getPlayerState() === YT.PlayerState.PLAYING) {
    player.pauseVideo();
  } else {
    wantsPlay = true;
    player.playVideo();
    watch();
  }
}

function nextVideo() {
  if (!player?.getPlayerState) return;
  current = (current + 1) % VIDEOS.length;
  failures = 0;
  load(current);
}

function openDock() {
  $('#musicDock').hidden = false;
  $('#music').setAttribute('aria-expanded', 'true');
  if (!player) createPlayer();
}

// The video must stay visible while it plays, so closing the panel pauses it
function closeDock() {
  wantsPlay = false;
  clearTimeout(watchdog);
  player?.pauseVideo?.();
  $('#musicDock').hidden = true;
  $('#music').setAttribute('aria-expanded', 'false');
}

export function initMusic() {
  $('#music').addEventListener('click', () => ($('#musicDock').hidden ? openDock() : closeDock()));
  $('#musicClose').addEventListener('click', closeDock);
  $('#musicToggle').addEventListener('click', togglePlay);
  $('#musicNext').addEventListener('click', nextVideo);
}