/* ═══════════════════════════════════════
   NORR KAFETERIA — Shared JavaScript
═══════════════════════════════════════ */

// ── PARTICLES ──
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left:${Math.random()*100}%;
      width:${1+Math.random()*2}px;
      height:${1+Math.random()*2}px;
      --dur:${10+Math.random()*14}s;
      --delay:${Math.random()*14}s;
      --drift:${(Math.random()-.5)*90}px;
    `;
    container.appendChild(p);
  }
}

// ── NAV SCROLL ──
function initNav() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 50));
  // Mark active link
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    if (a.getAttribute('href') === current) a.classList.add('active');
  });
}

// ── MOBILE MENU ──
function toggleMobile() {
  document.getElementById('hamburger').classList.toggle('open');
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ── LANGUAGE ──
let currentLang = localStorage.getItem('norr-lang') || 'sv';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('norr-lang', lang);
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  applyTranslations();
  if (typeof initChat === 'function') initChat();
}

function applyTranslations() {
  document.querySelectorAll('[data-sv]').forEach(el => {
    const t = el.getAttribute('data-' + currentLang);
    if (!t) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = t;
    else el.innerHTML = t;
  });
  document.documentElement.lang = currentLang;
}

// ── SCROLL REVEAL ──
function checkReveals() {
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 80) el.classList.add('visible');
  });
}

// ── CHAT DATA ──
const CHAT_DATA = {
  sv: {
    greeting: 'Hej och välkommen till NORR! ☕ Hur kan vi hjälpa dig?',
    placeholder: 'Skriv ett meddelande...',
    send: 'Skicka',
    online: '● Online nu',
    suggestions: ['Öppettider?', 'Menypriser?', 'Lunchinfo', 'Allergeninfo', 'Var ligger ni?', 'Boka grupp'],
    patterns: [
      { match: ['öppet','öppettid','stänger','öppnar','tid'], reply: 'Vi är öppna mån–fre 07:00–18:00 och lör–sön 08:00–17:00. Välkommen!' },
      { match: ['pris','kostar','kr','priser'], reply: 'Kaffe från 38 kr, bakverk från 42 kr och lunch från 115 kr. Se hela menyn på meny-sidan!' },
      { match: ['lunch'], reply: 'Lunch serveras mån–fre 11:00–14:00 från 115 kr. Kaffe ingår! Dagssoppa, sallad, quiche och vegansk bowl.' },
      { match: ['allergi','gluten','vegan','vegetar','laktos'], reply: 'Vi kan hantera de flesta allergier och har veganska alternativ. Kontakta oss på hej@norrsthlm.se för specifika frågor.' },
      { match: ['var','adress','hitta','plats','karta'], reply: 'Vi befinner oss i Stockholm – exakt adress meddelas snart! Följ oss på @norrsthlm för uppdateringar.' },
      { match: ['boka','grupp','event','fest','sällskap'], reply: 'Välkommen att boka grupp eller privata event! Kontakta oss på hej@norrsthlm.se så hjälper vi dig.' },
      { match: ['kontakt','mail','e-post','telefon'], reply: 'Du når oss på hej@norrsthlm.se eller via kontaktformuläret. Vi svarar inom 24 timmar.' },
      { match: ['wifi','internet'], reply: 'Ja, vi har gratis wifi för våra gäster! Lösenordet finns vid kassan.' },
      { match: ['parkering','bil','cykel'], reply: 'Det finns cykelparkering utanför. För bil rekommenderar vi närmaste parkeringshus i området.' },
    ],
    fallback: 'Tack för din fråga! Kontakta oss gärna på hej@norrsthlm.se så hjälper vi dig bättre. 🙏'
  },
  en: {
    greeting: 'Hello and welcome to NORR! ☕ How can we help you?',
    placeholder: 'Type a message...',
    send: 'Send',
    online: '● Online now',
    suggestions: ['Opening hours?', 'Menu prices?', 'Lunch info', 'Allergy info', 'Where are you?', 'Book a group'],
    patterns: [
      { match: ['open','hours','close','closing','time'], reply: 'We\'re open Mon–Fri 07:00–18:00 and Sat–Sun 08:00–17:00. Welcome!' },
      { match: ['price','cost','sek','kr','prices'], reply: 'Coffee from 38 SEK, pastries from 42 SEK and lunch from 115 SEK. See our full menu!' },
      { match: ['lunch'], reply: 'Lunch is served Mon–Fri 11:00–14:00 from 115 SEK. Coffee included! Daily soup, salad, quiche and vegan bowl.' },
      { match: ['allerg','gluten','vegan','vegetar','lactos','dairy'], reply: 'We can accommodate most allergies and have vegan options. Contact us at hej@norrsthlm.se for specifics.' },
      { match: ['where','address','find','location','map'], reply: 'We\'re in Stockholm – exact address announced soon! Follow us @norrsthlm for updates.' },
      { match: ['book','group','event','party','private'], reply: 'We welcome group bookings and private events! Contact hej@norrsthlm.se and we\'ll help you.' },
      { match: ['contact','email','phone'], reply: 'Reach us at hej@norrsthlm.se or via the contact form. We reply within 24 hours.' },
      { match: ['wifi','internet'], reply: 'Yes, we have free wifi for our guests! Ask for the password at the counter.' },
      { match: ['parking','car','bike','cycle'], reply: 'There\'s bike parking outside. For cars, we recommend the nearest car park in the area.' },
    ],
    fallback: 'Thanks for your question! Feel free to contact us at hej@norrsthlm.se for more help. 🙏'
  }
};

let chatLang = currentLang;
let chatOpen = false;

function getChatReply(input) {
  const lower = input.toLowerCase();
  const patterns = CHAT_DATA[chatLang].patterns;
  for (const p of patterns) {
    if (p.match.some(kw => lower.includes(kw))) return p.reply;
  }
  return CHAT_DATA[chatLang].fallback;
}

function addMsg(text, type) {
  const msgs = document.getElementById('chatMessages');
  if (!msgs) return;
  const m = document.createElement('div');
  m.className = `chat-msg ${type}`;
  m.textContent = text;
  msgs.appendChild(m);
  msgs.scrollTop = msgs.scrollHeight;
}

function initChat() {
  const data = CHAT_DATA[chatLang];
  const msgs = document.getElementById('chatMessages');
  const sug = document.getElementById('chatSuggestions');
  const inp = document.getElementById('chatInput');
  const send = document.getElementById('chatSend');
  const status = document.getElementById('chatStatus');
  if (!msgs) return;
  msgs.innerHTML = '';
  addMsg(data.greeting, 'bot');
  if (sug) sug.innerHTML = data.suggestions.map(s => `<button class="chat-suggest" onclick="sendSuggestion('${s}')">${s}</button>`).join('');
  if (inp) inp.placeholder = data.placeholder;
  if (send) send.textContent = data.send;
  if (status) status.textContent = data.online;
}

function sendChat() {
  const inp = document.getElementById('chatInput');
  if (!inp) return;
  const msg = inp.value.trim();
  if (!msg) return;
  addMsg(msg, 'user');
  inp.value = '';
  setTimeout(() => addMsg(getChatReply(msg), 'bot'), 550);
}

function sendSuggestion(text) {
  addMsg(text, 'user');
  setTimeout(() => addMsg(getChatReply(text), 'bot'), 480);
}

function setChatLang(lang) {
  chatLang = lang;
  document.querySelectorAll('.chat-lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  initChat();
}

function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chatbox').classList.toggle('open', chatOpen);
  const btn = document.getElementById('chatToggle');
  if (btn) btn.textContent = chatOpen ? '✕' : '💬';
  if (chatOpen && document.getElementById('chatMessages').children.length === 0) initChat();
}

// ── BOOT ──
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNav();
  applyTranslations();
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === currentLang);
  });
  window.addEventListener('scroll', checkReveals);
  checkReveals();
  // chat input enter key
  const inp = document.getElementById('chatInput');
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
});
