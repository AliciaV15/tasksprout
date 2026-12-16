// Lofi player built on the YouTube IFrame API. The first video is the main one, the rest are backups.
const VIDEOS = [
  { id: 'sF80I-TQiW0', name: '90s lofi rain' },
  { id: 'jfKfPfyJRdk', name: 'Lofi Girl radio' },
  { id: 'rUxyKA_-grg', name: 'Lofi Girl sleep/chill' },
];

const $ = (selector) => document.querySelector(selector);

let player;
let apiPromise;
let current = 0;
let failures = 0;
let wantsPlay = false;

const setStatus = (text) => ($('#musicStatus').textContent = text);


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

// Plays right away if the user already pressed play, otherwise only prepares the video
const load = (index) =>
  wantsPlay ? player.loadVideoById(VIDEOS[index].id) : player.cueVideoById(VIDEOS[index].id);


function onStateChange({ data }) {
  const playing = data === YT.PlayerState.PLAYING;
  $('#musicToggle').textContent = playing ? '⏸' : '▶';
  $('#musicToggle').setAttribute('aria-label', playing ? 'Pause music' : 'Play music');

  if (playing) {
    failures = 0;
    setStatus(`Now playing: ${VIDEOS[current].name}`);
  }
  // Loop: start the same video again when it ends
  if (data === YT.PlayerState.ENDED) player.loadVideoById(VIDEOS[current].id);
}

// If a video is unavailable or cannot be embedded, try the next one
function onError() {

  failures++;
  if (failures >= VIDEOS.length) return setStatus('Music is unavailable right now');
  current = (current + 1) % VIDEOS.length;
  setStatus('Switching to a backup...');
  load(current);
}

async function createPlayer() {
  try {
    await loadApi();
  } catch {
    return setStatus('Could not load the player');
  }
  player = new YT.Player('musicPlayer', {
    width: '100%',
    height: '100%',

    videoId: VIDEOS[current].id,
    playerVars: { rel: 0, playsinline: 1, origin: location.origin },
    events: {
      onReady: () => setStatus('Press play to start'),
      onStateChange,
      onError,
    },
  });
}

function togglePlay() {
  if (!player?.getPlayerState) return setStatus('Loading player...');
  if (player.getPlayerState() === YT.PlayerState.PLAYING) {
    wantsPlay = false;
    player.pauseVideo();
  } else {

    wantsPlay = true;
    player.playVideo();
  }
}

function nextVideo() {
  if (!player?.getPlayerState) return;
  current = (current + 1) % VIDEOS.length;
  failures = 0;
  load(current);
  setStatus(`Loading: ${VIDEOS[current].name}`);
}

function openDock() {
  $('#musicDock').hidden = false;
  $('#music').setAttribute('aria-expanded', 'true');

  if (!player) createPlayer();
}

// The video must stay visible while it plays, so closing the panel pauses it
function closeDock() {
  wantsPlay = false;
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