/* === Leaflet map management === */
const MapManager = (() => {
  let mainMap = null;
  let userMarker = null;
  let watchId = null;
  let locationMaps = {}; // mini maps on location pages

  const AARHUS_CENTER = [56.1555, 10.2100];
  const DEFAULT_ZOOM = 15;
  const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const TILE_ATTR = '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>';

  function createMarkerIcon(num) {
    return L.divIcon({
      className: 'marker-icon',
      html: num ? String(num) : '',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -18]
    });
  }

  function createUserIcon() {
    return L.divIcon({
      className: 'user-marker',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
  }

  // === Main map (Nearest screen) ===
  function initMainMap() {
    if (mainMap) {
      mainMap.invalidateSize();
      return;
    }

    mainMap = L.map('map-container', {
      zoomControl: false,
      attributionControl: true
    }).setView(AARHUS_CENTER, DEFAULT_ZOOM);

    L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(mainMap);
    L.control.zoom({ position: 'topright' }).addTo(mainMap);

    // Add location markers
    const locations = DataStore.getAll();
    locations.forEach((loc, i) => {
      const marker = L.marker([loc.lat, loc.lng], {
        icon: createMarkerIcon(i + 1)
      }).addTo(mainMap);

      const name = I18n.loc(loc.name);
      const short = I18n.loc(loc.shortText);
      const snippet = short.length > 80 ? short.substring(0, 80) + '...' : short;

      marker.bindPopup(`
        <div class="map-popup" data-location="${loc.id}">
          <h3>${name}</h3>
          <p>${snippet}</p>
          <span class="map-popup-link">${I18n.t('readMore')} &rarr;</span>
        </div>
      `);

      marker.on('popupopen', () => {
        const popup = document.querySelector(`.map-popup[data-location="${loc.id}"]`);
        if (popup) {
          popup.addEventListener('click', () => {
            mainMap.closePopup();
            App.showLocation(loc.id);
          });
        }
      });
    });

    // Add locate button
    const locateBtn = document.createElement('button');
    locateBtn.className = 'btn-locate';
    locateBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
    locateBtn.addEventListener('click', locateUser);
    document.getElementById('map-container').appendChild(locateBtn);

    // Start watching user position
    startWatching();
  }

  function startWatching() {
    if (!navigator.geolocation || watchId) return;
    watchId = navigator.geolocation.watchPosition(
      pos => {
        const latlng = [pos.coords.latitude, pos.coords.longitude];
        if (userMarker) {
          userMarker.setLatLng(latlng);
        } else if (mainMap) {
          userMarker = L.marker(latlng, { icon: createUserIcon() }).addTo(mainMap);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
  }

  function locateUser() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => {
        const latlng = [pos.coords.latitude, pos.coords.longitude];
        if (mainMap) mainMap.setView(latlng, 16, { animate: true });
      },
      () => {}
    );
  }

  function invalidateMainMap() {
    if (mainMap) {
      setTimeout(() => mainMap.invalidateSize(), 100);
    }
  }

  // === Mini map for location detail ===
  function createLocationMap(containerId, lat, lng) {
    // Remove existing if any
    if (locationMaps[containerId]) {
      locationMaps[containerId].remove();
      delete locationMaps[containerId];
    }

    const map = L.map(containerId, {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      attributionControl: false
    }).setView([lat, lng], 16);

    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(map);
    L.marker([lat, lng], { icon: createMarkerIcon() }).addTo(map);

    locationMaps[containerId] = map;

    setTimeout(() => map.invalidateSize(), 100);
    return map;
  }

  // === Route map ===
  function createRouteMap(containerId, locations, color) {
    if (locationMaps[containerId]) {
      locationMaps[containerId].remove();
      delete locationMaps[containerId];
    }

    const map = L.map(containerId, {
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(map);

    const coords = [];
    locations.forEach((loc, i) => {
      const latlng = [loc.lat, loc.lng];
      coords.push(latlng);
      L.marker(latlng, {
        icon: createMarkerIcon(i + 1)
      }).addTo(map);
    });

    if (coords.length > 1) {
      L.polyline(coords, { color: color || '#1a365d', weight: 3, opacity: 0.7, dashArray: '8 6' }).addTo(map);
    }

    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, { padding: [30, 30] });

    locationMaps[containerId] = map;
    setTimeout(() => map.invalidateSize(), 100);
    return map;
  }

  function destroyLocationMaps() {
    Object.keys(locationMaps).forEach(id => {
      locationMaps[id].remove();
    });
    locationMaps = {};
  }

  return { initMainMap, invalidateMainMap, createLocationMap, createRouteMap, destroyLocationMaps };
})();
