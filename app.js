const data = window.LIFE_DATA;
const app = document.getElementById('app');
const nav = document.getElementById('nav');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const byId = (id) => data.modes.find(mode => mode.id === id);
const tags = (list) => `<div class="tags">${list.map(tag => `<span>${esc(tag)}</span>`).join('')}</div>`;
const card = (item, cls='') => { const labels = { music:'进入音乐地图', drinks:'打开饮品实验室', wheel:'抽一个晚上' }; return `<article class="idea-card ${cls}"><h3>${esc(item[0])}</h3><p>${esc(item[1])}</p>${tags(item[2])}${item[3] ? `<button type="button" data-route="${esc(item[3])}">${labels[item[3]] || '打开'}</button>` : ''}</article>`; };
function room(id, body){ const mode = byId(id); return `<section class="room-head room-${id}"><h1>${esc(mode.mark)}</h1><p>${esc(mode.pageDescription || mode.text)}</p></section>${body(mode)}`; }
function musicGroups(){ return data.music.categories.map(([name, status, entry, description]) => { const records = data.music.records.filter(record => record[4] === name); return { name, status, entry, description, records, subtypes:[...new Set([entry, ...records.map(record => record[1])])] }; }); }
function musicJourney(group){
  const description = group.description || '这里留下的是听完以后真实写下的句子。';
  return `<header class="journey-head"><div><span class="eyebrow">正在走进</span><h2>${esc(group.name)}</h2><p>${esc(description)}</p></div><span class="journey-count">${group.records.length ? `${group.records.length} 段听感` : '尚未进入'}</span></header><div class="genre-path">${group.subtypes.map((subtype, index) => { const notes = group.records.filter(record => record[1] === subtype); return `<article class="genre-stop ${notes.length ? 'has-notes' : 'future-stop'}"><span class="path-index">${String(index + 1).padStart(2,'0')}</span><div><h3>${esc(subtype)}</h3>${notes.length ? notes.map(record => `<blockquote><div><time>${esc(record[0])}</time>${record[2] ? `<em>喜欢 ${esc(record[2])}/5</em>` : ''}</div><p>${esc(record[3])}</p></blockquote>`).join('') : `<p class="future-copy">还没有评论。它不是空缺，只是还没遇到那次想认真听的时刻。</p>`}</div></article>`; }).join('')}</div>`;
}
const nightDays = ['周一','周二','周三','周四','周五'];
let selectedNightTheme = '';
let selectedNightDuration = 'hour';
function nightDefault(){
  const dayIndex = new Date().getDay() - 1;
  return data.night.week[dayIndex] || { day:'今晚', theme:'game-night', note:'周末也可以随意转一个主题。' };
}
function nightTheme(id){ return data.night.themes.find(theme => theme.id === id) || data.night.themes[0]; }
function nightRoom(){
  const suggested = nightDefault();
  if(!selectedNightTheme || !data.night.themes.some(theme => theme.id === selectedNightTheme)) selectedNightTheme = suggested.theme;
  const theme = nightTheme(selectedNightTheme);
  const path = theme.paths.find(item => item.duration === selectedNightDuration) || theme.paths[1] || theme.paths[0];
  const durationLabels = { short:'一点时间', hour:'一小时', whole:'一个完整晚上' };
  const label = selectedNightTheme === suggested.theme ? `今天的默认：${suggested.day}` : '今晚选择的主题';
  return `<section class="night-studio"><header class="night-intro"><span class="eyebrow">工作日主题</span><p>${esc(suggested.note)}</p></header><section class="night-stage"><div class="night-copy"><span class="eyebrow">${esc(label)}</span><h2>${esc(theme.title)}</h2><p class="night-line">${esc(theme.line)}</p><div class="night-duration" aria-label="今晚有多少时间">${Object.entries(durationLabels).map(([id,name]) => `<button type="button" data-night-duration="${id}" class="${id === selectedNightDuration ? 'is-selected' : ''}">${name}</button>`).join('')}</div><article class="night-path"><span>${esc(path.label)}</span><h3>${esc(path.title)}</h3><p>${esc(path.text)}</p></article></div><aside class="night-actions"><button id="night-spin" type="button">转一个主题</button><button class="night-rest" type="button" data-night-rest>今晚就休息</button><p>不需要照着做完；从其中一件开始就够了。</p></aside></section><section class="night-library"><div><span class="eyebrow">全部主题</span><p>主题可以不止五个。星期只提供一个默认建议。</p></div><div class="night-theme-list">${data.night.themes.map(item => `<button type="button" data-night-theme="${esc(item.id)}" class="${item.id === theme.id ? 'is-selected' : ''}">${esc(item.title)}</button>`).join('')}</div></section></section>`;
}
function render(page){
  const routes = {
    now: () => `<section class="hero"><div class="eyebrow">${esc(data.now.eyebrow)}</div><h1>${esc(data.now.title)}</h1><p>${esc(data.now.summary)}</p></section><section class="portal-intro">从一扇门进去就好。</section><section class="portals">${data.modes.map(mode => `<a href="#${esc(mode.id)}" class="portal portal-${esc(mode.id)}"><span>${esc(mode.mark)}</span><em>${esc(mode.text)}</em></a>`).join('')}</section>`,
    gui: () => room('gui', mode => `<section class="shelf"><div class="shelf-label">家的台面</div>${mode.cards.map((item,index) => card(item, `shelf-item s${index+1}`)).join('')}</section>`),
    you: () => room('you', mode => `<section class="map-space"><div class="map-line line-a"></div><div class="map-line line-b"></div>${mode.cards.map((item,index) => `<article class="place-pin pin-${index+1}"><span>0${index+1}</span><div>${card(item)}</div></article>`).join('')}</section>`),
    shang: () => room('shang', mode => { const sideExperiences = mode.cards.filter(item => item[3] !== 'music'); return `<section class="culture-top">${sideExperiences.map(item => card(item,'culture-card')).join('')}</section><section class="music-strip"><div><span class="eyebrow">音乐地图</span><h2>已经听过的声音</h2><p>从一段当时留下的听感，走进你的声音地图。</p><button type="button" data-route="music">翻开音乐地图</button></div><div class="sound-dots">${data.music.categories.map(c => `<span class="${c[1] === '已进入' ? 'heard' : ''}" aria-label="${esc(c[0])}">${esc(c[0].slice(0,1))}</span>`).join('')}</div></section>`; }),
    shi: () => room('shi', mode => `<section class="lab-note">不发布、不必有用。每一个念头只需要先有一个小小的落点。</section><section class="lab-board">${mode.cards.map((item,index) => `<article class="lab-card"><span>实验 0${index+1}</span>${card(item)}</article>`).join('')}</section>`),
    ye: () => nightRoom(),
    music: () => {
      const groups = musicGroups();
      const selectedIndex = Math.max(0, groups.findIndex(group => group.records.length));
      return `<section class="detail-head music-intro"><a href="#shang">← 回到赏</a><div class="eyebrow">音乐地图</div><h1>声音不是清单，是一些会再回来的地方</h1><p>九次写下的感受，散落在几个正在形成的声音区域。先选一个区域，再沿着小类和当时的句子走进去。</p></section><section class="music-atlas"><header><div><span class="eyebrow">声场</span><h2>八个声音区域</h2></div><p>已进入的区域不是“完成”，只是已经有一段具体的相遇。</p></header><div class="region-grid">${groups.map((group, index) => `<button type="button" class="sound-region ${index === selectedIndex ? 'is-selected' : ''} ${group.records.length ? 'is-visited' : ''}" data-music-group="${index}"><small>${group.records.length ? `${group.records.length} 段听感` : '还未进入'}</small><strong>${esc(group.name)}</strong><span>${esc(group.entry)}</span></button>`).join('')}</div></section><section class="music-journey" id="music-detail">${musicJourney(groups[selectedIndex])}</section>`;
    },    drinks: () => `<section class="detail-head drink-intro"><a href="#gui">← 回到归</a><div class="eyebrow">饮品实验室</div><h1>留住会想再喝的一杯</h1><p>奶昔、调酒和无酒精饮品放在同一张桌子上。这里记录配方如何被调出来，也记录它在什么时刻刚好合适。</p></section><section class="drink-guide"><span>记录一杯时，只需要留下</span><div><b>名字</b><b>材料与比例</b><b>当时的口味</b><b>下次想改什么</b></div></section><section class="drink-recipes">${data.drinks.length ? data.drinks.map(recipe => `<article class="drink-recipe"><span>${esc(recipe.kind || '饮品')}</span><h2>${esc(recipe.name)}</h2><p>${esc(recipe.summary || '')}</p><div>${(recipe.ingredients || []).map(ingredient => `<i>${esc(ingredient)}</i>`).join('')}</div>${recipe.note ? `<blockquote>${esc(recipe.note)}</blockquote>` : ''}</article>`).join('') : `<div class="drink-empty"><span>第一杯还没被写下</span><h2>先喝，不必先建档。</h2><p>下一次真的做出想再喝的一杯时，再告诉我材料、感觉和想改的地方；我会把它留在这里。</p></div>`}</section>`,    timeline: () => `<section class="detail-head"><div class="eyebrow">time line</div><h1>那些没有消失的段落</h1><p>这里不写每日流水账，只保留在以后仍值得回看的思考和阶段。</p></section><section class="timeline">${data.timeline.map(item => `<article><span>${esc(item[0])}</span><h2>${esc(item[1])}</h2></article>`).join('')}</section>`
  };
  const current = routes[page] && !(data.audience === 'public' && page === 'timeline') ? page : 'now';
  nav.innerHTML = data.nav.map(([id,label]) => `<a href="#${id}" class="${id === current ? 'active' : ''}">${esc(label)}</a>`).join('');
  app.innerHTML = routes[current]();
  document.querySelectorAll('[data-route]').forEach(button => button.addEventListener('click', () => location.hash = button.dataset.route));
  document.querySelectorAll('[data-music-group]').forEach(button => button.addEventListener('click', () => { const index = Number(button.dataset.musicGroup); document.querySelectorAll('[data-music-group]').forEach(region => region.classList.toggle('is-selected', region === button)); const detail = document.getElementById('music-detail'); if(detail) detail.innerHTML = musicJourney(musicGroups()[index]); }));
  document.querySelectorAll('[data-night-theme]').forEach(button => button.addEventListener('click', () => { selectedNightTheme = button.dataset.nightTheme; render('ye'); }));
  document.querySelectorAll('[data-night-duration]').forEach(button => button.addEventListener('click', () => { selectedNightDuration = button.dataset.nightDuration; render('ye'); }));
  const nightSpin = document.getElementById('night-spin');
  if(nightSpin){ nightSpin.addEventListener('click', () => { const choices = data.night.themes.filter(theme => theme.id !== selectedNightTheme); selectedNightTheme = choices[Math.floor(Math.random() * choices.length)].id; render('ye'); }); }
  const nightRest = document.querySelector('[data-night-rest]');
  if(nightRest){ nightRest.addEventListener('click', () => { const stage = document.querySelector('.night-stage'); if(stage) stage.classList.toggle('is-resting'); nightRest.textContent = nightRest.textContent === '今晚就休息' ? '休息也是今晚的主题' : '今晚就休息'; }); }
  document.title = `${data.nav.find(item => item[0] === current)?.[1] || '赏'} · Life`;
}
function route(){ render(location.hash.replace('#','') || 'now'); }
window.addEventListener('hashchange',route);route();