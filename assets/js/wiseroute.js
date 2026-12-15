/* WiseRoute — comparisons and full-size screen viewer. */
(() => {
  'use strict';
  document.querySelectorAll('.wr-switch').forEach(group => {
    const buttons = [...group.querySelectorAll('.wr-options button')];
    function select(target) {
      buttons.forEach(button => {
        const active = target === button;
        button.setAttribute('aria-pressed',String(active));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      });
    }
    buttons.forEach(button => button.addEventListener('click', () => select(button)));
    select(buttons[0]);
    group.classList.add('ready');
  });

  const dialog = document.getElementById('wr-viewer');
  if (!dialog || !dialog.showModal) return;
  const gallery = [...document.querySelectorAll('a.wr-shot')];
  const stage = dialog.querySelector('.wr-stage');
  const counter = dialog.querySelector('.wr-toolbar span');
  const zoom = dialog.querySelector('[data-action=zoom]');
  let current = 0;
  function resize(enlarge) {
    const image = stage.firstElementChild;
    const natural = Number(image.getAttribute('width'));
    const fitted = Math.min(stage.clientWidth, stage.clientHeight * natural / Number(image.getAttribute('height')));
    stage.style.setProperty('--wr-zoom', Math.max(fitted*1.8, Math.min(natural, fitted*3.6))+'px');
    stage.classList.toggle('zoomed',enlarge);
    zoom.setAttribute('aria-pressed', String(enlarge));
    stage.scrollTo(0,0);
  }
  function show(index) {
    current = (index + gallery.length) % gallery.length;
    const image = gallery[current].querySelector('img').cloneNode();
    image.loading = 'eager';
    stage.replaceChildren(image);
    counter.textContent = (current+1) + ' / ' + gallery.length;
    resize(false);
  }
  gallery.forEach((link,index) => link.addEventListener('click',event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    show(index);
    dialog.querySelector('[data-action=close]').focus({preventScroll:true});
  }));
  dialog.addEventListener('click',event => {
    const action = event.target.closest('button')?.dataset.action;
    if (event.target === stage || event.target === dialog || action === 'close') dialog.close();
    if (event.target.tagName === 'IMG' || action === 'zoom') resize(!stage.classList.contains('zoomed'));
    if (action === 'prev') show(current-1);
    if (action === 'next') show(current+1);
  });
  dialog.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || stage.classList.contains('zoomed')) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('close',() => stage.replaceChildren());
})();

/* WiseRoute additions */
/* Silent prototypes. Native playback and full screen, with chapter links for quick access. */
(() => {
  'use strict';
  const films = [...document.querySelectorAll('.wr-film video')];
  films.forEach(video => {
    const container = video.closest('.wr-film');
    const play = container.querySelector('.wr-play');
    const fallback = container.querySelector('.wr-video-link');
    const chapters = [...container.querySelectorAll('[data-wr-time]')];
    if (!video.canPlayType('video/mp4')) {
      fallback.hidden = false;
      return;
    }
    play.hidden = false;
    video.controls = false;
    let pending = null;
    const seek = () => {
      if (pending === null || !video.readyState) return;
      video.currentTime = pending;
      pending = null;
    };
    const showControls = () => {
      play.hidden = true;
      video.controls = true;
    };
    const start = seconds => {
      showControls();
      if (seconds !== null) {
        pending = seconds;
        seek();
      }
      const request = video.play();
      if (request) request.catch(() => { video.controls = true; });
    };
    play.addEventListener('click', () => {
      start(null);
      video.focus({ preventScroll: true });
    });
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('play', () => {
      showControls();
      films.forEach(other => { if (other !== video && !other.paused) other.pause(); });
    });
    video.addEventListener('error', () => {
      showControls();
      fallback.hidden = false;
    });
    video.addEventListener('timeupdate', () => {
      const active = chapters.filter(a => +a.dataset.wrTime <= video.currentTime).pop();
      chapters.forEach(a => {
        if (a === active) a.setAttribute('aria-current', 'time');
        else a.removeAttribute('aria-current');
      });
    });
    chapters.forEach(a => a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || video.error) return;
      event.preventDefault();
      start(+a.dataset.wrTime);
      const rect = video.getBoundingClientRect();
      if (rect.top < 84 || rect.bottom > window.innerHeight) {
        video.scrollIntoView({block:'center', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
    }));
  });
})();
