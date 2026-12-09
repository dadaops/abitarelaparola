// Parte comune a tutte le pagine: consenso ai cookie, Google Analytics (solo dopo il consenso),
// eventi di navigazione e visore delle foto.
(function () {
  var GA = 'G-LQWW7TVVDQ';
  var CHIAVE = 'alp-consenso';
  var SEI_MESI = 182 * 86400000;
  var attivo = false;

  function leggiScelta() {
    try {
      var s = JSON.parse(localStorage.getItem(CHIAVE) || 'null');
      return s && Date.now() - s.quando < SEI_MESI ? s : null;
    } catch (e) { return null; }
  }
  function salvaScelta(analytics) {
    try { localStorage.setItem(CHIAVE, JSON.stringify({ analytics: analytics, quando: Date.now() })); } catch (e) {}
  }
  function avviaAnalytics() {
    window['ga-disable-' + GA] = false;
    if (attivo) return;
    attivo = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // Il link personale del modulo (?c=…&k=…) non deve arrivare ad Analytics
    var indirizzo = new URL(location.href);
    indirizzo.searchParams.delete('c');
    indirizzo.searchParams.delete('k');
    window.gtag('config', GA, { page_location: indirizzo.href });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function fermaAnalytics() {
    window['ga-disable-' + GA] = true;
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (nome.indexOf('_ga') !== 0) return;
      var scadenza = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = scadenza;
      document.cookie = scadenza + '; domain=.' + location.hostname.replace(/^www\./, '');
    });
  }
  window.evento = function (nome, parametri) {
    if (attivo && !window['ga-disable-' + GA]) window.gtag('event', nome, parametri || {});
  };

  var banner = null;
  function chiudiBanner() { if (banner) { banner.remove(); banner = null; } }
  function mostraBanner() {
    if (banner) return;
    var privacy = (document.body.getAttribute('data-radice') || '') + 'privacy/#cookie';
    banner = document.createElement('div');
    banner.className = 'cookie';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie');
    banner.innerHTML = '<button type="button" class="chiudi" aria-label="Chiudi e rifiuta">×</button>' +
      '<p>Usiamo cookie tecnici e, solo se accetti, Google Analytics per capire come viene usato il sito. <a href="' + privacy + '">Informativa e cookie</a></p>' +
      '<div class="scelte"><button type="button" data-scelta="no">Rifiuta</button><button type="button" data-scelta="si">Accetta</button></div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var si = b.getAttribute('data-scelta') === 'si';
      salvaScelta(si);
      if (si) avviaAnalytics(); else fermaAnalytics();
      chiudiBanner();
    });
    document.body.appendChild(banner);
  }

  var scelta = leggiScelta();
  if (!scelta) mostraBanner();
  else if (scelta.analytics) avviaAnalytics();
  [].forEach.call(document.querySelectorAll('[data-cookie]'), function (b) { b.addEventListener('click', mostraBanner); });

  // Eventi: clic su iscrizione, brochure, email e link interni (posizione in data-posizione)
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.closest('.galleria')) return;
    var href = a.getAttribute('href');
    var posizione = a.getAttribute('data-posizione') || 'altro';
    if (/iscrizione\/$/.test(href)) window.evento('iscrizione_click', { posizione: posizione, link_url: a.href });
    else if (/\.pdf$/i.test(href)) window.evento('brochure_download', { posizione: posizione, file_name: href.split('/').pop() });
    else if (href.indexOf('mailto:') === 0) window.evento('contatto_email_click', { posizione: posizione });
    else if (/edizione-2026\/$/.test(href)) window.evento('edizione_click', { posizione: posizione });
    else if (href.charAt(0) === '#') window.evento('navigazione_click', { posizione: posizione, sezione: href.slice(1) });
  });
  [].forEach.call(document.querySelectorAll('.domande details'), function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) window.evento('faq_apertura', { domanda: d.querySelector('summary').textContent.trim() });
    });
  });
  if ('IntersectionObserver' in window) {
    var viste = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (!v.isIntersecting) return;
        window.evento('sezione_vista', { sezione: v.target.id });
        viste.unobserve(v.target);
      });
    }, { rootMargin: '0px 0px -50% 0px' });
    [].forEach.call(document.querySelectorAll('section[id]'), function (s) { viste.observe(s); });
  }

  // Video: il lettore di YouTube si carica solo quando lo si chiede
  [].forEach.call(document.querySelectorAll('[data-video]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var f = document.createElement('iframe');
      f.className = 'video';
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-video') + '?autoplay=1&rel=0';
      f.title = a.getAttribute('data-titolo');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      a.replaceWith(f);
      window.evento('video_avviato', { video: a.getAttribute('data-video') });
    });
  });

  // Visore delle foto: senza JavaScript i link aprono comunque l'immagine grande
  var foto = [].slice.call(document.querySelectorAll('.galleria a'));
  if (!foto.length || !window.HTMLDialogElement) return;
  var visore = document.createElement('dialog');
  visore.className = 'visore';
  visore.setAttribute('aria-label', 'Foto');
  visore.innerHTML = '<img alt=""><p aria-live="polite"></p><div><button type="button" data-passo="-1" aria-label="Foto precedente">←</button>' +
    '<button type="button" data-passo="0">Chiudi</button><button type="button" data-passo="1" aria-label="Foto successiva">→</button></div>';
  document.body.appendChild(visore);
  var corrente = 0;
  function apri(i) {
    corrente = (i + foto.length) % foto.length;
    var mini = foto[corrente].querySelector('img');
    var grande = visore.querySelector('img');
    grande.src = foto[corrente].href;
    grande.alt = mini.alt;
    visore.querySelector('p').textContent = mini.alt;
    if (!visore.open) visore.showModal();
  }
  foto.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); apri(i); window.evento('foto_aperta', { foto: a.getAttribute('href').split('/').pop() }); });
  });
  visore.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) { if (e.target === visore) visore.close(); return; }
    var passo = +b.getAttribute('data-passo');
    if (passo) apri(corrente + passo); else visore.close();
  });
  visore.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') apri(corrente + 1);
    if (e.key === 'ArrowLeft') apri(corrente - 1);
  });
})();
