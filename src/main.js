import './style.css';
import { icon } from './icons.js';
import { chapters, endings, scenes, tracks } from './story.js';
import { playMusic, setVolume, stopMusic } from './audio.js';

const saveKey = 'she-exe.v1';
const newGame = () => ({
  node: 'boot', affinity: 12, memories: ['boot'], endings: [],
  name: '', favorite: '', theme: 'auto', motion: true, muted: false, unlocked: false, track: 0,
});

function readSave() {
  try {
    const parsed = JSON.parse(localStorage.getItem(saveKey));
    return parsed && (scenes[parsed.node] || endings[parsed.node]) ? { ...newGame(), ...parsed } : newGame();
  } catch {
    return newGame();
  }
}

let state = readSave();
let playing = false;
let audioPending = false;
let message = '';
let noticeTimeout;
let saveAvailable = true;
const artwork = {
  night: ['/mio-room.webp', '澪坐在雨夜的房间里，戴着紫色发夹，耳机垂在颈间。'],
  dawn: ['/mio-dawn.webp', '晨光透过窗户，澪坐在桌前微笑。'],
};
let lastFocus;
const app = document.querySelector('#app');
const nav = [
  ['chat', '对话', 'DIALOGUE'],
  ['archive', '记忆库', 'MEMORY'],
  ['radio', '雨夜电台', 'RADIO'],
  ['desk', '桌面', 'DESKTOP'],
  ['settings', '设置', 'SETTINGS'],
];
const navIcons = { chat: 'chat', archive: 'folder', radio: 'radio', desk: 'wallpaper', settings: 'setting' };
const themes = [
  ['auto', '随剧情变化', '跟随澪的心情与章节'],
  ['rain', '雨夜紫', '窗沿有雨，房间亮着紫光'],
  ['dawn', '黎明粉', '第一班列车驶过远处'],
  ['blue', '深海蓝', '夜色把街灯染成蓝色'],
];
const memoryText = {
  boot: ['初次连线', '今天有人敲了敲我的屏幕。我以为那只是雨。'],
  star: ['屋顶的流星', '夏帆离我那么近。我却把「下次」说得那么轻。'],
  draft: ['夏帆的草稿', '画里我们肩并着肩，好像那天我真的赴约了。'],
};

function persist() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
    saveAvailable = true;
  } catch {
    saveAvailable = false;
  }
  document.querySelector('#save-status').textContent = saveAvailable ? '本地存档' : '存储不可用';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function getScene() {
  if (!endings[state.node]) return scenes[state.node];
  return { chapter: state.node === 'goodbye' ? 2 : 3, mood: state.node === 'together' ? '幸福' : '安静',
    line: endings[state.node][1], choices: [] };
}

function getLine(scene) {
  const name = state.name;
  if (state.node === 'boot' && name) return `……${name}？你回来了。我还没关灯。再陪我一会儿，好吗？`;
  if (state.node === 'train' && name) return scene.line.replace('下次你', `${name}，下次你`);
  if (state.node === 'together' && state.favorite) return `${scene.line} 她还记得你喜欢「${state.favorite}」。`;
  return scene.line;
}

function updateClock() {
  const date = new Date();
  document.querySelector('#clock').textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  document.querySelector('#date').textContent = new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' }).format(date);
}

