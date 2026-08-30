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

  /* ------------------------------------------------- reading progress */

  var progress = document.querySelector('[data-progress]');
  var prose = document.querySelector('[data-prose]');
  if (progress && prose) {
    var tick = false;
    var update = function () {
      var box = prose.getBoundingClientRect();
      var start = window.scrollY + box.top;
      var span = box.height - window.innerHeight * 0.6;
      var done = span > 0 ? (window.scrollY - start) / span : 1;
      progress.style.width = Math.max(0, Math.min(1, done)) * 100 + '%';
      tick = false;
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!tick) {
          tick = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------------------- footnotes without leaving */

  var notes = document.querySelector('.footnotes');
  if (notes && window.matchMedia('(hover: hover)').matches) {
    var card = null;

    var hide = function () {
      if (card) {
        card.remove();
        card = null;
      }
    };

    var show = function (link) {
      hide();
      var note = document.getElementById((link.getAttribute('href') || '').slice(1));
      if (!note) return;
      card = document.createElement('div');
      card.className = 'fn-card';
      card.setAttribute('role', 'tooltip');
      card.innerHTML = note.innerHTML;
      document.body.appendChild(card);

      var box = link.getBoundingClientRect();
      var width = card.offsetWidth;
      var left = Math.min(
        Math.max(12, box.left + window.scrollX - width / 2),
        window.scrollX + document.documentElement.clientWidth - width - 12
      );
      var above = box.top > card.offsetHeight + 24;
      card.style.left = left + 'px';
      card.style.top =
        (above ? box.top + window.scrollY - card.offsetHeight - 10 : box.bottom + window.scrollY + 10) + 'px';
    };

    document.addEventListener('mouseover', function (e) {
      var link = e.target.closest ? e.target.closest('.fn-ref a') : null;
      if (link) show(link);
      else if (card && !(e.target.closest && e.target.closest('.fn-card'))) hide();
    });
    document.addEventListener('focusin', function (e) {
      var link = e.target.closest ? e.target.closest('.fn-ref a') : null;
      if (link) show(link);
      else hide();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hide();
    });
    window.addEventListener('scroll', hide, { passive: true });
  }

  /* ------------------------------------------------------------ contents */

  var toc = document.querySelector('.toc');
  if (toc) {
    var links = {};
    Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) {
      links[decodeURIComponent((a.getAttribute('href') || '').slice(1))] = a;
    });
    var headings = Array.prototype.filter.call(
      document.querySelectorAll('.prose h2[id], .prose h3[id]'),
      function (h) {
        return links[h.id];
      }
    );

    if (headings.length) {
      var active = null;
      var pending = false;

      var mark = function () {
        pending = false;
        var line = window.scrollY + 120;
        var current = headings[0];
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top + window.scrollY <= line) current = headings[i];
          else break;
        }
        if (current === active) return;
        if (active) links[active.id].classList.remove('is-active');
        links[current.id].classList.add('is-active');
        active = current;
      };

      window.addEventListener(
        'scroll',
        function () {
          if (!pending) {
            pending = true;
            window.requestAnimationFrame(mark);
          }
        },
        { passive: true }
      );
      mark();
    }
  }
})();
