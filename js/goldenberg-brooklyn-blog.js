/* ==========================================================================
   Goldenberg Roofing Brooklyn: Blog page (goldenberg-brooklyn-blog.html)
   Loaded after js/goldenberg-brooklyn.js. Same behaviour as
   js/bestroofing4-blog.js:
   - Topic chips and the hero search filter the article grid.
   - The grid shows six posts a page with a numbered boxed pager
     (Prev 1 2 3 Next), copied from Bushwick's blog (Sean, Dec 7). The pager
     shows even when everything fits on one page; a new topic or search goes
     back to page 1, and changing page scrolls back to the top of the list.
   - With no filter, the featured guide shows on its own above the grid.
   - With a filter, every matching post is listed. The featured guide stays
     in view only while it matches (it is not repeated inside the grid, so
     its photo appears once on the page).
   ========================================================================== */
(function () {
  'use strict';

  var PER_PAGE = 6;
  var grid = document.querySelector('[data-blog-grid]');
  if (!grid) return;

  var items = Array.prototype.slice.call(grid.querySelectorAll('.gk-bl-item'));
  var featured = document.querySelector('[data-blog-featured]');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.gk-bl-chip[data-filter]'));
  var count = document.querySelector('[data-blog-count]');
  var empty = document.querySelector('[data-blog-empty]');
  var emptyTitle = empty ? empty.querySelector('.gk-bl-empty__title') : null;
  var pager = document.querySelector('[data-blog-pager]');
  var list = document.getElementById('articles');
  var heading = document.getElementById('gk-articles-title');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var input = document.getElementById('gk-blog-search');
  var clearBtn = document.querySelector('.gk-bl-search__clear');
  var reset = document.querySelector('[data-blog-reset]');
  var total = items.length + (featured ? 1 : 0);
  var topics = chips.length - 1;

  // Search text per article: topic, title and excerpt, lower-cased once.
  function norm(s) {
    return s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9& ]+/g, ' ');
  }
  function textOf(root, selectors) {
    return norm(selectors.map(function (sel) {
      var el = root.querySelector(sel);
      return el ? (el.firstChild && el.firstChild.nodeValue) || el.textContent : '';
    }).join(' '));
  }
  var hay = items.map(function (item) { return textOf(item, ['.gk-post__topic', '.gk-post__title', '.gk-bl-card__excerpt']); });
  var featuredHay = featured ? textOf(featured, ['.gk-post__topic', '.gk-bl-feature__title', '.gk-bl-feature__excerpt']) : '';

  var state = { topic: 'all', query: '', page: 1 };

  function words(q) { return norm(q).split(/\s+/).filter(Boolean); }
  function matches(topic, text, q) {
    var topicOk = state.topic === 'all' || topic === state.topic;
    return topicOk && q.every(function (w) { return text.indexOf(w) !== -1; });
  }

  /* Page numbers to show (Bushwick's rule): all of them up to 5 pages,
     otherwise 1 … (current - 1) current (current + 1) … last. */
  function pageItems(pages) {
    var out = [], i;
    if (pages <= 5) { for (i = 1; i <= pages; i++) out.push(i); return out; }
    var p = state.page;
    var keep = [1, p - 1, p, p + 1, pages].filter(function (n, idx, arr) { return n >= 1 && n <= pages && arr.indexOf(n) === idx; }).sort(function (a, b) { return a - b; });
    keep.forEach(function (n, idx) {
      if (idx && n - keep[idx - 1] > 1) out.push('gap');
      out.push(n);
    });
    return out;
  }

  function renderPager(pages, any) {
    if (!pager) return;
    pager.hidden = !any;
    if (!any) { pager.innerHTML = ''; return; }
    var p = state.page;
    var html = '<button class="gk-bl-pager__btn gk-bl-pager__step" type="button" data-page="prev" aria-label="Previous page"' + (p === 1 ? ' disabled' : '') + '><span aria-hidden="true">&lsaquo;</span><span class="gk-bl-pager__word">Prev</span></button>';
    html += '<ol class="gk-bl-pager__list">';
    pageItems(pages).forEach(function (n) {
      if (n === 'gap') { html += '<li class="gk-bl-pager__gap" aria-hidden="true">&hellip;</li>'; return; }
      var near = pages > 5 && n !== 1 && n !== pages && n !== p ? ' gk-bl-pager__btn--near' : '';
      html += '<li><button class="gk-bl-pager__btn' + near + '" type="button" data-page="' + n + '" aria-label="Page ' + n + '"' + (n === p ? ' aria-current="page"' : '') + '>' + n + '</button></li>';
    });
    html += '</ol>';
    html += '<button class="gk-bl-pager__btn gk-bl-pager__step" type="button" data-page="next" aria-label="Next page"' + (p === pages ? ' disabled' : '') + '><span class="gk-bl-pager__word">Next</span><span aria-hidden="true">&rsaquo;</span></button>';
    html += '<p class="gk-sr" aria-live="polite">Page ' + p + ' of ' + pages + '</p>';
    pager.innerHTML = html;
  }

  function render() {
    var q = words(state.query);
    var filtering = state.topic !== 'all' || q.length > 0;

    var matched = items.filter(function (item, i) {
      return !filtering || matches(item.getAttribute('data-topic'), hay[i], q);
    });
    var pages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PER_PAGE;
    var onPage = matched.slice(start, start + PER_PAGE);
    items.forEach(function (item) { item.hidden = onPage.indexOf(item) === -1; });
    var shown = matched.length;

    var featuredShown = !!featured && (!filtering || matches(featured.getAttribute('data-topic'), featuredHay, q));
    if (featured) featured.hidden = !featuredShown;

    if (empty) {
      empty.hidden = shown > 0;
      if (emptyTitle) emptyTitle.textContent = featuredShown ? 'Only the featured guide above matches.' : 'No articles match your search.';
    }

    renderPager(pages, shown > 0);

    if (count) {
      var found = shown + (filtering && featuredShown ? 1 : 0);
      count.innerHTML = filtering
        ? 'Showing <strong>' + found + '</strong> of <strong>' + total + '</strong> articles'
        : '<strong>' + total + '</strong> articles in <strong>' + topics + '</strong> topics';
    }
    if (clearBtn) clearBtn.hidden = state.query.length === 0;
  }

  function toListTop() {
    if (list) list.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function setTopic(topic) {
    state.topic = topic;
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-filter') === topic ? 'true' : 'false');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      setTopic(chip.getAttribute('data-filter'));
      state.page = 1;
      render();
    });
  });

  if (input) {
    input.addEventListener('input', function () {
      state.query = input.value.trim();
      state.page = 1;
      render();
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        var list = document.getElementById('articles');
        if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (event.key === 'Escape' && input.value) {
        input.value = '';
        state.query = '';
        state.page = 1;
        render();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      state.query = '';
      state.page = 1;
      render();
      input.focus();
    });
  }

  if (reset) {
    reset.addEventListener('click', function () {
      if (input) input.value = '';
      state.query = '';
      setTopic('all');
      state.page = 1;
      render();
    });
  }

  if (pager) {
    pager.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-page]');
      if (!btn || btn.disabled || btn.getAttribute('aria-current') === 'page') return;
      var v = btn.getAttribute('data-page');
      state.page = v === 'prev' ? state.page - 1 : v === 'next' ? state.page + 1 : parseInt(v, 10);
      render();
      toListTop();
    });
  }

  render();
}());
