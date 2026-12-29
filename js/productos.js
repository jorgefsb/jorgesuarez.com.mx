/* Filtros locales. El HTML completo sigue disponible sin JavaScript. */
(function () {
  'use strict';
  var root = document.getElementById('ecosystem');
  if (!root) return;
  var topic = 'all', status = 'all';
  var cards = Array.from(root.querySelectorAll('[data-product]'));
  var groups = Array.from(root.querySelectorAll('[data-product-group]')).reverse();
  var count = root.querySelector('.pr-count');
  var countTemplates = { es: count.getAttribute('data-es'), en: count.getAttribute('data-en') };
  var total = cards.length;
  // Plantillas y traducciones se generan desde el archivo único de datos.
  var countText = function (template, n, lang) { return n === 1 ? count.getAttribute('data-count-' + lang + '-one') : template.replace(String(total), String(n)); };
  function paint() {
    var shown = 0;
    cards.forEach(function (card) {
      var matchTopic = topic === 'all' || card.dataset.topic === topic;
      var matchStatus = status === 'all' || card.dataset.status === status || (status === 'empresa' && !!card.dataset.owner);
      card.hidden = !(matchTopic && matchStatus);
      if (!card.hidden) shown++;
    });
    root.querySelectorAll('[data-filter-topic]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filterTopic === topic)); });
    root.querySelectorAll('[data-filter-status]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filterStatus === status)); });
    groups.forEach(function (group) { group.hidden = !Array.from(group.querySelectorAll('[data-product]')).some(function (card) { return !card.hidden; }); });
    root.querySelectorAll('.pr-pair').forEach(function (pair) { pair.hidden = Array.from(pair.children).every(function (g) { return g.hidden; }); });
    root.querySelectorAll('.pr-grid').forEach(function (grid) { grid.dataset.filtered = String(topic !== 'all' || status !== 'all'); grid.dataset.visibleCount = String(Array.from(grid.children).filter(function (card) { return !card.hidden; }).length); });
    root.querySelector('.pr-empty').hidden = shown !== 0;
    ['es', 'en'].forEach(function (lang) { count.setAttribute('data-' + lang, countText(countTemplates[lang], shown, lang)); });
    count.textContent = count.getAttribute('data-' + (document.documentElement.lang === 'en' ? 'en' : 'es'));
    // El ResizeObserver existente actualiza las mediciones del riel de Moki.
  }
  root.addEventListener('click', function (event) {
    var b = event.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-filter-topic')) topic = b.dataset.filterTopic;
    else if (b.hasAttribute('data-filter-status')) status = b.dataset.filterStatus;
    else if (b.hasAttribute('data-reset-filters')) {
      topic = status = 'all';
      paint();
      root.querySelector('[data-filter-topic="all"]').focus({ preventScroll: true });
      return;
    } else return;
    paint();
  });
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  root.querySelectorAll('[data-filters]').forEach(function (el) { el.hidden = false; });
  paint();
})();