app.innerHTML = `
  <header class="topbar">
    <div class="top-inner">
      <button type="button" class="brand" data-open="chat" aria-label="回到对话">
        <img src="/moon.svg" alt="" width="42" height="42">
        <span><strong>SHE<span>.EXE</span></strong><small>她在屏幕里</small></span>
      </button>
      <div class="session"><span class="light"></span> 午夜连接已建立</div>
      <div class="top-actions">
        <button type="button" class="icon-button" id="sound" data-action="mute"></button>
        <span class="top-divider"></span>
        <div class="clock"><time id="clock"></time><small id="date"></small></div>
      </div>
    </div>
  </header>
  <main class="layout">
    <aside class="sidebar">
      <p class="rail-label">DESKTOP <span>⌘</span></p>
      <nav aria-label="桌面应用">
        ${nav.map(([id, label, en]) => `<button class="nav-button" data-open="${id}" type="button">
          <span class="nav-icon">${icon(navIcons[id])}</span><span class="nav-copy"><strong>${label}</strong><small>${en}</small></span>
          <span class="nav-arrow">${icon('chevron', 14)}</span></button>`).join('')}
      </nav>
      <div class="rail-note"><span class="light"></span><span id="save-status">本地存档</span></div>
    </aside>
    <section class="game" aria-label="互动故事">
      <div class="window">
        <div class="titlebar"><span class="lights"><i></i><i></i><i></i></span><span class="window-title">${icon('cmd', 14)} mio_room.exe</span><button class="window-tool" type="button" data-open="desk" aria-label="桌面外观">${icon('wallpaper', 16)}</button></div>
        <div class="scene" id="scene">
          <img class="scene-art" src="/mio-room.webp" alt="澪坐在雨夜的房间里，戴着紫色发夹，耳机垂在颈间。" fetchpriority="high">
          <div class="scene-color"></div><div class="rain"></div><div class="meteor"></div><div class="scene-film"></div>
          <div class="scene-location"><span class="light"></span> MIO'S ROOM</div>
          <div class="scene-weather">${icon('rain', 17)} <span id="weather"></span></div>
          <div class="dialogue">
            <div class="speaker"><strong>澪</strong><span>MIO</span></div>
            <div class="dialogue-box" id="line" aria-live="polite"></div>
          </div>
        </div>
      </div>
      <div class="responses">
        <div class="responses-head"><span>${icon('star', 14)} <span id="choice-label">选择你的回应</span></span><small id="key-hint">按 1–3 快速选择</small></div>
        <div id="choices"></div>
      </div>
    </section>
    <aside class="inspector" aria-label="剧情状态">
      <section class="profile panel">
        <p class="panel-kicker">${icon('moon', 14)} <span>当前连接</span></p>
        <div class="profile-person"><img src="/mio-avatar.webp" width="53" height="53" alt=""><div><h1>澪 <span>MIO</span></h1><span class="online"><span class="light"></span> 在线</span></div></div>
        <div class="meter"><div><span>${icon('heart', 15)} 亲密度</span><strong id="affinity"></strong></div><progress id="affinity-bar" max="100" aria-label="亲密度"></progress></div>
        <div class="mood"><span>当前心情</span><strong id="mood"></strong></div>
      </section>
      <section class="progress-panel panel">
        <p class="panel-kicker">${icon('book', 14)} <span>故事进度</span></p>
        <ol class="chapter-list" id="chapters"></ol>
      </section>
      <button type="button" class="locked-card panel" id="hidden-entry" data-open="archive"></button>
    </aside>
  </main>
  <footer class="footer"><span>SHE.EXE <span class="footer-dot">/</span> 一个关于雨夜、记忆和心动的故事</span><span class="footer-right">LOCAL SESSION <i class="light"></i></span></footer>
  <dialog id="app-dialog" aria-labelledby="dialog-title">
    <div class="dialog-head"><h2 id="dialog-title"></h2><button class="icon-button" data-action="close" type="button" aria-label="关闭窗口">${icon('close')}</button></div>
    <div class="dialog-body" id="dialog-body"></div>
  </dialog>
  <div id="notice" class="notice" role="status"></div>
`;

const dialog = document.querySelector('#app-dialog');
const body = document.querySelector('#dialog-body');

