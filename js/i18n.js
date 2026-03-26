/* === Internationalization (Danish / English) === */
const I18n = (() => {
  let lang = localStorage.getItem('amw-lang') || 'da';

  const strings = {
    da: {
      navHome: 'Hjem',
      navPlaces: 'Steder',
      navRoutes: 'Ruter',
      navNearest: 'Kort',
      navAbout: 'Om',
      homeSubtitle: 'En historisk-musikalsk byvandring',
      searchPlaceholder: 'Søg efter sted...',
      readMore: 'Læs mere',
      readLess: 'Vis mindre',
      facts: 'Fakta',
      listen: 'Lyt',
      directions: 'Vis vej',
      stops: 'stop',
      aboutTitle: 'Om Aarhus Music Walk',
      aboutText1: 'Aarhus Music Walk er en historisk-musikalsk byvandring, der tager dig med til 17 steder i Aarhus med tilknytning til byens rige musikhistorie.',
      aboutText2: 'Indholdet er baseret på Mette Sonne Friis\' produktspeciale "Aarhus Music Walk" fra Aarhus Universitet (2019), som kortlægger Aarhus\' musikhistorie fra middelalderen til i dag.',
      aboutText3: 'Appen er udviklet som en gratis ressource for turister, beboere og alle med interesse for Aarhus\' kulturhistorie.',
      creditsTitle: 'Kreditering',
      creditsResearch: 'Research og indhold:',
      creditsDev: 'Udvikling:',
      routeJazz: 'Jazzens Århus',
      routeJazzDesc: 'Følg jazzens fodspor gennem Aarhus — fra de første jam sessions til legenderne',
      routeMusicians: 'Musikernes Århus',
      routeMusiciansDesc: 'Besøg de steder hvor musikerne mødtes, øvede og optrådte',
      routeOld: 'Det gamle Århus',
      routeOldDesc: 'Oplev byens ældste musikhistorie fra middelalderen til 1800-tallet',
    },
    en: {
      navHome: 'Home',
      navPlaces: 'Places',
      navRoutes: 'Routes',
      navNearest: 'Map',
      navAbout: 'About',
      homeSubtitle: 'A historical music walk',
      searchPlaceholder: 'Search for a place...',
      readMore: 'Read more',
      readLess: 'Show less',
      facts: 'Facts',
      listen: 'Listen',
      directions: 'Get directions',
      stops: 'stops',
      aboutTitle: 'About Aarhus Music Walk',
      aboutText1: 'Aarhus Music Walk is a historical music walk that takes you to 17 locations in Aarhus connected to the city\'s rich musical heritage.',
      aboutText2: 'The content is based on Mette Sonne Friis\' thesis "Aarhus Music Walk" from Aarhus University (2019), which maps the music history of Aarhus from the Middle Ages to today.',
      aboutText3: 'The app is developed as a free resource for tourists, residents, and anyone interested in the cultural history of Aarhus.',
      creditsTitle: 'Credits',
      creditsResearch: 'Research and content:',
      creditsDev: 'Development:',
      routeJazz: 'Jazz in Aarhus',
      routeJazzDesc: 'Follow the footsteps of jazz through Aarhus — from the first jam sessions to the legends',
      routeMusicians: 'The Musicians\' Aarhus',
      routeMusiciansDesc: 'Visit the places where musicians met, rehearsed, and performed',
      routeOld: 'Old Aarhus',
      routeOldDesc: 'Experience the city\'s oldest music history from the Middle Ages to the 1800s',
    }
  };

  function get() { return lang; }

  function set(newLang) {
    lang = newLang;
    localStorage.setItem('amw-lang', lang);
    updateDOM();
  }

  function toggle() {
    set(lang === 'da' ? 'en' : 'da');
  }

  function t(key) {
    return (strings[lang] && strings[lang][key]) || (strings.da[key]) || key;
  }

  // Get localized text from a {da, en} object
  function loc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.da || '';
  }

  function updateDOM() {
    document.getElementById('btn-lang').textContent = lang.toUpperCase();
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
  }

  return { get, set, toggle, t, loc, updateDOM };
})();
