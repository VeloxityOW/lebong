const song = document.getElementById('song');
const screens = ['ready', 'performance', 'finished'];
const START_TIME = 0;
const DURATION = 25;
let active = false, timer, wakeLock, run = 0;
function show(name) {
  screens.forEach(id => document.getElementById(id).hidden = id !== name);
}
async function start() {
  if (active) return;
  active = true;
  const token = ++run;
  document.getElementById('error').textContent = '';
  try {
    song.currentTime = START_TIME;
    await song.play();
    if (!active || token !== run) return;
    show('performance');
    timer = setInterval(() => {
      if (song.currentTime >= START_TIME + DURATION) finish();
    }, 20);
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(lock => {
        if (active && token === run) wakeLock = lock;
        else lock.release().catch(() => {});
      }).catch(() => {});
    }
  } catch (e) {
    active = false;
    show('ready');
    document.getElementById('error').textContent = 'Audio could not play. Tap to try again.';
  }
}
function finish() {
  if (!active) return;
  active = false;
  clearInterval(timer);
  song.pause();
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  show('finished');
}
document.getElementById('play').addEventListener('click', start);
document.getElementById('replay').addEventListener('click', start);
song.addEventListener('ended', finish);
song.addEventListener('timeupdate', () => {
  if (active && song.currentTime >= START_TIME + DURATION) finish();
});
