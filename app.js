const select = selector => document.querySelector(selector);
const sectionIds = ['overview','properties','structure','origins','question'];
const languageButtons = [...document.querySelectorAll('[data-language]')];
let language = 'zh-Hant';
let exchange = 0;
let connected = false;
try {
  const stored = localStorage.getItem('tidal-dossier-language');
  if (Object.hasOwn(translations, stored)) language = stored;
} catch {}
const make = (tag, text, className) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
};
const copy = () => translations[language];
function renderInteraction() {
  const text = copy();
  for (const [i, button] of [...select('#exchange').children].entries()) {
    button.setAttribute('aria-pressed', i === exchange);
  }
  select('.exchange-track').dataset.type = exchange;
  select('#exchange-note').textContent = text.exchangeNotes[exchange];
  select('#dwellings').classList.toggle('connected', connected);
  select('.bridge span').setAttribute('aria-hidden', !connected);
  select('#join').textContent = connected ? text.separate : text.join;
  select('#join').setAttribute('aria-pressed', connected);
  select('#join-status').textContent = connected ? text.joinStatus : text.apartStatus;
}
function render() {
  const text = copy();
  document.documentElement.lang = language;
  document.title = language === 'en' ? 'Pelagic Membrane | Material Dossier' : text.name + '｜Pelagic Membrane';
  document.querySelectorAll('[data-t]').forEach(node => {
    node.textContent = node.dataset.t.split('.').reduce((value, key) => value[key], text);
  });
  for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.language === language);
  select('.culture-en').hidden = select('.english-name').hidden = language === 'en';
  select('#index').replaceChildren(...sectionIds.map((id,i) => {
    const link = make('a', text.sections[i]);
    link.href = '#' + id;
    if (i) select('#' + id + ' h2').textContent = text.sections[i];
    return link;
  }));
  const rows = text.labels.flatMap((label,i) => {
    const value = make('dd', text.values[i]);
    if (i === 0) value.append(make('p', text.notes[0], 'handwriting'));
    return [make('dt',label),value];
  });
  select('#metadata').replaceChildren(...rows);
  select('#traits').replaceChildren(...text.traits.map((value,i) => make('p',value,i === 4 ? 'pull' : '')));
  select('#structure-text').replaceChildren(...text.structure.map(value => make('p',value)));
  select('#life').replaceChildren(...text.life.map(value => make('p',value)));
  select('#hypotheses').replaceChildren(...text.hypotheses.map((title,i) => {
    const card = make('div','','hypothesis');
    card.append(make('h3',title),make('p',text.origins[i]));
    return card;
  }));
  select('#exchange').replaceChildren(...text.exchange.map((name,i) => {
    const button = make('button',name);
    button.type = 'button';
    button.onclick = () => { exchange = i; renderInteraction(); };
    return button;
  }));
  renderInteraction();
  updateIndex();
}
function updateIndex() {
  let active = sectionIds[0];
  for (const id of sectionIds) {
    if (document.getElementById(id).getBoundingClientRect().top < 160) active = id;
  }
  for (const link of select('#index').children) {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
for (const button of languageButtons) button.onclick = () => {
  const anchor = select('#index [aria-current]')?.hash || '#overview';
  const section = select(anchor);
  const offset = section.getBoundingClientRect().top;
  language = button.dataset.language;
  try { localStorage.setItem('tidal-dossier-language',language); } catch {}
  render();
  window.scrollBy({ top:section.getBoundingClientRect().top - offset, behavior:'instant' });
};
select('#join').onclick = () => { connected = !connected; renderInteraction(); };
window.addEventListener('scroll',updateIndex,{passive:true});
render();

const canvas = select('#specimen');
const context = canvas.getContext('2d');
function drawSpecimen() {
  const { width, height } = canvas.getBoundingClientRect();
  const density = Math.min(devicePixelRatio,2);
  canvas.width = width * density;
  canvas.height = height * density;
  const cx = width / 2, cy = (height - 28) / 2;
  const scale = Math.min(width * .36, height * .40);
  context.scale(density,density);
  const glow = context.createRadialGradient(cx,cy,0,cx,cy,scale*1.65);
  glow.addColorStop(0,'#1d534d'); glow.addColorStop(1,'#081719');
  context.fillStyle = glow; context.fillRect(0,0,width,height);
  context.lineWidth = .65;
  context.strokeStyle = '#558e8340';
  for (let x=14;x<width;x+=25) { context.beginPath(); context.moveTo(x,0); context.lineTo(x,height); context.stroke(); }
  for (let y=14;y<height;y+=25) { context.beginPath(); context.moveTo(0,y); context.lineTo(width,y); context.stroke(); }
  context.save();
  context.translate(cx,cy);
  context.rotate(-.27);
  for (let band=0;band<66;band++) {
    context.beginPath();
    for (let step=0;step<=170;step++) {
      const angle = step / 170 * Math.PI * 2;
      const radius = scale * (.25 + band / 66 * .81);
      const ripple = 1 + .19 * Math.sin(angle*3 + band*.042) + .12 * Math.cos(angle*5 - band*.064);
      const x = Math.cos(angle)*radius*ripple + .08*radius*Math.sin(angle*2);
      const y = Math.sin(angle)*radius*.59*ripple + Math.sin(angle*2+band*.08)*scale*.12;
      if (step === 0) context.moveTo(x,y); else context.lineTo(x,y);
    }
    context.strokeStyle = band % 7 === 0 ? '#bdf5e2ba' : '#7bcdb56b';
    context.stroke();
  }
  context.restore();
}
if (context) new ResizeObserver(drawSpecimen).observe(canvas);
