/* === Main app — navigation, routing, init === */
const App = (() => {
  let currentScreen = 'home';
  const history = [];

  // === Screen navigation ===
  function showScreen(screenId, addToHistory = true) {
    if (addToHistory && currentScreen !== screenId) {
      history.push(currentScreen);
    }

    // Destroy audio when leaving location
    if (currentScreen === 'location') {
      AudioPlayer.destroy();
    }

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById('screen-' + screenId);
    if (screen) screen.classList.add('active');

    currentScreen = screenId;
    updateHeader();
    updateNav();

    // Special actions per screen
    if (screenId === 'nearest') {
      MapManager.initMainMap();
      MapManager.invalidateMainMap();
    }
    if (screenId === 'places') {
      renderPlaces();
    }
    if (screenId === 'routes') {
      RoutesView.renderList();
    }
  }

  function goBack() {
    if (history.length > 0) {
      const prev = history.pop();
      showScreen(prev, false);
    } else {
      showScreen('home', false);
    }
  }

  function updateHeader() {
    const backBtn = document.getElementById('btn-back');
    const title = document.getElementById('header-title');

    const showBack = currentScreen !== 'home';
    backBtn.classList.toggle('hidden', !showBack);

    const titles = {
      home: 'Aarhus Music Walk',
      places: I18n.t('navPlaces'),
      routes: I18n.t('navRoutes'),
      'route-detail': I18n.t('navRoutes'),
      nearest: I18n.t('navNearest'),
      location: '',
      about: I18n.t('navAbout')
    };
    title.textContent = titles[currentScreen] || 'Aarhus Music Walk';
  }

  function updateNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const screen = btn.dataset.screen;
      btn.classList.toggle('active', screen === currentScreen ||
        (screen === 'routes' && currentScreen === 'route-detail') ||
        (screen === 'places' && currentScreen === 'location'));
    });
  }

  // === Places list ===
  function renderPlaces(query) {
    const list = document.getElementById('places-list');
    const locations = DataStore.search(query);

    list.innerHTML = locations.map(loc => `
      <li class="card-item" data-location="${loc.id}">
        <div class="card-item-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
          </svg>
        </div>
        <div class="card-item-text">
          <h3>${I18n.loc(loc.name)}</h3>
          <p>${loc.address}</p>
        </div>
      </li>
    `).join('');

    list.querySelectorAll('.card-item').forEach(item => {
      item.addEventListener('click', () => {
        showLocation(item.dataset.location);
      });
    });
  }

  // === Location detail ===
  function showLocation(locationId) {
    const loc = DataStore.getById(locationId);
    if (!loc) return;

    const container = document.getElementById('location-content');
    const name = I18n.loc(loc.name);
    const shortText = I18n.loc(loc.shortText);
    const longText = I18n.loc(loc.longText);
    const facts = loc.facts ? (loc.facts[I18n.get()] || loc.facts.da || {}) : {};

    let factsHtml = '';
    if (Object.keys(facts).length > 0) {
      factsHtml = `
        <div class="loc-facts">
          <h3>${I18n.t('facts')}</h3>
          <div class="loc-facts-grid">
            ${Object.entries(facts).map(([k, v]) => `
              <span class="loc-fact-label">${k}</span>
              <span class="loc-fact-value">${v}</span>
            `).join('')}
          </div>
        </div>
      `;
    }

    let audioHtml = '';
    if (loc.audio) {
      audioHtml = `
        <div class="loc-audio" id="audio-player">
          <div class="loc-audio-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
            ${I18n.t('listen')}
          </div>
          <div class="loc-audio-controls">
            <button class="audio-play-btn">
              <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
            </button>
            <div class="audio-progress">
              <div class="audio-bar-container">
                <div class="audio-bar"></div>
              </div>
              <div class="audio-time">
                <span class="audio-time-current">0:00</span>
                <span class="audio-time-total">0:00</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const longParagraphs = longText ? longText.split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('') : '';

    container.innerHTML = `
      <div class="loc-header">
        ${loc.images && loc.images.length > 0
          ? `<img src="${loc.images[0]}" alt="${name}">`
          : `<div class="loc-header-placeholder">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                 <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
               </svg>
             </div>`
        }
      </div>
      <div class="loc-body">
        <h1 class="loc-title">${name}</h1>
        <div class="loc-address">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          ${loc.address}
        </div>
        <p class="loc-short">${shortText}</p>
        ${factsHtml}
        ${longParagraphs ? `
          <button class="loc-long-toggle" id="long-toggle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
            ${I18n.t('readMore')}
          </button>
          <div class="loc-long-text" id="long-text">${longParagraphs}</div>
        ` : ''}
        ${audioHtml}
        <div class="loc-map" id="loc-map-${loc.id}"></div>
        <button class="loc-directions" id="btn-directions">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          ${I18n.t('directions')}
        </button>
      </div>
    `;

    // Set header title
    document.getElementById('header-title').textContent = name;

    // Toggle long text
    const toggleBtn = document.getElementById('long-toggle');
    const longTextEl = document.getElementById('long-text');
    if (toggleBtn && longTextEl) {
      toggleBtn.addEventListener('click', () => {
        const expanded = longTextEl.classList.toggle('visible');
        toggleBtn.classList.toggle('expanded', expanded);
        toggleBtn.querySelector('svg').nextSibling.textContent =
          ' ' + (expanded ? I18n.t('readLess') : I18n.t('readMore'));
      });
    }

    // Init audio if present
    if (loc.audio) {
      const playerEl = document.getElementById('audio-player');
      AudioPlayer.init(playerEl, loc.id, loc.audio);
    }

    // Init mini map
    setTimeout(() => {
      MapManager.createLocationMap(`loc-map-${loc.id}`, loc.lat, loc.lng);
    }, 50);

    // Directions button
    document.getElementById('btn-directions').addEventListener('click', () => {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
      window.open(url, '_blank');
    });

    showScreen('location');
  }

  // === Route detail ===
  function showRouteDetail(routeId) {
    RoutesView.renderDetail(routeId);
    showScreen('route-detail');
    const route = DataStore.getRoute(routeId);
    if (route) {
      document.getElementById('header-title').textContent = I18n.t(route.nameKey);
    }
  }

  // === Init ===
  async function init() {
    // Load data
    await DataStore.load();

    // Language
    I18n.updateDOM();

    // Event: language toggle
    document.getElementById('btn-lang').addEventListener('click', () => {
      I18n.toggle();
      // Re-render current screen
      if (currentScreen === 'places') renderPlaces();
      if (currentScreen === 'routes') RoutesView.renderList();
    });

    // Event: back button
    document.getElementById('btn-back').addEventListener('click', goBack);

    // Event: bottom nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const screen = btn.dataset.screen;
        // Clear history when navigating via bottom nav
        history.length = 0;
        showScreen(screen, false);
      });
    });

    // Event: home buttons
    document.querySelectorAll('.home-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showScreen(btn.dataset.screen);
      });
    });

    // Event: search
    document.getElementById('places-search').addEventListener('input', (e) => {
      renderPlaces(e.target.value);
    });

    // Event: browser back
    window.addEventListener('popstate', goBack);

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  return { init, showScreen, showLocation, showRouteDetail };
})();

// Start app
document.addEventListener('DOMContentLoaded', App.init);
