/* Goldenberg Roofing Bronx: goldenberg-bronx-blog.html. Loads after
   js/goldenberg-bronx.js.

   Topic chips. "All": the lead story and "More stories" show on the front
   page, the other posts fill the grid. A topic: the front page hides and the
   grid shows that topic's posts plus the "Have a question?" card, so the
   three-column row stays full.

   Pager (Sean, Dec 7): Bushwick's numbered square boxes (‹ Prev 1 2 3 Next ›),
   six grid posts a page. It always shows, even when every post fits on one
   page, and never turns into "Show N more". Changing the topic goes back to
   page 1; changing the page scrolls back to the top of the list. */
(function () {
  'use strict';
  function toArray(list) { return Array.prototype.slice.call(list); }

  var PER_PAGE = 6;
  var chips = toArray(document.querySelectorAll('.gx-blog-chip[data-filter]'));
  var grid = document.querySelector('[data-blog-grid]');
  if (!grid) return;

  var posts = toArray(grid.querySelectorAll('.gx-blog-post'));
  var ask = grid.querySelector('[data-ask]');
  var front = document.querySelector('[data-featured-section]');
  var count = document.querySelector('[data-blog-count]');
  var pager = document.querySelector('[data-blog-pager]');
  var gridTitle = document.querySelector('[data-grid-title]');
  var gridKicker = document.querySelector('[data-grid-kicker]');
  var listTop = document.getElementById('guides');
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
  var defaults = { title: gridTitle ? gridTitle.textContent : '', kicker: gridKicker ? gridKicker.textContent : '' };
  var total = posts.filter(function (p) { return !p.hasAttribute('data-ask'); }).length;
  var topic = 'all', label = '', page = 1;

  function inList(post) {
    if (post.hasAttribute('data-ask')) return false;
    if (topic === 'all') return !post.hasAttribute('data-in-featured');
    return post.getAttribute('data-topic') === topic;
  }

  /* Page numbers: all of them up to 5 pages, otherwise 1 … (n-1) n (n+1) … last. */
  function pageItems(pages) {
    var items = [], i;
    if (pages <= 5) { for (i = 1; i <= pages; i++) items.push(i); return items; }
    var keep = [1, page - 1, page, page + 1, pages].filter(function (n, idx, arr) { return n >= 1 && n <= pages && arr.indexOf(n) === idx; }).sort(function (a, b) { return a - b; });
    keep.forEach(function (n, idx) { if (idx && n - keep[idx - 1] > 1) items.push('gap'); items.push(n); });
    return items;
  }

  function renderPager(pages) {
    if (!pager) return;
    var html = '<button class="gx-blog-pager__btn" type="button" data-page="prev" aria-label="Previous page"' + (page === 1 ? ' disabled' : '') + '><span aria-hidden="true">&lsaquo;</span><span class="gx-blog-pager__word">Prev</span></button><ol class="gx-blog-pager__list">';
    pageItems(pages).forEach(function (n) {
      if (n === 'gap') { html += '<li class="gx-blog-pager__gap" aria-hidden="true">&hellip;</li>'; return; }
      html += '<li><button class="gx-blog-pager__btn" type="button" data-page="' + n + '" aria-label="Page ' + n + '"' + (n === page ? ' aria-current="page"' : '') + '>' + n + '</button></li>';
    });
    html += '</ol><button class="gx-blog-pager__btn" type="button" data-page="next" aria-label="Next page"' + (page === pages ? ' disabled' : '') + '><span class="gx-blog-pager__word">Next</span><span aria-hidden="true">&rsaquo;</span></button>';
    pager.innerHTML = html;
  }

  function render() {
    var all = topic === 'all';
    var list = posts.filter(inList);
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    var onPage = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    chips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === topic)); });
    if (front) front.hidden = !(all && page === 1);
    posts.forEach(function (post) { if (!post.hasAttribute('data-ask')) post.hidden = onPage.indexOf(post) === -1; });
    // "Have a question?" fills the row on a topic's last page.
    if (ask) ask.hidden = all || page !== pages || onPage.length >= PER_PAGE;

    if (gridTitle) gridTitle.textContent = all ? defaults.title : label;
    if (gridKicker) gridKicker.textContent = all ? defaults.kicker : 'Topic';
    if (count) count.textContent = all ? 'Showing all ' + total + ' articles' : 'Showing ' + list.length + (list.length === 1 ? ' article' : ' articles') + ' in ' + label;
    grid.scrollLeft = 0;
    renderPager(pages);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      topic = chip.getAttribute('data-filter');
      label = chip.getAttribute('data-label') || '';
      page = 1;
      render();
    });
  });

  if (pager) {
    pager.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-page]');
      if (!btn || btn.disabled || btn.getAttribute('aria-current') === 'page') return;
      var v = btn.getAttribute('data-page');
      page = v === 'prev' ? page - 1 : v === 'next' ? page + 1 : parseInt(v, 10);
      render();
      var target = topic === 'all' && page === 1 && front ? front : listTop;
      if (target) target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    });
  }

  render();
})();
