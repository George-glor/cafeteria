// ── ADD JS CLASS (enables reveal animations) ──
document.documentElement.classList.add('js-reveal');

// ── PARTICLES (animated background) ──
function initParticles() {
  const c = document.querySelector('.particles');
  if (!c) return;
  for (let i = 0; i < 32; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 1.2 + Math.random() * 2.5;
    p.style.cssText = `left:${Math.random()*100}%;width:${size}px;height:${size}px;`
      + `background:${Math.random()>.6?'#c9a84c':'rgba(244,237,224,.45)'};`
      + `--d:${8+Math.random()*16}s;--delay:${Math.random()*16}s;`
      + `--dx:${(Math.random()-.5)*100}px;--op:${.08+Math.random()*.28};`;
    c.appendChild(p);
  }
}

// ── NAV SCROLL ──
function initNav() {
  const nav = document.querySelector('nav#navbar');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
}

// ── MOBILE MENU ──
function initMobile() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileNav');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    menu.classList.toggle('open');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    btn.classList.remove('open'); menu.classList.remove('open');
  }));
}

// ── SCROLL REVEAL — fixed for local files ──
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  // Use IntersectionObserver with generous rootMargin so elements
  // that are already visible on load get triggered immediately
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });

  reveals.forEach(el => obs.observe(el));

  // Fallback: after 300ms force-reveal anything still in viewport
  // (handles local file:// where IO fires late)
  setTimeout(() => {
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 200) {
        el.classList.add('in');
      }
    });
  }, 300);
}

// ── LANGUAGE ──
let LANG = 'sv';
try { LANG = localStorage.getItem('norr-lang') || 'sv'; } catch(e){}

function applyLang(lang) {
  LANG = lang;
  try { localStorage.setItem('norr-lang', lang); } catch(e){}
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  document.querySelectorAll('[data-sv]').forEach(el => {
    const t = el.getAttribute('data-' + lang);
    if (!t) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = t;
    else el.innerHTML = t;
  });
}

function initLang() {
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.addEventListener('click', () => applyLang(b.dataset.lang));
  });
  applyLang(LANG);
}

// ── MENU TABS ──
function initMenuTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  if (!tabs.length) return;
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById('tab-' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });
}

// ── CHAT ──
const CHAT_DATA = {
  sv: {
    greeting: 'Hej och välkommen till NORR! ☕ Hur kan vi hjälpa dig idag?',
    sugs: ['Menypriser?','Öppettider','Allergeninfo','Lunchinfo','Var ligger ni?','Boka bord'],
    replies: {
      meny:    'Vår meny har specialkaffe från 38 kr, bakverk från 42 kr och lunch från 115 kr. Kolla meny-sidan!',
      pris:    'Kaffe 38–62 kr · Bakverk 42–52 kr · Frukost 75–105 kr · Lunch 115–145 kr.',
      öppet:   'Mån–Fre 07:00–18:00 · Lör–Sön 08:00–17:00. Välkommen!',
      lunch:   'Lunch 11:00–14:00, mån–fre. Kaffe ingår! Från 115 kr.',
      allergen:'Vi hanterar de flesta allergier. Fråga personalen eller maila oss.',
      var:     'Stockholm — exakt adress meddelas strax före öppning. Följ @norrsthlm!',
      boka:    'Boka via bokningssidan eller maila bokningar@norrsthlm.se.',
      wifi:    'Ja, gratis WiFi finns! Lösenord fås vid beställning.',
      default: 'Tack! Hör av dig på hej@norrsthlm.se så hjälper vi dig. 🙏'
    }
  },
  en: {
    greeting: 'Hello and welcome to NORR! ☕ How can we help you today?',
    sugs: ['Menu prices?','Opening hours','Allergy info','Lunch info','Where are you?','Book a table'],
    replies: {
      menu:   'Our menu has specialty coffee from 38 SEK, pastries from 42 SEK and lunch from 115 SEK.',
      price:  'Coffee 38–62 SEK · Pastries 42–52 SEK · Breakfast 75–105 SEK · Lunch 115–145 SEK.',
      open:   'Mon–Fri 07:00–18:00 · Sat–Sun 08:00–17:00. Welcome!',
      lunch:  'Lunch 11:00–14:00, Mon–Fri. Coffee included! From 115 SEK.',
      allerg: 'We accommodate most allergies. Ask staff or email us.',
      where:  'Stockholm — exact address announced shortly before opening. Follow @norrsthlm!',
      book:   'Book via the reservation page or email bokningar@norrsthlm.se.',
      wifi:   'Yes, free WiFi available! Password provided upon ordering.',
      default:'Thanks! Reach us at hej@norrsthlm.se and we\'ll help. 🙏'
    }
  }
};

let chatOpen = false;
let chatInited = false;

function addMsg(text, type) {
  const msgs = document.getElementById('chatMsgs');
  if (!msgs) return;
  const el = document.createElement('div');
  el.className = 'cmsg ' + type;
  el.textContent = text;
  msgs.appendChild(el);
  msgs.scrollTop = msgs.scrollHeight;
}

function getBotReply(input) {
  const lower = input.toLowerCase();
  const r = CHAT_DATA[LANG].replies;
  for (const key of Object.keys(r)) {
    if (key !== 'default' && lower.includes(key)) return r[key];
  }
  return r.default;
}

function sendChat() {
  const inp = document.getElementById('chatInp');
  const msg = inp.value.trim();
  if (!msg) return;
  addMsg(msg, 'user');
  inp.value = '';
  setTimeout(() => addMsg(getBotReply(msg), 'bot'), 550);
}

function initChatUI() {
  if (chatInited) return;
  chatInited = true;
  const data = CHAT_DATA[LANG];
  addMsg(data.greeting, 'bot');
  const sugs = document.getElementById('chatSugs');
  if (sugs) {
    sugs.innerHTML = data.sugs.map(s =>
      `<button class="csug" onclick="addMsg('${s}','user');setTimeout(()=>addMsg(getBotReply('${s}'),'bot'),500)">${s}</button>`
    ).join('');
  }
  const inp = document.getElementById('chatInp');
  if (inp) {
    inp.placeholder = LANG === 'sv' ? 'Skriv ett meddelande...' : 'Type a message...';
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
  }
}

function toggleChat() {
  chatOpen = !chatOpen;
  const box = document.getElementById('chatbox');
  const fab = document.getElementById('chatFab');
  if (box) box.classList.toggle('open', chatOpen);
  if (fab) fab.textContent = chatOpen ? '✕' : '💬';
  if (chatOpen) initChatUI();
}

function setChatLang(lang) {
  LANG = lang;
  document.querySelectorAll('.clb').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  const inp = document.getElementById('chatInp');
  if (inp) inp.placeholder = lang === 'sv' ? 'Skriv ett meddelande...' : 'Type a message...';
}

// ── INIT ALL ──
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNav();
  initMobile();
  initReveal();
  initLang();
  initMenuTabs();

  // Re-run reveal after images load (helps with local files)
  window.addEventListener('load', () => {
    document.querySelectorAll('.reveal').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 300) el.classList.add('in');
    });
  });
});
