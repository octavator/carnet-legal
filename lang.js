/*
 * English and French on every page.
 *
 * Each translated element holds its English as content and its French in data-fr. On load the
 * English is copied to data-en, then the chosen language is applied to every element. Without
 * JavaScript the page reads in English and the toggle stays hidden.
 *
 * The language: ?lang=fr or ?lang=en in the address first, then the visitor's last choice, then the
 * browser's languages, then English. <html data-title-fr> holds the French tab title.
 */
(() => {
  const KEY = 'carnet-lang';
  const root = document.documentElement;
  const button = document.getElementById('lang');
  const nodes = document.querySelectorAll('[data-fr]');
  const titles = { en: document.title, fr: root.getAttribute('data-title-fr') || document.title };

  nodes.forEach((node) => node.setAttribute('data-en', node.innerHTML));

  const valid = (value) => (value === 'en' || value === 'fr' ? value : null);

  const fromQuery = () => {
    const match = /[?&]lang=(en|fr)(?:&|$)/.exec(window.location.search);
    return match ? match[1] : null;
  };

  const stored = () => {
    try {
      return window.localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };

  const store = (value) => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      // Storage blocked (private mode): the choice lasts for this page only.
    }
  };

  const fromBrowser = () => {
    const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const language of languages) {
      const code = String(language).toLowerCase();
      if (code.startsWith('fr')) return 'fr';
      if (code.startsWith('en')) return 'en';
    }
    return 'en';
  };

  const apply = (value) => {
    root.lang = value;
    nodes.forEach((node) => {
      node.innerHTML = node.getAttribute(`data-${value}`);
    });
    document.title = titles[value];
    if (button) {
      const other = value === 'fr' ? 'en' : 'fr';
      button.textContent = other.toUpperCase();
      button.setAttribute('lang', other);
      button.setAttribute('aria-label', other === 'fr' ? 'Lire en français' : 'Read in English');
    }
  };

  let current = valid(fromQuery()) || valid(stored()) || fromBrowser();
  apply(current);

  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      current = current === 'fr' ? 'en' : 'fr';
      store(current);
      apply(current);
    });
  }
})();
