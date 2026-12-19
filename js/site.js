(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- theme switch ---- */
  var dots = document.querySelectorAll('.dot[data-theme-set]');
  function paint() {
    var t = root.getAttribute('data-theme') || 'red';
    dots.forEach(function (d) { d.setAttribute('aria-pressed', d.getAttribute('data-theme-set') === t ? 'true' : 'false'); });
  }
  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      var t = d.getAttribute('data-theme-set');
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('nida-theme', t); } catch (e) {}
      paint();
    });
  });
  paint();

  /* ---- links without a destination yet ---- */
  document.querySelectorAll('a[data-todo]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---- home dot board: lines redraw once on hover / focus ---- */
  var board = document.querySelector('.board');
  if (board && !reduce) {
    var lines = board.querySelector('.board__lines');
    var busy = false;
    var go = function () {
      if (busy || !lines) return;
      busy = true;
      lines.classList.add('is-redrawing');
      setTimeout(function () { lines.classList.remove('is-redrawing'); busy = false; }, 1200);
    };
    board.addEventListener('mouseenter', go);
    board.addEventListener('focusin', go);
  }

  /* ---- videos: custom play button, "view / watch" links ---- */
  document.querySelectorAll('.vid').forEach(function (box) {
    var v = box.querySelector('video');
    var b = box.querySelector('.vid__play');
    if (!v) return;
    if (b) b.addEventListener('click', function () { v.play(); });
    v.addEventListener('play', function () { box.classList.add('is-playing'); });
    v.addEventListener('pause', function () { box.classList.remove('is-playing'); });
    v.addEventListener('ended', function () { box.classList.remove('is-playing'); });
  });
  document.querySelectorAll('a[data-play]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var box = document.getElementById(a.getAttribute('data-play'));
      if (!box) return;
      e.preventDefault();
      box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var v = box.querySelector('video');
      if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  });

  /* ---- contact form ---- */
  var form = document.getElementById('contact-form');
  if (form) {
    var topics = { career: 'Career Opportunity', collab: 'Brand or Agency Collaboration', consulting: 'Strategic Consulting', presentation: 'Private Project Presentation Request', other: 'Something Else' };
    var select = document.getElementById('f-topic');
    var setTopic = function (key) {
      if (topics[key]) select.value = topics[key];
    };
    try {
      var q = new URLSearchParams(window.location.search).get('topic');
      if (q) setTopic(q);
    } catch (e) {}
    document.querySelectorAll('a[data-topic]').forEach(function (a) {
      a.addEventListener('click', function () { setTopic(a.getAttribute('data-topic')); });
    });

    var fields = [
      { id: 'f-name', msg: 'Please tell me your name.' },
      { id: 'f-email', msg: 'Please enter a valid email address.', email: true },
      { id: 'f-msg', msg: 'Please write a short message.' }
    ];
    var check = function (f) {
      var el = document.getElementById(f.id);
      var wrap = el.closest('.field');
      var val = el.value.trim();
      var ok = val.length > 0 && (!f.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val));
      wrap.classList.toggle('has-error', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      wrap.querySelector('.err').textContent = ok ? '' : f.msg;
      return ok;
    };
    fields.forEach(function (f) {
      document.getElementById(f.id).addEventListener('input', function () {
        if (document.getElementById(f.id).closest('.field').classList.contains('has-error')) check(f);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = document.getElementById(f.id); });
      if (firstBad) { firstBad.focus(); return; }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var body = 'Name: ' + v('f-name') + '\nEmail: ' + v('f-email') + '\nCompany / Organisation: ' + v('f-company') +
        '\nAbout: ' + select.value + '\n\n' + v('f-msg');
      window.location.href = 'mailto:nidafindik@gmail.com?subject=' + encodeURIComponent(select.value) + '&body=' + encodeURIComponent(body);
    });
  }
})();
