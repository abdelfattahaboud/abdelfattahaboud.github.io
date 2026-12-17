// ---------- Theme toggle ----------
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
function setThemeIcon(){ themeBtn.textContent = root.classList.contains('light') ? '🌙' : '☀️'; }
try { if (localStorage.getItem('aa-theme') === 'light') root.classList.add('light'); } catch(e){}
setThemeIcon();
themeBtn.addEventListener('click', () => {
  root.classList.toggle('light'); setThemeIcon();
  try { localStorage.setItem('aa-theme', root.classList.contains('light') ? 'light' : 'dark'); } catch(e){}
});

// ---------- Scroll progress ----------
const progress = document.getElementById('scrollProgress');
addEventListener('scroll', () => {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
}, {passive:true});

// ---------- Typing effect ----------
const roles = ['Data Engineer', 'SQL Developer', 'BI Dashboard Builder', 'Python & Pandas', 'ETL Pipeline Builder'];
const typedEl = document.getElementById('typed');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let roleIdx = 0, charIdx = roles[0].length, deleting = false;
function typeStep(){
  const word = roles[roleIdx];
  if (!deleting){
    charIdx++;
    typedEl.textContent = word.slice(0, charIdx);
    if (charIdx === word.length){ deleting = true; return setTimeout(typeStep, 1700); }
    return setTimeout(typeStep, 75);
  }
  charIdx--;
  typedEl.textContent = word.slice(0, charIdx);
  if (charIdx === 0){ deleting = false; roleIdx = (roleIdx + 1) % roles.length; return setTimeout(typeStep, 350); }
  setTimeout(typeStep, 38);
}
if (!reduced) setTimeout(typeStep, 1200);

// ---------- Hero particle network ----------
const canvas = document.getElementById('net');
const ctx = canvas.getContext('2d');
let pts = [], mouse = {x:-9999, y:-9999};
function sizeCanvas(){
  const hero = canvas.parentElement.getBoundingClientRect();
  canvas.width = hero.width; canvas.height = hero.height;
  const n = Math.min(90, Math.floor(hero.width / 16));
  pts = Array.from({length:n}, () => ({
    x: Math.random()*canvas.width, y: Math.random()*canvas.height,
    vx:(Math.random()-.5)*.55, vy:(Math.random()-.5)*.55, r:Math.random()*1.8+.7
  }));
}
sizeCanvas(); addEventListener('resize', sizeCanvas);
canvas.parentElement.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
});
canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
function drawNet(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const cyan = getComputedStyle(root).getPropertyValue('--cyan').trim() || '#22d3ee';
  for (const p of pts){
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    const dxm = mouse.x - p.x, dym = mouse.y - p.y, dm = Math.hypot(dxm, dym);
    if (dm < 130 && dm > 0.1){ p.x += dxm/dm*.9; p.y += dym/dm*.9; }
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = cyan; ctx.globalAlpha = .75; ctx.fill(); ctx.globalAlpha = 1;
  }
  for (let i=0;i<pts.length;i++) for (let j=i+1;j<pts.length;j++){
    const a=pts[i], b=pts[j], d=Math.hypot(a.x-b.x,a.y-b.y);
    if (d < 125){ ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
      ctx.strokeStyle = cyan; ctx.globalAlpha = (1 - d/125)*.35; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; }
  }
  if (!reduced) requestAnimationFrame(drawNet);
}
drawNet();

