/* === Routes rendering === */
const RoutesView = (() => {

  function renderList() {
    const container = document.getElementById('routes-list');
    const routes = DataStore.getRoutes();

    container.innerHTML = routes.map(route => {
      const locs = DataStore.getRouteLocations(route.id);
      return `
        <div class="route-card" data-route="${route.id}">
          <div class="route-card-header" style="background: linear-gradient(135deg, ${route.color}, ${route.color}cc)">
            <h3>${I18n.t(route.nameKey)}</h3>
            <p>${I18n.t(route.descKey)}</p>
          </div>
          <div class="route-card-body">
            <span>${locs.length} ${I18n.t('stops')}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.route-card').forEach(card => {
      card.addEventListener('click', () => {
        App.showRouteDetail(card.dataset.route);
      });
    });
  }

  function renderDetail(routeId) {
    const route = DataStore.getRoute(routeId);
    if (!route) return;

    const locs = DataStore.getRouteLocations(routeId);
    const container = document.getElementById('route-detail-content');

    container.innerHTML = `
      <div class="route-detail-header" style="background: linear-gradient(135deg, ${route.color}, ${route.color}cc)">
        <h2>${I18n.t(route.nameKey)}</h2>
        <p>${locs.length} ${I18n.t('stops')}</p>
      </div>
      <div class="route-detail-map" id="route-map-${routeId}"></div>
      <ul class="route-stops">
        ${locs.map((loc, i) => `
          <li class="route-stop" data-location="${loc.id}">
            <div class="route-stop-num">${i + 1}</div>
            <div class="route-stop-text">
              <h4>${I18n.loc(loc.name)}</h4>
              <p>${loc.address}</p>
            </div>
          </li>
        `).join('')}
      </ul>
    `;

    // Init route map
    setTimeout(() => {
      MapManager.createRouteMap(`route-map-${routeId}`, locs, route.color);
    }, 50);

    // Click handlers for stops
    container.querySelectorAll('.route-stop').forEach(stop => {
      stop.addEventListener('click', () => {
        App.showLocation(stop.dataset.location);
      });
    });
  }

  return { renderList, renderDetail };
})();
