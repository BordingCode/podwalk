/* === Data loading and caching === */
const DataStore = (() => {
  let locations = [];
  let loaded = false;

  async function load() {
    if (loaded) return locations;
    try {
      const res = await fetch('data/locations.json');
      const data = await res.json();
      locations = data.locations || [];
      loaded = true;
    } catch (e) {
      console.error('Failed to load locations:', e);
      locations = [];
    }
    return locations;
  }

  function getAll() {
    return locations;
  }

  function getById(id) {
    return locations.find(loc => loc.id === id) || null;
  }

  function search(query) {
    if (!query) return locations;
    const q = query.toLowerCase();
    return locations.filter(loc => {
      const name = (I18n.loc(loc.name) || '').toLowerCase();
      const addr = (loc.address || '').toLowerCase();
      return name.includes(q) || addr.includes(q);
    });
  }

  // Routes data
  const routes = [
    {
      id: 'jazz',
      nameKey: 'routeJazz',
      descKey: 'routeJazzDesc',
      color: '#e8a838',
      locationIds: [
        'jazzens-indtog',
        'aarhus-hallen',
        'musikhuset',
        'hotel-royal',
        'tagskægget',
        'vestergade-58',
        'bent-j',
        'frederiksgade-72'
      ]
    },
    {
      id: 'musicians',
      nameKey: 'routeMusicians',
      descKey: 'routeMusiciansDesc',
      color: '#3b82f6',
      locationIds: [
        'vestergade-58',
        'frederiksgade-72',
        'aarhus-hallen',
        'musikhuset',
        'kasino-teatret',
        'vennelyst',
        'bent-j'
      ]
    },
    {
      id: 'old',
      nameKey: 'routeOld',
      descKey: 'routeOldDesc',
      color: '#8b5e3c',
      locationIds: [
        'byens-tidligste-musik',
        'vor-frue-kirke',
        'aarhus-domkirke',
        'det-forenede-dramatiske-selskab',
        'polyhymnia',
        'aarhus-moelle',
        'aarhus-teater',
        'vennelyst'
      ]
    }
  ];

  function getRoutes() {
    return routes;
  }

  function getRoute(id) {
    return routes.find(r => r.id === id) || null;
  }

  function getRouteLocations(routeId) {
    const route = getRoute(routeId);
    if (!route) return [];
    return route.locationIds.map(lid => getById(lid)).filter(Boolean);
  }

  return { load, getAll, getById, search, getRoutes, getRoute, getRouteLocations };
})();