// ---------- Counters + reveal ----------
function animateCount(el){
  const target = +el.dataset.target, suffix = el.dataset.suffix || '';
  const t0 = performance.now(), dur = 1500;
  (function tick(t){
    const k = Math.min(1,(t-t0)/dur), eased = 1 - Math.pow(1-k,3);
    el.textContent = Math.round(target*eased) + suffix;
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    en.target.querySelectorAll('.num[data-target]').forEach(animateCount);
    if (en.target.classList.contains('num')) animateCount(en.target);
    io.unobserve(en.target);
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.querySelectorAll('.stat .num').forEach(el => io.observe(el.parentElement));

// ---------- Interactive ETL pipeline ----------
const STAGES = {
  extract:{title:'Extract — gather data from anywhere', desc:'Every project starts by pulling data out of a messy source: CSV/Excel files, SQL databases, live web pages, or public APIs.', examples:['IMDb dataset → Excel (3,588 raw film rows)','Tesla & GameStop revenue → web scraping','Spotify Million Song dataset → lyrics text','Webcam frames → face encodings']},
  transform:{title:'Transform — clean it until it tells the truth', desc:'This is where the engineering lives: fixing types, removing duplicates and outliers, aligning formats, and shaping raw rows into analysis-ready tables.', examples:['Negative quantities & missing tax/total fixed (CityMart)','Duplicates + a lenient outlier removed (IMDb)','Dates standardized, missing addresses populated (Nashville)','Lyrics tokenized, stemmed, and TF-IDF vectorized (Music)']},
  load:{title:'Load — land it where it can be used', desc:'Cleaned data is loaded into the tool that answers the business question: a database table, a BI dataset, a pickle artifact, or Firebase.', examples:['Cleaned supermarket_sales CSV after wrangling','Power BI datasets for SkyLink churn & Nova Commerce','df.pkl + similarity.pkl for the recommender','Firebase Realtime Database student records']},
  visualize:{title:'Visualize — turn tables into decisions', desc:'The final mile: dashboards and graphs that a non-technical stakeholder can read in ten seconds.', examples:['Power BI: churn drivers & marketing ROAS','Tableau: US Census poverty vs. income dashboards','Excel: IMDb profit & ratings, NYSE forecasts','Plotly: Tesla & GameStop stock graphs']}
};
const stageBtns = [...document.querySelectorAll('.stage')];
const stageOrder = Object.keys(STAGES);
let stageIdx = 0, userPicked = false, stageTimer = null;
function showStage(key){
  const s = STAGES[key], panel = document.getElementById('stagePanel');
  document.getElementById('stageTitle').textContent = s.title;
  document.getElementById('stageDesc').textContent = s.desc;
  document.getElementById('stageExamples').innerHTML = s.examples.map(x=>`<li>${x}</li>`).join('');
  stageBtns.forEach(b => {
    const on = b.dataset.stage === key;
    b.classList.toggle('active', on); b.setAttribute('aria-selected', on);
  });
  panel.classList.remove('fade'); void panel.offsetWidth; panel.classList.add('fade');
}
stageBtns.forEach(b => b.addEventListener('click', () => {
  userPicked = true; clearInterval(stageTimer);
  stageIdx = stageOrder.indexOf(b.dataset.stage); showStage(b.dataset.stage);
}));
showStage('extract');
if (!reduced) stageTimer = setInterval(() => { if (!userPicked){ stageIdx = (stageIdx+1)%stageOrder.length; showStage(stageOrder[stageIdx]); } }, 3400);

// ---------- Projects: filter + search + modal ----------
const PROJECTS = {
  citymart:{cats:'Pipelines & ETL · BI Dashboards', title:'🛒 CityMart — Supermarket Sales ETL', desc:'The NTI capstone: raw supermarket sales from three branches (Yangon, Mandalay, Naypyitaw) wrangled into a trustworthy dataset, then visualized for sales, customer behavior, and product performance.', points:['Found quality issues: negative quantities, missing Tax 5%/Total, and malformed Date/Time columns','Backed up the raw frame, then fixed types, values, and duplicates step by step','Delivered cleaned_supermarket_data.csv, a Power BI dashboard (CityMart.pbix), deck, and PDF report'], stack:['Pandas','NumPy','Seaborn','Power BI','CSV'], link:'https://github.com/abdelfattahaboud/NTI-DataAnalysis/tree/master/CapstonePrj'},
  skylink:{cats:'BI & Dashboards', title:'📡 SkyLink Churn Analysis', desc:'A Power BI investigation into why telecom customers churn — built for the role of a Business Intelligence Analyst.', points:['Churn rate and top churn categories quantified','Churn sliced by state, age group, contract type, and data plan','International activity, payment method, tenure, service calls, and extra charges all examined'], stack:['Power BI','Excel'], link:'https://github.com/abdelfattahaboud/NTI-DataAnalysis/tree/master/2nd%20prj'},
  nova:{cats:'BI & Dashboards · Freelance', title:'🚀 Nova Commerce Marketing Analysis', desc:'My first freelance data-analysis project (Freelance Yard, supported by NTI): auditing marketing campaign performance to reallocate budget toward what actually converts.', points:['145.35M impressions · 73.01M clicks · 36.71M conversions','14.78M spend against 38.46M revenue · 0.50% average CTR','Channel, demographic, and time-trend analysis presented as Power BI dashboards'], stack:['Power BI','Excel','KPI Analysis'], link:'https://github.com/abdelfattahaboud/NTI-DataAnalysis/tree/master/Nova%20Commerce%20Marketing'},
  covid:{cats:'SQL', title:'🦠 COVID-19 Data Exploration (SQL)', desc:'Exploratory analysis of COVID deaths and vaccinations in SQL Server.', points:['Joins across deaths and vaccinations tables','CTEs and temp tables for rolling calculations','Window functions, aggregate functions, views, and data-type conversion','Death percentage and percent-of-population-infected metrics'], stack:['SQL Server','T-SQL','Views'], link:'https://github.com/abdelfattahaboud/PortfolioProjects/tree/main/1.Data%20Exploration'},
  nashville:{cats:'SQL · Data Cleaning', title:'🏠 Nashville Housing Data Cleaning (SQL)', desc:'A classic messy-dataset cleanup performed entirely in SQL.', points:['Sale dates standardized into a dedicated converted column','Missing property addresses populated by self-joining on ParcelID','Raw housing records reshaped into analysis-ready fields'], stack:['SQL Server','T-SQL'], link:'https://github.com/abdelfattahaboud/PortfolioProjects/tree/main/2.%20Data%20Cleaning'},
  chinook:{cats:'SQL · Udacity Nanodegree', title:'🎵 Chinook Music Store — SQL Business Analysis', desc:'Answering business questions over a digital music store database for the Udacity Business Analytics program.', points:['Top-earning artists and highest-revenue albums ranked','Best customers identified by country, city, and total spend','Media-type analysis: MPEG audio files account for 84% of total sales'], stack:['SQL','Business Analysis'], link:'https://github.com/abdelfattahaboud/Udacity/tree/master/Prj3_SQL_chinook-DB'},
  imdb:{cats:'ETL · Excel', title:'🎬 IMDb Movie Analysis (Excel)', desc:'Turning the raw IMDb rated-films dataset into findings about profit, ratings, genres, and directors.', points:['3,588 → 3,239 rows after removing 64 duplicates, pre-1990 records, and an outlier','Added a profit column (gross − budget) and kept only each film’s first genre','Top-10 most profitable and top-10 highest-rated movies visualized'], stack:['Microsoft Excel','Data Cleaning'], link:'https://github.com/abdelfattahaboud/NTI-DataAnalysis/tree/master/1st%20prj'},
  music:{cats:'ML · NLP · API Ingestion', title:'🎧 Music Recommendation System', desc:'A content-based song recommender: type a song, get the five most similar songs — with live Spotify album artwork.', points:['Lyrics cleaned, tokenized, and Porter-stemmed with NLTK','TF-IDF vectors + cosine similarity over a 5,000-song sample','Artifacts (df.pkl, similarity.pkl) served by a Streamlit GUI; covers fetched via the Spotify Web API'], stack:['Scikit-learn','NLTK','Streamlit','Spotipy'], link:'https://github.com/abdelfattahaboud/music_recomendation_system'},
  face:{cats:'Computer Vision · Real-time', title:'📸 Face Recognition Attendance System', desc:'Attendance recorded by webcam: enrolled faces are encoded once, matched live, and logged to Firebase.', points:['EncodeGenerator.py builds face encodings from enrolled photos (EncodeFile.p) and uploads images to Firebase Storage','main.py matches live faces, marks attendance in the Realtime Database, and shows status cards','Separate AI-Models experiment: MTCNN detection and classification over 15-subject face datasets'], stack:['OpenCV','face_recognition','Firebase','Jupyter'], link:'https://github.com/abdelfattahaboud/Face_Recognition_Attendance'},
  scraping:{cats:'Data Ingestion · Visualization', title:'📈 Stock Web Scraping — IBM Final Assignment', desc:'Extracting and visualizing stock data two ways: API downloads and old-fashioned web scraping.', points:['Q1/Q3: Tesla & GameStop stock data extracted with yfinance','Q2/Q4: Tesla & GME revenue tables scraped with BeautifulSoup','Q5/Q6: Interactive Plotly graphs — one shared make_graph function reused for both stocks'], stack:['yfinance','BeautifulSoup','Pandas','Plotly'], link:'https://github.com/abdelfattahaboud/webScrabing_model'},
  shutdown:{cats:'Desktop App', title:'🌙 Shutdown Timer', desc:'A Windows countdown timer with a fully custom-drawn gradient interface and a live countdown ring.', points:['Supersampled, anti-aliased rendering (Pillow) with HiDPI awareness','Hours/minutes dials, mouse-wheel support, and quick presets schedule a shutdown via Windows (shutdown /s /t)','Packaged as a single-file ShutdownTimer.exe via PyInstaller and released on GitHub'], stack:['Python','Tkinter','Pillow','PyInstaller'], link:'https://github.com/abdelfattahaboud/shutdown-timer'},
  battery:{cats:'Desktop App', title:'🔋 Battery Widget', desc:'A floating, transparent, always-on-top card that shows Bluetooth battery levels at a glance.', points:['Queries Windows PnP devices via a hidden PowerShell subprocess','Background thread refreshes every 60 seconds — the UI never blocks','Draggable borderless window with color-coded battery health (green/amber/red)'], stack:['Python','Tkinter','PowerShell','PyInstaller'], link:'https://github.com/abdelfattahaboud/battery-widget'}
};
const cards = [...document.querySelectorAll('.card')];
let activeFilter = 'all';
const searchEl = document.getElementById('projectSearch');
const countEl = document.getElementById('visibleCount');
const noResults = document.getElementById('noResults');
function applyFilters(){
  const q = searchEl.value.trim().toLowerCase();
  let shown = 0;
  cards.forEach(c => {
    const catOk = activeFilter === 'all' || c.dataset.cat.split(' ').includes(activeFilter);
    const qOk = !q || c.dataset.search.includes(q) || c.textContent.toLowerCase().includes(q);
    const show = catOk && qOk;
    c.classList.toggle('hidden', !show);
    if (show) shown++;
  });
  countEl.textContent = `Showing ${shown} of ${cards.length} projects`;
  noResults.hidden = shown !== 0;
}
document.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
  ch.classList.add('active'); activeFilter = ch.dataset.filter; applyFilters();
}));
searchEl.addEventListener('input', applyFilters);
applyFilters();