function render() {
  const scene = getScene();
  const theme = state.theme === 'auto' ? (scene.chapter === 3 ? 'dawn' : scene.mood === '低落' ? 'blue' : 'rain') : state.theme;
  document.documentElement.dataset.theme = theme;
  document.querySelector('#scene').dataset.chapter = scene.chapter;
  const art = document.querySelector('.scene-art');
  const [source, alt] = artwork[theme === 'dawn' ? 'dawn' : 'night'];
  if (art.getAttribute('src') !== source) art.src = source;
  art.alt = alt;
  document.documentElement.dataset.motion = state.motion ? 'on' : 'off';
  document.querySelector('#weather').textContent = { rain: '小雨', dawn: '雨后晨光', blue: '深夜薄雾' }[theme];
  document.querySelector('#line').innerHTML = `${endings[state.node] ? `<strong class="ending-title">结局 · ${endings[state.node][0]}</strong>` : ''}<p>${escapeHtml(getLine(scene))}</p><span class="dialogue-mark">◆</span>`;
  document.querySelector('#affinity').textContent = `${state.affinity}%`;
  document.querySelector('#affinity-bar').value = state.affinity;
  document.querySelector('#mood').innerHTML = `${icon('star', 13)} ${scene.mood}`;
  document.querySelector('#chapters').innerHTML = chapters.map((chapter, index) => {
    const status = index === scene.chapter ? 'current' : index < scene.chapter ? 'past' : '';
    return `<li class="${status}" ${status === 'current' ? 'aria-current="step"' : ''}><span class="chapter-dot"></span><div><small>CH. 0${index + 1}</small><strong>${chapter}</strong></div>${status === 'current' ? `<span class="chapter-live">${endings[state.node] ? '已归档' : '进行中'}</span>` : ''}</li>`;
  }).join('');
  const available = state.unlocked || scene.chapter >= 2;
  document.querySelector('#hidden-entry').innerHTML = `<span class="lock-icon">${icon(available ? 'folder' : 'lock', 18)}</span><span><strong>隐藏剧情</strong><small>${state.unlocked ? '未发送的草稿已解锁' : available ? '发现一份加密草稿' : '尚未解锁'}</small></span>${icon('chevron', 15)}`;
  const options = scene.choices;
  const inputLabel = scene.input === 'name' ? '你的称呼' : '你喜欢的东西';
  document.querySelector('#choice-label').textContent = endings[state.node] ? '故事已归档' : '选择你的回应';
  document.querySelector('#key-hint').textContent = options.length > 1 ? `按 1–${options.length} 快速选择` : options.length ? '按 1 快速选择' : '';
  document.querySelector('#choices').innerHTML = `
    ${scene.input ? `<form class="identity-form" data-form="identity"><label for="identity">${inputLabel}</label><div><input name="value" id="identity" required maxlength="24" value="${escapeHtml(state[scene.input])}" placeholder="${inputLabel}"><button class="action primary">告诉澪</button></div></form>` : ''}
    <div class="choice-grid ${options.length === 1 ? 'single' : ''}">${options.map(([label], index) => `<button class="choice" data-choice="${index}" type="button"><span class="choice-index">0${index + 1}</span><span>${label}</span>${icon('arrow', 16)}</button>`).join('')}
    ${endings[state.node] ? '<button class="choice" data-action="replay" type="button">再开一个晚上</button><button class="choice" data-open="archive" type="button">查看回忆与结局</button>' : ''}</div>`;
  syncNav();
  renderSound();
  persist();
}

function renderSound() {
  const button = document.querySelector('#sound');
  button.innerHTML = icon(state.muted ? 'mute' : 'volume', 19);
  button.setAttribute('aria-label', state.muted ? '取消静音' : '静音');
  button.setAttribute('aria-pressed', state.muted);
}

