/* Progressive enhancement only: the site works with JavaScript disabled. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ------------------------------------------------------------- theme */

  function effectiveTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  var themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        /* storage unavailable — the choice just won't persist */
      }
      themeToggle.setAttribute('aria-label', 'Switch to ' + (next === 'dark' ? 'light' : 'dark') + ' theme');
    });
  }

  /* --------------------------------------------------------------- nav */

  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------------------------------------------- archive filters */

  var filters = document.querySelector('[data-filters]');
  if (filters) {
    var search = document.getElementById('archive-search');
    var buttons = Array.prototype.slice.call(filters.querySelectorAll('[data-topic]'));
    var entries = Array.prototype.slice.call(document.querySelectorAll('.entry'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.year-group'));
    var noResults = document.querySelector('.no-results');
    var topic = '';

    function apply() {
      var query = (search && search.value || '').trim().toLowerCase();
      var shown = 0;

      entries.forEach(function (entry) {
        var topics = entry.getAttribute('data-topics') || '';
        var haystack = entry.getAttribute('data-search') || '';
        var match =
          (!topic || topics.split('|').indexOf(topic) > -1) && (!query || haystack.indexOf(query) > -1);
        entry.hidden = !match;
        if (match) shown++;
      });

      groups.forEach(function (group) {
        var visible = group.querySelectorAll('.entry:not([hidden])').length;
        group.hidden = visible === 0;
      });

      if (noResults) noResults.hidden = shown !== 0;

      var url = new URL(window.location.href);
      if (topic) url.searchParams.set('topic', topic);
      else url.searchParams.delete('topic');
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');
      window.history.replaceState({}, '', url);
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        topic = button.getAttribute('data-topic') || '';
        buttons.forEach(function (b) {
          b.classList.toggle('is-active', b === button);
        });
        apply();
      });
    });

    if (search) {
      search.addEventListener('input', apply);
      search.addEventListener('search', apply);
    }

    var clear = document.querySelector('[data-clear]');
    if (clear) {
      clear.addEventListener('click', function () {
        topic = '';
        if (search) search.value = '';
        buttons.forEach(function (b) {
          b.classList.toggle('is-active', !b.getAttribute('data-topic'));
        });
        apply();
      });
    }

    // restore state from the URL so filtered views can be shared
    var params = new URLSearchParams(window.location.search);
    var startTopic = (params.get('topic') || '').toLowerCase();
    var startQuery = params.get('q') || '';
    if (startTopic || startQuery) {
      topic = startTopic;
      if (search) search.value = startQuery;
      buttons.forEach(function (b) {
        b.classList.toggle('is-active', (b.getAttribute('data-topic') || '') === topic);
      });
      apply();
    }
  }

  /* ------------------------------------------------------------ contents */

  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var headings = Array.prototype.filter.call(
      document.querySelectorAll('.prose h2[id], .prose h3[id]'),
      function (h) {
        return links[h.id];
      }
    );
    var visible = new Set();

    var observer = new IntersectionObserver(
      function (records) {
        records.forEach(function (record) {
          if (record.isIntersecting) visible.add(record.target.id);
          else visible.delete(record.target.id);
        });
        var current = null;
        for (var i = 0; i < headings.length; i++) {
          if (visible.has(headings[i].id)) {
            current = headings[i].id;
            break;
          }
        }
        if (!current) return;
        Object.keys(links).forEach(function (id) {
          links[id].classList.toggle('is-active', id === current);
        });
      },
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 }
    );

    headings.forEach(function (h) {
      observer.observe(h);
    });
  }
})();