// Modal
const backdrop = document.getElementById('modalBackdrop');
const modalLink = document.getElementById('modalLink');
let lastFocus = null;
function openProject(key){
  const p = PROJECTS[key]; if (!p) return;
  lastFocus = document.activeElement;
  document.getElementById('modalCats').textContent = p.cats;
  document.getElementById('modalTitle').textContent = p.title;
  document.getElementById('modalDesc').textContent = p.desc;
  document.getElementById('modalPoints').innerHTML = p.points.map(x=>`<li>${x}</li>`).join('');
  document.getElementById('modalStack').innerHTML = p.stack.map(x=>`<span>${x}</span>`).join('');
  modalLink.href = p.link;
  backdrop.hidden = false;
  document.getElementById('modalClose').focus();
}
function closeProject(){ backdrop.hidden = true; if (lastFocus) lastFocus.focus(); }
cards.forEach(c => {
  c.addEventListener('click', () => openProject(c.dataset.project));
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openProject(c.dataset.project); } });
});
document.getElementById('modalClose').addEventListener('click', closeProject);
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeProject(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !backdrop.hidden) closeProject(); });

// Card tilt
if (!reduced) cards.forEach(c => {
  c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - .5) * -7;
    const ry = ((e.clientX - r.left) / r.width - .5) * 9;
    c.style.setProperty('--rx', rx + 'deg'); c.style.setProperty('--ry', ry + 'deg');
  });
  c.addEventListener('mouseleave', () => { c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); });
});

document.getElementById('year').textContent = new Date().getFullYear();