function syncNav() {
  const active = dialog.open ? dialog.dataset.panel : 'chat';
  for (const button of document.querySelectorAll('.nav-button')) {
    if (button.dataset.open === active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

function toast(text) {
  const notice = document.querySelector('#notice');
  notice.textContent = text;
  notice.classList.add('visible');
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => notice.classList.remove('visible'), 2400);
}

function go(target, gain = 0) {
  if (target.startsWith('@')) {
    openPanel(target.slice(1));
    return;
  }
  state.node = target;
  state.affinity = Math.min(100, state.affinity + gain * 5);
  if (memoryText[target] && !state.memories.includes(target)) state.memories.push(target);
  if (endings[target] && !state.endings.includes(target)) state.endings.push(target);
  render();
  document.querySelector('#line').setAttribute('tabindex', '-1');
  document.querySelector('#line').focus({ preventScroll: true });
}

function choose(index) {
  const choice = getScene().choices[index];
  if (choice) go(choice[1], choice[2]);
}

function memoryPanel() {
  const entries = state.memories.map(id => memoryText[id]).filter(Boolean);
  return `
    <p class="dialog-intro">澪把这些瞬间留在这台电脑上。</p>
    ${state.name || state.favorite ? `<div class="record"><strong>澪记得你</strong><p>${state.name ? `称呼　${escapeHtml(state.name)}<br>` : ''}${state.favorite ? `喜欢　${escapeHtml(state.favorite)}` : ''}</p></div>` : ''}
    ${entries.map(([title, line]) => `<details class="record"><summary>${title}</summary><p>${line}</p></details>`).join('')}
    <div class="record encrypted"><strong>${icon(state.unlocked ? 'folder' : 'lock', 16)} 未发送的草稿</strong>
      ${state.unlocked ? '<p>夏帆把两个人画在同一个分镜里。</p>' :
      getScene().chapter >= 2 ? `<p>需要四位数字。提示藏在雨夜电台的 B 面。</p>
        <form data-form="password"><label for="password" class="sr-only">草稿密码</label><div class="form-row"><input id="password" name="code" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="四位密码" required><button class="action primary">解锁</button></div><p class="form-message" id="password-message" role="status">${message}</p></form>
        <button class="text-action" data-open="radio" type="button">打开雨夜电台 ${icon('arrow', 14)}</button>` :
      '<p>等澪提起一份旧草稿，这个文件夹也许就能打开。</p>'}
    </div>
    <h3>已发现结局 <span>${state.endings.length} / ${Object.keys(endings).length}</span></h3>
    ${state.endings.length ? state.endings.map(id => `<details class="record"><summary>${endings[id][0]}</summary><p>${endings[id][1]}</p></details>`).join('') : '<p class="dialog-intro">还没有归档的结局。</p>'}
  `;
}

function radioPanel() {
  const track = tracks[state.track];
  return `<div class="player ${playing ? 'playing' : ''}">
      <div class="vinyl" aria-hidden="true"><i></i></div><div><small>NOW TUNED</small><h3>${track.title}</h3><p>${track.subtitle}</p></div>
      <button class="play-button" data-action="play" type="button" aria-label="${playing ? '暂停' : '播放'}">${icon(playing ? 'pause' : 'play', 24)}</button>
    </div>
    ${tracks.map(({ title, subtitle }, i) => `<button class="track" data-track="${i}" type="button" aria-pressed="${i === state.track}"><small>0${i + 1}</small><span><strong>${title}</strong><span>${subtitle}</span></span>${icon(i === state.track && playing ? 'pause' : 'play', 16)}</button>`).join('')}
    ${state.track === 1 ? '<p class="radio-note">澪的手写便签：「凌晨 03:17，月台没人。把冒号擦掉，就是草稿的锁。」</p>' : '<p class="dialog-intro">音乐会在关掉电台窗口后继续播放。</p>'}`;
}

function desktopPanel() {
  return `<p class="dialog-intro">为澪的房间挑一束光。${getScene().chapter === 1 ? '窗外的流星正在经过。' : ''}</p>
    <div class="themes">${themes.map(([id, title, description]) => `<button class="theme-card" data-theme-option="${id}" type="button" aria-pressed="${state.theme === id}"><span class="theme-preview ${id}"></span><strong>${title}</strong><small>${description}</small></button>`).join('')}</div>`;
}

function settingsPanel() {
  return `<div class="settings-row"><div><strong>动态桌面</strong><p>雨滴、胶片光晕和唱片转动</p></div><button class="action" data-action="motion" aria-pressed="${state.motion}" type="button">${state.motion ? '已开启' : '已关闭'}</button></div>
    <div class="settings-row"><div><strong>声音</strong><p>雨夜电台的播放音量</p></div><button class="action" data-action="mute" aria-pressed="${state.muted}" type="button">${state.muted ? '已静音' : '有声'}</button></div>
    <div class="settings-row"><div><strong>重新连线</strong><p>从头开始，保留称呼、回忆和已发现的结局</p></div><button class="action" data-action="replay" type="button">重玩故事</button></div>
    <div class="settings-row"><div><strong>清空本地存档</strong><p>删除这台设备上的游戏进度与个人记忆</p></div><button class="action danger" data-action="confirm-clear" type="button">清空</button></div>`;
}

function renderPanel(focusAction) {
  const id = dialog.dataset.panel;
  document.querySelector('#dialog-title').innerHTML = `${icon(navIcons[id])} ${nav.find(item => item[0] === id)[1]}`;
  body.innerHTML = { archive: memoryPanel, radio: radioPanel, desk: desktopPanel, settings: settingsPanel }[id]();
  if (focusAction) body.querySelector(focusAction)?.focus();
}

function openPanel(id) {
  if (id === 'chat') {
    if (dialog.open) dialog.close();
    return;
  }
  if (!dialog.open) lastFocus = document.activeElement;
  dialog.dataset.panel = id;
  message = '';
  renderPanel();
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('[data-action="close"]').focus();
  syncNav();
}

function replay() {
  state = { ...state, node: 'boot', affinity: 12, unlocked: false };
  if (dialog.open) dialog.close();
  render();
  toast('重新连线成功');
}

async function togglePlayback() {
  if (audioPending) return;
  if (playing) {
    stopMusic();
    playing = false;
  } else {
    audioPending = true;
    try {
      playing = await playMusic(state.track, state.muted);
      setVolume(state.muted);
    } catch {
      toast('当前浏览器无法播放电台');
    } finally {
      audioPending = false;
    }
  }
  if (dialog.open && dialog.dataset.panel === 'radio') renderPanel('[data-action="play"]');
}

dialog.addEventListener('close', () => {
  syncNav();
  if (lastFocus?.isConnected) lastFocus.focus();
  lastFocus = null;
});

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

app.addEventListener('click', async event => {
  const control = event.target.closest('button');
  if (!control) return;
  const { open, choice, action, track, themeOption } = control.dataset;
  if (open) openPanel(open);
  if (choice !== undefined) choose(Number(choice));
  if (themeOption) {
    state.theme = themeOption;
    render();
    renderPanel(`[data-theme-option="${themeOption}"]`);
  }
  if (track !== undefined && !audioPending) {
    const next = Number(track);
    if (next !== state.track && playing) {
      stopMusic();
      playing = false;
    }
    state.track = next;
    persist();
    await togglePlayback();
  }
  if (action === 'mute') {
    state.muted = !state.muted;
    setVolume(state.muted);
    renderSound();
    persist();
    if (dialog.open) renderPanel('[data-action="mute"]');
    toast(state.muted ? '已静音' : '声音已开启');
  }
  if (action === 'motion') {
    state.motion = !state.motion;
    render();
    renderPanel('[data-action="motion"]');
  }
  if (action === 'close') dialog.close();
  if (action === 'play') await togglePlayback();
  if (action === 'replay') replay();
  if (action === 'confirm-clear') {
    body.innerHTML = '<p>确定要删除本机所有进度、结局和记忆吗？</p><div class="form-row"><button class="action" data-action="cancel-clear" type="button">取消</button><button class="action danger" data-action="clear" type="button">确认清空</button></div>';
    body.querySelector('[data-action="cancel-clear"]').focus();
  }
  if (action === 'cancel-clear') renderPanel('[data-action="confirm-clear"]');
  if (action === 'clear') {
    stopMusic();
    playing = false;
    state = newGame();
    dialog.close();
    render();
    toast('本地存档已清空');
  }
});

app.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.target);
  if (event.target.dataset.form === 'identity') {
    const scene = getScene();
    const value = fields.get('value').trim();
    if (!value) {
      toast('请先写点什么');
      return;
    }
    state[scene.input] = value;
    go(scene.input === 'name' ? 'hobby' : 'star', 1);
    toast('澪记住了');
  }
  if (event.target.dataset.form === 'password') {
    if (fields.get('code') !== '0317') {
      message = '密码不对。再看看 B 面的手写便签。';
      document.querySelector('#password-message').textContent = message;
      return;
    }
    state.unlocked = true;
    dialog.close();
    go('draft', 2);
    toast('已解锁 · 未发送的草稿');
  }
});

document.addEventListener('keydown', event => {
  if (dialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, [contenteditable]')) return;
  if (/^[123]$/.test(event.key)) choose(Number(event.key) - 1);
});

render();
updateClock();
setInterval(updateClock, 1000);
