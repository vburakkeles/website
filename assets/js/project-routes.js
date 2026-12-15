/* Keep bookmarked project links working on the home, works and 404 pages. */
(function () {
  'use strict';
  const projects = new Set(['doa', 'paymint', 'vita', 'swarmops', 'aidopolis',
                            'monster-dashboard', 'cartiva', 'edusphere', 'wiseroute']);
  const aliases = new Set(['turkeyana-redesign', 'turkeyana', 'wise-route']);
  const decode = value => {
    try { return decodeURIComponent(value).toLowerCase(); } catch (_) { return ''; }
  };
  function route() {
    const path = decode(location.pathname).replace(/\/+$/, '').replace(/\.html?$/, '');
    const slug = path.replace(/^\/(?:works?\/|projects?\/)?/, '');
    const hash = decode(location.hash.slice(1)).replace(/^\/?(?:works\/)?/, '');
    if (aliases.has(slug) || (slug === 'wiseroute' && location.pathname !== '/works/wiseroute')) {
      location.replace('/works/wiseroute' + location.search + location.hash);
    } else if (aliases.has(hash) || projects.has(hash)) {
      location.replace('/works/' + (aliases.has(hash) ? 'wiseroute' : hash) + location.search);
    }
  }
  route();
  window.addEventListener('hashchange', route);
})();
