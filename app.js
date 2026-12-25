(function () {
  var D = window.CLUBNIKA_GUIDE_DATA;
  if (!D) return;

  var state = {
    tab: resolveTabFromHash(),
    docGroup: 'all',
    mcpClient: 'chatgpt',
    livePreviews: loadBool('clubnika-guide:live-previews', true),
    highlightDocId: '',
    skillText: '',
    skillStatus: 'loading',
  };

  var skillPromise = null;
  var toastTimer = null;
  var searchTimer = null;
  var previewObservers = [];

  function loadBool(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      if (val === '1') return true;
      if (val === '0') return false;
    } catch (e) {}
    return fallback;
  }

  function saveBool(key, val) {
    try {
      localStorage.setItem(key, val ? '1' : '0');
    } catch (e) {}
  }

  function resolveTabFromHash() {
    var raw = (location.hash || '').replace(/^#/, '').split('?')[0];
    var valid = D.TABS.some(function (t) { return t.id === raw; });
    return valid ? raw : 'map';
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function scrollTopGracefully() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function showToast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2800);
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(successMessage || 'Скопировано в буфер обмена'); },
        function () { fallbackCopy(text, successMessage); }
      );
    } else {
      fallbackCopy(text, successMessage);
    }
  }

  function fallbackCopy(text, successMessage) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMessage || 'Скопировано в буфер обмена');
    } catch (e) {
      showToast('Не удалось скопировать автоматически — выделите текст вручную');
    }
    document.body.removeChild(ta);
  }

  function updateSkillDom() {
    var pre = document.getElementById('skillPreviewPre');
    var meta = document.getElementById('skillMeta');
    if (pre) {
      if (state.skillStatus === 'ready') {
        pre.textContent = state.skillText;
      } else if (state.skillStatus === 'error') {
        pre.textContent = 'Не удалось загрузить lubochka-skill.md автоматически. Откройте файл напрямую по кнопке «Скачать файлом (.md)».';
      } else {
        pre.textContent = 'Загружаю текст навыка из lubochka-skill.md…';
      }
    }
    if (meta) {
      if (state.skillStatus === 'ready') {
        var verMatch = state.skillText.match(/^Версия:\s*(.+)$/m);
        var ver = verMatch ? verMatch[1].trim() : D.CONFIG.skillVersion;
        meta.textContent = 'Версия ' + ver + ' · ' + state.skillText.length.toLocaleString('ru-RU') + ' симв.';
      } else if (state.skillStatus === 'error') {
        meta.textContent = 'Версия ' + D.CONFIG.skillVersion;
      } else {
        meta.textContent = 'Версия ' + D.CONFIG.skillVersion + ' · загрузка…';
      }
    }
  }

  function loadSkillText() {
    if (skillPromise) return skillPromise;
    state.skillStatus = 'loading';
    skillPromise = fetch(D.CONFIG.skillFileUrl, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (txt) {
        state.skillText = txt.replace(/\r\n/g, '\n').trim();
        state.skillStatus = 'ready';
        updateSkillDom();
        return state.skillText;
      })
      .catch(function () {
        state.skillStatus = 'error';
        skillPromise = null;
        updateSkillDom();
        return '';
      });
    return skillPromise;
  }

  function cleanupPreviewObservers() {
    previewObservers.forEach(function (cleanup) { cleanup(); });
    previewObservers = [];
  }

  /* ==================== THEME ==================== */

  function updateThemeButton() {
    var btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    var isLight = document.documentElement.dataset.theme === 'light';
    btn.textContent = isLight ? '🌙 Тёмная' : '☀️ Светлая';
  }

  function toggleTheme() {
    var isLight = document.documentElement.dataset.theme === 'light';
    var next = isLight ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('clubnika-guide:theme', next); } catch (e) {}
    updateThemeButton();
  }

  /* ==================== TABS (WITH ARIA & KEYBOARD NAV) ==================== */

  function renderTabs() {
    var root = document.getElementById('mainTabs');
    if (!root) return;
    root.innerHTML = D.TABS.map(function (t) {
      var active = state.tab === t.id;
      return (
        '<button type="button" role="tab" id="tab-' + esc(t.id) + '" class="tab-btn' + (active ? ' active' : '') + '"' +
        ' aria-selected="' + (active ? 'true' : 'false') + '" aria-controls="viewRoot"' +
        ' tabindex="' + (active ? '0' : '-1') + '" data-tab="' + esc(t.id) + '">' +
        '<span aria-hidden="true">' + t.icon + '</span>' +
        '<span>' + esc(t.label) + '</span>' +
        (t.badge ? '<span class="tab-badge">' + esc(t.badge) + '</span>' : '') +
        '</button>'
      );
    }).join('');
  }

  function selectTab(nextTab, opts) {
    opts = opts || {};
    state.tab = nextTab;
    if (opts.highlightDocId !== undefined) {
      state.highlightDocId = opts.highlightDocId;
    } else if (nextTab !== 'docs') {
      state.highlightDocId = '';
    }
    if (!opts.skipHash && location.hash !== '#' + nextTab) {
      history.replaceState(null, '', location.pathname + location.search + '#' + nextTab);
    }
    renderTabs();
    renderView();
    if (opts.focusTab) {
      var activeBtn = document.getElementById('tab-' + nextTab);
      if (activeBtn) activeBtn.focus();
    }
    if (opts.scrollTop !== false) {
      scrollTopGracefully();
    }
  }

  /* ==================== GLOBAL SEARCH ==================== */

  function renderSearchResults(query) {
    var box = document.getElementById('searchResults');
    var clearBtn = document.getElementById('searchClearBtn');
    if (!box) return;

    var q = norm(query);
    if (clearBtn) clearBtn.classList.toggle('hidden', !q);
    if (!q) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    var terms = q.split(' ').filter(Boolean);
    var hits = [];

    D.DOCUMENTS.forEach(function (doc) {
      var hay = norm([doc.title, doc.id, doc.studioPath, doc.sitePath, doc.desc, doc.gotcha, doc.keywords].join(' '));
      if (terms.every(function (t) { return hay.indexOf(t) !== -1; })) {
        hits.push(doc);
      }
    });

    if (!hits.length) {
      box.innerHTML =
        '<div class="search-results-head"><span>Ничего не нашлось по запросу «' + esc(query) + '»</span></div>' +
        '<p class="muted" style="margin:0;font-size:13.5px">Попробуйте другие слова: <code>цены</code>, <code>премьера</code>, <code>расписание</code>, <code>репертуар</code>, <code>галерея</code>, <code>tiktok</code>, <code>подвал</code>, <code>манифест</code>.</p>';
      box.classList.remove('hidden');
      return;
    }

    var groupLabels = { page: 'Страница', block: 'Общий блок / настройки', collection: 'Коллекция' };
    var groupClass = { page: 'is-page', block: 'is-block', collection: 'is-collection' };

    box.innerHTML =
      '<div class="search-results-head">' +
      '<span>Найдено документов: <strong>' + hits.length + '</strong></span>' +
      '<button type="button" class="ghost-btn btn-sm" id="closeSearchHitsBtn">Скрыть</button>' +
      '</div>' +
      '<div class="search-result-list">' +
      hits.slice(0, 8).map(function (doc) {
        return (
          '<div class="search-hit">' +
          '<div class="search-hit-top">' +
          '<strong>' + esc(doc.title) + '</strong>' +
          '<span class="pill ' + groupClass[doc.group] + '">' + groupLabels[doc.group] + '</span>' +
          '</div>' +
          '<div class="search-hit-meta"><code>' + esc(doc.id) + '</code> · ' + esc(doc.studioPath) + '</div>' +
          '<p>' + esc(doc.desc) + '</p>' +
          '<div class="card-actions" style="margin-top:4px">' +
          '<a class="btn btn-sm" href="' + esc(doc.url) + '" target="_blank" rel="noopener noreferrer">Открыть в Studio ↗</a>' +
          '<button type="button" class="ghost-btn btn-sm" data-jump-doc="' + esc(doc.id) + '">Подробнее</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') +
      '</div>';
    box.classList.remove('hidden');
  }

  /* ==================== SCENARIOS HELPER ==================== */

  function renderScenariosHtml(openFirst) {
    return (
      '<div class="scenarios-grid">' +
      D.SCENARIOS.map(function (sc, idx) {
        return (
          '<details class="scenario-card"' + (openFirst && idx === 0 ? ' open' : '') + '>' +
          '<summary>' +
          '<span class="scenario-summary-copy">' +
          '<strong>' + esc(sc.title) + '</strong>' +
          '<small>' + esc(sc.subtitle) + '</small>' +
          '</span>' +
          '<span class="scenario-chevron" aria-hidden="true">▾</span>' +
          '</summary>' +
          '<div class="scenario-body">' +
          '<ol>' +
          sc.steps.map(function (step) { return '<li>' + step + '</li>'; }).join('') +
          '</ol>' +
          '<p class="scenario-check"><strong>Итог:</strong> ' + esc(sc.resultNote) + '</p>' +
          '<div class="card-actions">' +
          '<a class="btn btn-sm" href="' + esc(sc.studioUrl) + '" target="_blank" rel="noopener noreferrer">Открыть в Studio ↗</a>' +
          (sc.extraStudioUrl
            ? '<a class="ghost-btn btn-sm" href="' + esc(sc.extraStudioUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(sc.extraStudioLabel) + '</a>'
            : '') +
          '<a class="ghost-btn btn-sm" href="' + esc(sc.siteUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(sc.siteLabel) + '</a>' +
          '</div>' +
          '</div>' +
          '</details>'
        );
      }).join('') +
      '</div>'
    );
  }

  /* ==================== VIEW 1: SITE MAP ==================== */

  function renderMapView() {
    var quickHtml =
      '<div class="quick-tasks">' +
      '<div class="quick-tasks-label">Частые задачи — нажмите, чтобы сразу открыть нужный документ в Sanity Studio</div>' +
      '<div class="chip-row">' +
      D.QUICK_TASKS.map(function (t) {
        return (
          '<a class="task-chip" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(t.hint) + '">' +
          '<span>' + esc(t.label) + '</span>' +
          '<span aria-hidden="true">↗</span>' +
          '</a>'
        );
      }).join('') +
      '</div>' +
      '</div>';

    var previewNoteHtml =
      '<p class="preview-note">' +
      '<strong>Что показывают карточки ниже:</strong> опубликованный рабочий сайт. ' +
      'Неопубликованный черновик (Draft) можно увидеть внутри Sanity Studio во вкладке <strong>«Предпросмотр»</strong> (доступна на страницах-синглтонах, общих блоках, а также в коллекциях <code>release</code>, <code>songPage</code> и <code>news</code>), а все неопубликованные правки собраны в папке Studio <strong>«Черновики → Все черновики»</strong>.' +
      '</p>';

    var cardsHtml =
      '<div class="pages-grid">' +
      D.SITE_CARDS.map(function (card) {
        var liveUrl = D.CONFIG.siteUrl + card.path;
        var hasPreview = state.livePreviews && !card.noLivePreview;

        return (
          '<article class="page-card" data-card-id="' + esc(card.id) + '">' +
          '<div class="shot-frame" ' + (hasPreview ? 'data-preview-url="' + esc(liveUrl) + '"' : '') + '>' +
          '<span class="shot-path">' + esc(card.path) + '</span>' +
          '<div class="shot-skeleton">' +
          '<span class="shot-skeleton-icon" aria-hidden="true">' + card.icon + '</span>' +
          '<strong>' + esc(card.title) + '</strong>' +
          '<span>' + (hasPreview ? 'Загружается превью опубликованного сайта…' : 'Откройте документ в Sanity Studio') + '</span>' +
          '</div>' +
          '<a class="shot-overlay" href="' + esc(card.primary.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="shot-pill">Открыть в Studio ↗</span>' +
          '</a>' +
          '</div>' +
          '<div class="page-body">' +
          '<div class="page-head">' +
          '<h3>' + esc(card.title) + '</h3>' +
          (!card.noLivePreview
            ? '<a class="live-link" href="' + esc(liveUrl) + '" target="_blank" rel="noopener noreferrer">На сайте ↗</a>'
            : '<span class="live-link">Весь сайт</span>') +
          '</div>' +
          '<p class="page-desc">' + esc(card.summary) + '</p>' +
          '<p class="studio-path"><strong>В Studio:</strong> ' + esc(card.studioPath) + '</p>' +
          '<div class="page-actions">' +
          '<a class="btn btn-sm" href="' + esc(card.primary.url) + '" target="_blank" rel="noopener noreferrer">' + esc(card.primary.label) + ' ↗</a>' +
          card.extras.map(function (ex) {
            return (
              '<a class="ghost-btn btn-sm" href="' + esc(ex.url) + '" target="_blank" rel="noopener noreferrer">' +
              esc(ex.label) + (ex.externalSite ? '' : ' ↗') +
              '</a>'
            );
          }).join('') +
          '</div>' +
          '</div>' +
          '</article>'
        );
      }).join('') +
      '</div>';

    return (
      '<div class="hero">' +
      '<div>' +
      '<h1>Интерактивная карта сайта «Клубники»</h1>' +
      '<p>Выбирайте нужную страницу по внешнему виду и жмите кнопку — сразу откроется нужный документ или список в Sanity Studio.</p>' +
      '</div>' +
      '<div class="hero-controls">' +
      '<button type="button" class="ghost-btn btn-sm' + (state.livePreviews ? ' active' : '') + '" id="togglePreviewsBtn">' +
      (state.livePreviews ? '👁 Превью сайта: вкл' : '👁 Превью сайта: выкл') +
      '</button>' +
      '<button type="button" class="ghost-btn btn-sm" data-goto-tab="mcp">Настроить Любочку (MCP) →</button>' +
      '</div>' +
      '</div>' +
      quickHtml +
      renderScenariosHtml(false) +
      previewNoteHtml +
      cardsHtml
    );
  }

  function mountLivePreviews() {
    if (!state.livePreviews) return;
    var frames = document.querySelectorAll('.shot-frame[data-preview-url]');
    if (!frames.length) return;

    function attachIframe(frame) {
      if (frame.dataset.mounted === '1') return;
      frame.dataset.mounted = '1';
      var url = frame.getAttribute('data-preview-url');
      var skeletonMsg = frame.querySelector('.shot-skeleton span');
      var loaded = false;

      var iframe = document.createElement('iframe');
      iframe.className = 'shot-iframe';
      iframe.src = url;
      iframe.loading = 'lazy';
      iframe.tabIndex = -1;
      iframe.setAttribute('aria-hidden', 'true');
      iframe.title = 'Превью опубликованной страницы';

      var failTimer = setTimeout(function () {
        if (loaded) return;
        if (skeletonMsg) {
          skeletonMsg.textContent = 'Превью долго загружается или недоступно в окне — откройте страницу по ссылке «На сайте ↗»';
        }
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 12000);
      previewObservers.push(function () { clearTimeout(failTimer); });

      iframe.addEventListener('load', function () {
        loaded = true;
        clearTimeout(failTimer);
        iframe.classList.add('is-loaded');
      });

      iframe.addEventListener('error', function () {
        clearTimeout(failTimer);
        if (skeletonMsg) {
          skeletonMsg.textContent = 'Превью не загрузилось — откройте страницу по ссылке «На сайте ↗»';
        }
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      });

      var rafId = 0;
      function scheduleScale() {
        if (rafId) return;
        rafId = requestAnimationFrame(function () {
          rafId = 0;
          var w = frame.clientWidth || 320;
          iframe.style.transform = 'scale(' + (w / 1280) + ')';
        });
      }
      previewObservers.push(function () {
        if (rafId) cancelAnimationFrame(rafId);
      });

      frame.insertBefore(iframe, frame.querySelector('.shot-overlay'));
      scheduleScale();

      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(scheduleScale);
        ro.observe(frame);
        previewObservers.push(function () { ro.disconnect(); });
      } else {
        window.addEventListener('resize', scheduleScale);
        previewObservers.push(function () { window.removeEventListener('resize', scheduleScale); });
      }
    }

    if (typeof IntersectionObserver !== 'undefined') {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              attachIframe(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '180px 0px' }
      );
      frames.forEach(function (f) { io.observe(f); });
      previewObservers.push(function () { io.disconnect(); });
    } else {
      frames.forEach(attachIframe);
    }
  }

  /* ==================== VIEW 2: HOW SANITY WORKS ==================== */

  function renderSanityView() {
    return (
      '<div class="hero">' +
      '<div>' +
      '<h1>Как работает Sanity и как не сломать сайт</h1>' +
      '<p>Сайт «Клубника» собирается из двух частей. Шаблоны и оформление берутся из репозитория сайта, а тексты, фото и другие материалы — из Sanity.</p>' +
      '<p>Sanity Studio — единая база контента сайта. Важно различать два события: <strong>«Опубликовано в Sanity»</strong> и <strong>«Сайт обновился»</strong> — между ними проходит автоматическая сборка на Cloudflare Pages.</p>' +
      '</div>' +
      '<div class="hero-controls">' +
      '<a class="btn btn-sm" href="' + esc(D.CONFIG.studioUrl) + '" target="_blank" rel="noopener noreferrer">Открыть Sanity Studio ↗</a>' +
      '</div>' +
      '</div>' +

      '<div class="flow-grid">' +
      '<div class="flow-step">' +
      '<span class="step-num">1</span>' +
      '<h3>Черновик (Draft)</h3>' +
      '<p>Любая правка в Studio сохраняется автоматически как черновик (все неопубликованные правки собраны в папке <strong>«Черновики → Все черновики»</strong>). Черновик можно посмотреть во вкладке <strong>«Предпросмотр»</strong> (есть на синглтонах страниц, общих блоках и в коллекциях <code>release</code>, <code>songPage</code>, <code>news</code>).</p>' +
      '</div>' +
      '<div class="flow-step">' +
      '<span class="step-num">2</span>' +
      '<h3>Опубликовано в Sanity</h3>' +
      '<p>Когда всё проверено, нажмите кнопку <strong>Publish</strong>. Статус документа сменится на опубликованный — на этом этапе обновилась только база Sanity, но ещё не сам сайт.</p>' +
      '</div>' +
      '<div class="flow-step">' +
      '<span class="step-num">3</span>' +
      '<h3>Сборка и выкладка</h3>' +
      '<p>Публикация в Sanity запускает автоматическую сборку и выкладку обновлённого сайта на Cloudflare Pages. В верхней полоске Studio есть кнопки <strong>«Справка ↗»</strong> и <strong>«Открыть сайт ↗»</strong> (отдельного индикатора хода сборки в Studio нет).</p>' +
      '</div>' +
      '<div class="flow-step">' +
      '<span class="step-num">4</span>' +
      '<h3>Сайт обновился (проверка)</h3>' +
      '<p>Откройте нужную страницу на сайте, обновите её без кэша (Windows: <strong>Ctrl + Shift + R</strong>, Mac: <strong>Cmd + Shift + R</strong>, телефон: приватная вкладка) и глазами проверьте изменённое поле.</p>' +
      '</div>' +
      '</div>' +

      '<div class="callout is-ok">' +
      '<strong>Переключатель режима в правом верхнем углу Studio (Drafts / Published):</strong> ' +
      '<strong>Drafts</strong> (по умолчанию) — рабочий режим: видны черновики поверх опубликованных версий и работает папка «Черновики». ' +
      '<strong>Published</strong> — режим «как сейчас на сайте»: черновики скрыты, папка «Черновики» выглядит пустой, документы в этом режиме не редактируются. Для правки переключитесь на <strong>Drafts</strong>.' +
      '</div>' +

      '<div class="callout is-ok">' +
      '<strong>Не бойтесь ошибиться:</strong> в правом верхнем углу любого документа в Sanity Studio есть история изменений (<strong>Review changes / History</strong>). В ней видно, кто и когда менял каждое поле, и любую правку можно откатить назад. Если уже нажали <strong>Publish</strong> и на сайте оказалось не то, откройте History, верните нужную версию, снова нажмите <strong>Publish</strong> и после сборки проверьте страницу. Любочка публикацию и сайт сама не откатывает — она даст ссылку в Studio.' +
      '</div>' +

      '<h2 class="section-title">Пошаговые сценарии частых задач</h2>' +
      renderScenariosHtml(false) +

      '<h2 class="section-title">Что на сайте живёт вне Sanity</h2>' +
      '<div class="card">' +
      '<p class="muted">Не всё на сайте редактируется в Sanity Studio — часть данных обновляется через репозиторий сайта или отдельные сервисы:</p>' +
      '<ul>' +
      '<li><strong>Живой статус эфира («Сейчас в эфире», разовый анонс/отмена, ссылки на свежую запись):</strong> приходит с отдельного сервера и работает независимо от регулярного расписания в <code>blockLive</code>. В <code>blockLive</code> меняется только постоянный график по МСК.</li>' +
      '<li><strong>Альбомы сигн (/signs/) и цитаты зрителей на главной:</strong> сами фото/видео сигн и тексты цитат хранятся в файлах репозитория сайта, а в Sanity правятся только шапки и настройки показа.</li>' +
      '<li><strong>Архив исполнений (/streams/) и плейлисты (/video-player/):</strong> хранятся в файлах репозитория сайта (<code>performances.json</code> и <code>vk-performance-links.json</code>) и обновляются коммитом, а в Sanity (<code>streamsPage</code> и <code>videoPlayerPage</code>) меняются только шапки и SEO.</li>' +
      '<li><strong>Каталог роликов (/videos/) и просмотры:</strong> базовый список роликов подгружается из <code>shorts-data.js</code> (YouTube) и <code>vk-clips.json</code> (VK), а TikTok хранится только в Sanity; карточки <code>shortVideo</code> дополняют и переопределяют этот список. Счётчики просмотров обновляются динамически — вручную в Sanity цифры вбивать не нужно.</li>' +
      '</ul>' +
      '</div>' +

      '<h2 class="section-title">Как устроены блоки на страницах и база документов</h2>' +
      '<div class="grid-2">' +
      '<div class="card">' +
      '<h3>20 синглтонов (страницы, общие блоки и правила ИИ)</h3>' +
      '<p class="muted">14 настроек страниц + 6 общих блоков и настроек (<code>siteSettings</code>, <code>blockLive</code>, <code>blockPlatformLinks</code>, <code>blockTvCard</code>, <code>blockOriginalsCard</code>, <code>aiDesignManifesto</code>).</p>' +
      '<ul>' +
      '<li>У каждого такого документа строго один экземпляр на весь сайт — их <strong>нельзя удалять и дублировать</strong>.</li>' +
      '<li>На каждой странице во вкладке <strong>«Общие блоки»</strong> есть 4 сквозных тумблера: <strong>Анонс премьеры</strong>, <strong>Панель эфиров</strong>, <strong>Ссылки перед подвалом</strong> и <strong>Плавающая кнопка «Доброе слово»</strong>.</li>' +
      '<li>Там же на внутренних страницах в разделе <strong>«Подключаемые модули»</strong> можно добавить карточки «ТВ-эфир» и «Блок авторских песен» (на главной их порядок задаётся во вкладке «Секции главной»).</li>' +
      '</ul>' +
      '<div class="card-actions">' +
      '<button type="button" class="ghost-btn btn-sm" data-goto-docs="page">Посмотреть 14 страниц →</button>' +
      '<button type="button" class="ghost-btn btn-sm" data-goto-docs="block">Посмотреть 6 блоков →</button>' +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<h3>6 коллекций (списки карточек)</h3>' +
      '<p class="muted">Списки однотипных записей, которые можно свободно добавлять, редактировать и скрывать. Для <code>release</code>, <code>songPage</code> и <code>news</code> в Studio тоже есть вкладка «Предпросмотр».</p>' +
      '<ul>' +
      '<li><code>release</code> — авторские песни Ники (обложка, аудио, текст, площадки, премьера и конструктор оформления <code>songDesign</code>).</li>' +
      '<li><code>shortVideo</code> — короткие ролики YouTube Shorts, VK Клипы и TikTok (в карточке есть кнопка <strong>«Создать страницу песни»</strong>).</li>' +
      '<li><code>songPage</code> — SEO-страницы переводов и каверов (плюс сдержанное журнальное оформление <code>songDesign</code>).</li>' +
      '<li><code>news</code> — новости сайта, ВК, Telegram и YouTube.</li>' +
      '<li><code>repertoireArtist</code> — исполнители и их песни для заказа.</li>' +
      '<li><code>streamMoment</code> — весёлые и трогательные моменты эфиров.</li>' +
      '</ul>' +
      '<div class="card-actions">' +
      '<button type="button" class="ghost-btn btn-sm" data-goto-docs="collection">Все 6 коллекций →</button>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<h2 class="section-title">Важные правила, которые экономят время</h2>' +
      '<div class="grid-2">' +
      '<div class="card">' +
      '<h3>1. Двойной выключатель баннера премьеры</h3>' +
      '<p>Баннер премьеры показывается на странице только тогда, когда включены <strong>оба</strong> переключателя: глобальный рубильник <code>showPremiereGlobally</code> в «Общих настройках сайта» и галочка «Анонс премьеры» во вкладке «Общие блоки» самой страницы.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h3>2. Максимум одна активная премьера</h3>' +
      '<p>В «Списке авторских» (<code>release</code>) одновременно может быть активна <strong>максимум одна</strong> премьера (<code>isFeatured</code>) — но может не быть ни одной. Перед включением новой сначала снимите отметку с прежней песни и опубликуйте её.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h3>3. Запрещённые короткие ссылки (shortSlug)</h3>' +
      '<p>Для авторской песни можно задать короткий адрес (например <code>/okayannaya/</code>), но нельзя использовать системные имена разделов: <code>about</code>, <code>data</code>, <code>moments</code>, <code>news</code>, <code>originals</code>, <code>release</code>, <code>signs</code>, <code>songs</code>, <code>streams</code>, <code>support</code>, <code>videos</code>, <code>video-player</code>, <code>music</code>, <code>index</code>, <code>404</code>.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h3>4. Репертуар без дублей</h3>' +
      '<p>В <code>repertoireArtist</code> действует правило <strong>1 карточка = 1 исполнитель</strong>. Прежде чем создавать нового исполнителя, проверьте поиском вверху списка, нет ли его уже в базе (с учётом «е/ё»). Авторские песни добавляются в <code>release</code> (с флагом <code>availableForOrder</code>), а не сюда.</p>' +
      '</div>' +
      '</div>' +

      '<div class="callout is-warn">' +
      '<strong>Если правка не появилась на сайте — проверьте по шагам:</strong>' +
      '<ol style="margin:8px 0 0;padding-left:20px">' +
      '<li><strong>Режим сверху и статус документа:</strong> убедитесь, что в Studio выбран <strong>Drafts</strong>, нажата кнопка <strong>Publish</strong> и документа нет в папке <strong>«Черновики → Все черновики»</strong>.</li>' +
      '<li><strong>Условия показа:</strong> включены ли нужные галочки (например, <code>showPremiereGlobally</code> в <code>siteSettings</code> и блок на самой странице, либо флаг <code>hidden</code> не включён у ролика/момента).</li>' +
      '<li><strong>Кэш браузера:</strong> подождите немного, пока завершится сборка, затем на Windows нажмите <strong>Ctrl + Shift + R</strong>, на Mac — <strong>Cmd + Shift + R</strong>, а на телефоне откройте страницу в приватной вкладке (инкогнито).</li>' +
      '<li><strong>Если прошло несколько минут, а правки всё нет:</strong> напишите администратору — он проверит статус сборки сайта.</li>' +
      '</ol>' +
      '</div>'
    );
  }

  /* ==================== VIEW 3: ALL DOCUMENTS ==================== */

  function renderDocsView() {
    var counts = {
      all: D.DOCUMENTS.length,
      page: D.DOCUMENTS.filter(function (d) { return d.group === 'page'; }).length,
      block: D.DOCUMENTS.filter(function (d) { return d.group === 'block'; }).length,
      collection: D.DOCUMENTS.filter(function (d) { return d.group === 'collection'; }).length,
    };

    var filters = [
      { id: 'all', label: 'Все (' + counts.all + ')' },
      { id: 'page', label: 'Страницы (' + counts.page + ')' },
      { id: 'block', label: 'Общие блоки и настройки (' + counts.block + ')' },
      { id: 'collection', label: 'Коллекции (' + counts.collection + ')' },
    ];

    var list = D.DOCUMENTS.filter(function (d) {
      return state.docGroup === 'all' || d.group === state.docGroup;
    });

    var groupLabels = { page: 'Страница · синглтон', block: 'Блок / настройки · синглтон', collection: 'Коллекция · список' };
    var groupClass = { page: 'is-page', block: 'is-block', collection: 'is-collection' };

    return (
      '<div class="hero">' +
      '<div>' +
      '<h1>Полный справочник документов Sanity</h1>' +
      '<p>Все 20 синглтонов и 6 коллекций датасета <code>' + esc(D.CONFIG.projectId) + ' / ' + esc(D.CONFIG.dataset) + '</code> с точным расположением в меню Sanity Studio.</p>' +
      '</div>' +
      '</div>' +

      '<div class="filter-bar" role="group" aria-label="Фильтр типов документов">' +
      filters.map(function (f) {
        var active = state.docGroup === f.id;
        return (
          '<button type="button" class="ghost-btn btn-sm' + (active ? ' active' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '" data-doc-filter="' + esc(f.id) + '">' +
          esc(f.label) +
          '</button>'
        );
      }).join('') +
      '</div>' +

      '<div class="docs-grid">' +
      list.map(function (doc) {
        var isHl = state.highlightDocId === doc.id;
        return (
          '<article class="doc-card' + (isHl ? ' is-highlight' : '') + '" id="doc-' + esc(doc.id) + '">' +
          '<div class="doc-top">' +
          '<h3>' + esc(doc.title) + '</h3>' +
          '<span class="pill ' + groupClass[doc.group] + '">' + groupLabels[doc.group] + '</span>' +
          '</div>' +
          '<div class="doc-meta">' +
          '<code>' + esc(doc.id) + '</code>' +
          '<span>· ' + esc(doc.sitePath) + '</span>' +
          '</div>' +
          '<p class="studio-path"><strong>Путь в Studio:</strong> ' + esc(doc.studioPath) + '</p>' +
          '<p class="doc-desc">' + esc(doc.desc) + '</p>' +
          (doc.gotcha ? '<p class="doc-gotcha"><strong>Важно:</strong> ' + esc(doc.gotcha) + '</p>' : '') +
          '<div class="doc-foot">' +
          '<a class="btn btn-sm" href="' + esc(doc.url) + '" target="_blank" rel="noopener noreferrer">Открыть в Studio ↗</a>' +
          '<button type="button" class="ghost-btn btn-sm" data-copy-id="' + esc(doc.id) + '">Скопировать ID</button>' +
          '</div>' +
          '</article>'
        );
      }).join('') +
      '</div>'
    );
  }

  /* ==================== VIEW 4: LUBOCHKA, MCP & SKILL ==================== */

  function renderMcpView() {
    var activeClient =
      D.MCP_CLIENTS.find(function (c) { return c.id === state.mcpClient; }) || D.MCP_CLIENTS[0];

    return (
      '<div class="hero">' +
      '<div>' +
      '<h1>Любочка, Sanity MCP и командный навык</h1>' +
      '<p>Как подключить Любочку (ChatGPT) или другой ИИ к базе сайта в Sanity: чтобы она сама проверяла страницы, искала дубли и помогала собирать черновики.</p>' +
      '</div>' +
      '</div>' +

      '<h2 class="section-title" style="margin-top:4px">Зачем нужен MCP и чем он отличается от навыка?</h2>' +
      '<div class="grid-3">' +
      '<div class="card">' +
      '<h3>Обычный чат (без MCP)</h3>' +
      '<p class="muted">Любочка не видит базу сайта — приходится копировать тексты руками. Она не знает, какие песни уже есть в репертуаре и что сейчас опубликовано.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h3>Sanity MCP (доступ и права)</h3>' +
      '<p class="muted">Даёт Любочке подключение к Sanity под вашим аккаунтом. Именно <strong>роль в Sanity</strong> технически определяет, может ли она только читать, править черновики или публиковать.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h3>Командный навык (правила)</h3>' +
      '<p class="muted">Задаёт правила поведения: наш ID проекта, белый список инструментов, карту 26 документов, проверки дублей и валидацию черновика, сводку <strong>«Было → Стало»</strong> и ссылку в Studio.</p>' +
      '</div>' +
      '</div>' +

      '<h2 class="section-title">Шаг 1. Доступ и роль в Sanity (делается один раз)</h2>' +
      '<div class="card">' +
      '<p>При подключении MCP действуют ровно те права, которые назначены вашему аккаунту в проекте <code>' + esc(D.CONFIG.projectId) + '</code> (датасет <code>' + esc(D.CONFIG.dataset) + '</code>). Навык задаёт правила работы, а реальные границы доступа контролирует сам Sanity:</p>' +
      '<div class="roles-table-wrap">' +
      '<table class="roles-table">' +
      '<thead><tr><th>Роль в Sanity</th><th>Что сможет делать Любочка</th><th>Кому подходит</th></tr></thead>' +
      '<tbody>' +
      '<tr><td><code>Viewer</code></td><td>Только чтение: проверять тексты, искать опечатки, сверять репертуар и черновики. Записать ничего не сможет.</td><td>Безопасный старт, если нужны только советы и аудит.</td></tr>' +
      '<tr><td><code>Contributor</code></td><td>Чтение и работа с <strong>черновиками</strong> без права нажимать Publish (если роль доступна на текущем тарифе проекта).</td><td>Оптимальный режим для ИИ-помощника с черновиками.</td></tr>' +
      '<tr><td><code>Editor</code></td><td>Полное редактирование и публикация. В этом режиме особенно важно держать включённым командный навык, чтобы ИИ не публиковал сам.</td><td>Модератору для ручной работы в Sanity Studio и публикации.</td></tr>' +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '<ol>' +
      '<li>Примите приглашение от администратора на почту и один раз войдите в <a href="' + esc(D.CONFIG.studioUrl) + '" target="_blank" rel="noopener noreferrer">Sanity Studio ↗</a>.</li>' +
      '<li>Запомните способ входа (Google, GitHub или email) — именно им нужно будет авторизоваться на шаге 2.</li>' +
      '</ol>' +
      '</div>' +

      '<h2 class="section-title">Шаг 2. Подключить Sanity MCP</h2>' +
      '<div class="card">' +
      '<p class="verified-note">Инструкции подключения проверены: <strong>' + esc(D.CONFIG.verifiedMonth) + '</strong>. Названия пунктов в меню ChatGPT, Claude и Gemini со временем могут немного меняться.</p>' +
      '<div class="client-tabs" role="group" aria-label="Выбор ИИ-клиента">' +
      D.MCP_CLIENTS.map(function (c) {
        var active = c.id === activeClient.id;
        return (
          '<button type="button" aria-pressed="' + (active ? 'true' : 'false') + '"' +
          ' class="ghost-btn btn-sm' + (active ? ' active' : '') + '" data-mcp-client="' + esc(c.id) + '">' +
          esc(c.label) +
          '</button>'
        );
      }).join('') +
      '</div>' +

      '<ol>' +
      activeClient.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') +
      '</ol>' +

      (activeClient.manualSteps
        ? '<details class="manual-spoiler">' +
          '<summary>' + esc(activeClient.manualTitle) + '</summary>' +
          '<div class="manual-spoiler-body">' +
          '<p class="muted" style="margin-top:10px">' + esc(activeClient.manualNote) + '</p>' +
          '<div class="copy-bar">' +
          '<code>' + esc(D.CONFIG.mcpUrl) + '</code>' +
          '<button type="button" class="btn btn-sm" id="copyMcpUrlBtn">Скопировать адрес MCP</button>' +
          '</div>' +
          '<ol>' +
          activeClient.manualSteps.map(function (s) { return '<li>' + s + '</li>'; }).join('') +
          '</ol>' +
          '</div>' +
          '</details>'
        : '<div class="copy-bar">' +
          '<code>' + esc(D.CONFIG.mcpUrl) + '</code>' +
          '<button type="button" class="btn btn-sm" id="copyMcpUrlBtn">Скопировать адрес MCP</button>' +
          '</div>') +

      (activeClient.tip ? '<div class="callout is-ok" style="margin-bottom:0">' + activeClient.tip + '</div>' : '') +
      (activeClient.code
        ? '<pre class="code-block">' + esc(activeClient.code) + '</pre>' +
          '<div class="card-actions"><button type="button" class="ghost-btn btn-sm" id="copyClientCodeBtn">Скопировать JSON-конфиг</button></div>'
        : '') +
      '</div>' +

      '<h2 class="section-title">Шаг 3. Установить командный навык для Любочки</h2>' +
      '<div class="card">' +
      '<p><strong>Зачем нужен навык:</strong> Sanity MCP сам по себе не знает наш <code>projectId</code> (<code>' + esc(D.CONFIG.projectId) + '</code>), структуру 26 документов, белый список разрешённых действий, работу с ревизиями, правила оформления песен и тон «Клубничной семьи». Навык задаёт эти правила поведения и при этом сохраняет привычный живой стиль общения Любочки. Публикация по этому навыку всегда остаётся за человеком в Sanity Studio.</p>' +
      '<div class="card-actions" style="align-items:center">' +
      '<button type="button" class="btn btn-lg" id="copySkillBtn">📋 Скопировать навык для Любочки</button>' +
      '<a class="ghost-btn" href="' + esc(D.CONFIG.skillFileUrl) + '" download="clubnika-lubochka-skill.md">⬇ Скачать файлом (.md)</a>' +
      '<span class="pill" id="skillMeta">Версия ' + esc(D.CONFIG.skillVersion) + '</span>' +
      '</div>' +
      '<p class="muted" style="margin-top:11px;font-size:13px">Куда вставить в ChatGPT: откройте проект <strong>«Сайт Клубники»</strong> (или настройки Custom GPT Любочки) → <strong>Инструкции</strong> → вставьте скопированный текст и сохраните. В Claude и Gemini вставьте тот же текст в инструкции проекта, Gem или в начало чата.</p>' +
      '<p class="muted" style="margin-top:8px;font-size:13px">Если навык уже стоит в чате, откройте свою копию и сверьте строку <strong>Версия:</strong> с версией на этой странице. Если номера различаются, скопируйте навык заново и замените старый текст целиком.</p>' +
      '<details class="skill-preview">' +
      '<summary>Посмотреть полный текст навыка (lubochka-skill.md)</summary>' +
      '<pre id="skillPreviewPre"></pre>' +
      '</details>' +
      '</div>' +

      '<h2 class="section-title">Шаг 4. Проверить подключение одним запросом</h2>' +
      '<div class="card">' +
      '<p>Отправьте Любочке этот короткий проверочный запрос (строго чтение). Ответ легко сверить за 5 секунд в Sanity Studio в разделе <strong>Новости → Список новостей</strong>:</p>' +
      '<div class="prompt-card">' +
      '<p class="prompt-quote">«' + esc(D.TEST_PROMPT) + '»</p>' +
      '<div class="card-actions" style="margin-top:0">' +
      '<button type="button" class="btn btn-sm" id="copyTestPromptBtn">Скопировать тестовый запрос</button>' +
      '<a class="ghost-btn btn-sm" href="' + esc(D.openStructure('newsGroup;newsList')) + '" target="_blank" rel="noopener noreferrer">Сверить в Studio ↗</a>' +
      '</div>' +
      '</div>' +

      '<h3 style="margin-top:18px">О чём можно просить Любочку каждый день</h3>' +
      '<div class="examples-list">' +
      D.EXAMPLE_PROMPTS.map(function (ex, idx) {
        return (
          '<div class="prompt-card">' +
          '<strong style="font-size:13.5px">' + esc(ex.title) + '</strong>' +
          '<p class="prompt-quote">«' + esc(ex.text) + '»</p>' +
          '<div><button type="button" class="ghost-btn btn-sm" data-copy-example="' + idx + '">Скопировать</button></div>' +
          '</div>'
        );
      }).join('') +
      '</div>' +
      '</div>'
    );
  }

  /* ==================== RENDER CONTROLLER ==================== */

  function renderView() {
    cleanupPreviewObservers();
    var root = document.getElementById('viewRoot');
    if (!root) return;
    root.setAttribute('aria-labelledby', 'tab-' + state.tab);

    if (state.tab === 'map') {
      root.innerHTML = renderMapView();
      mountLivePreviews();
    } else if (state.tab === 'sanity') {
      root.innerHTML = renderSanityView();
    } else if (state.tab === 'docs') {
      root.innerHTML = renderDocsView();
      if (state.highlightDocId) {
        var target = document.getElementById('doc-' + state.highlightDocId);
        if (target) {
          setTimeout(function () {
            target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          }, 50);
        }
      }
    } else if (state.tab === 'mcp') {
      root.innerHTML = renderMcpView();
      updateSkillDom();
      if (state.skillStatus !== 'ready') {
        loadSkillText();
      }
    }
  }

  /* ==================== EVENTS & INIT ==================== */

  function init() {
    var studioTop = document.getElementById('studioTopLink');
    var siteTop = document.getElementById('siteTopLink');
    var footerProject = document.getElementById('footerProject');
    var overrideBanner = document.getElementById('siteOverrideBanner');

    if (studioTop) studioTop.href = D.CONFIG.studioUrl + '/';
    if (siteTop) siteTop.href = D.CONFIG.siteUrl + '/';
    if (footerProject) footerProject.textContent = D.CONFIG.projectId + ' / ' + D.CONFIG.dataset;

    if (overrideBanner && D.CONFIG.isCustomSite) {
      overrideBanner.innerHTML =
        '<span>Превью и ссылки сайта переключены через <code>?site=</code> на <code>' + esc(D.CONFIG.siteUrl) + '</code></span>' +
        '<a class="ghost-btn btn-sm" href="' + esc(location.pathname + location.hash) + '">Вернуть основной сайт</a>';
      overrideBanner.classList.remove('hidden');
    }

    updateThemeButton();
    loadSkillText();
    renderTabs();
    renderView();

    var themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    var brandLink = document.getElementById('brandHomeLink');
    if (brandLink) {
      brandLink.addEventListener('click', function (e) {
        e.preventDefault();
        selectTab('map');
      });
    }

    var tablist = document.getElementById('mainTabs');
    if (tablist) {
      tablist.addEventListener('keydown', function (e) {
        var keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
        if (keys.indexOf(e.key) === -1) return;
        e.preventDefault();
        var ids = D.TABS.map(function (t) { return t.id; });
        var idx = ids.indexOf(state.tab);
        var nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % ids.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + ids.length) % ids.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = ids.length - 1;
        selectTab(ids[nextIdx], { focusTab: true, scrollTop: false });
      });
    }

    var searchInput = document.getElementById('globalSearch');
    var searchClear = document.getElementById('searchClearBtn');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(searchTimer);
        var val = searchInput.value;
        if (!val.trim()) {
          renderSearchResults('');
          return;
        }
        searchTimer = setTimeout(function () {
          renderSearchResults(val);
        }, 140);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          clearTimeout(searchTimer);
          searchInput.value = '';
          renderSearchResults('');
        }
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        clearTimeout(searchTimer);
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        renderSearchResults('');
      });
    }

    document.addEventListener('click', function (e) {
      var tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        selectTab(tabBtn.getAttribute('data-tab'));
        return;
      }

      var gotoTab = e.target.closest('[data-goto-tab]');
      if (gotoTab) {
        selectTab(gotoTab.getAttribute('data-goto-tab'));
        return;
      }

      var gotoDocs = e.target.closest('[data-goto-docs]');
      if (gotoDocs) {
        state.docGroup = gotoDocs.getAttribute('data-goto-docs');
        selectTab('docs');
        return;
      }

      var jumpDoc = e.target.closest('[data-jump-doc]');
      if (jumpDoc) {
        var docId = jumpDoc.getAttribute('data-jump-doc');
        state.docGroup = 'all';
        if (searchInput) searchInput.value = '';
        renderSearchResults('');
        selectTab('docs', { highlightDocId: docId, scrollTop: false });
        return;
      }

      if (e.target.closest('#closeSearchHitsBtn')) {
        if (searchInput) searchInput.value = '';
        renderSearchResults('');
        return;
      }

      if (e.target.closest('#togglePreviewsBtn')) {
        state.livePreviews = !state.livePreviews;
        saveBool('clubnika-guide:live-previews', state.livePreviews);
        renderView();
        showToast(state.livePreviews ? 'Превью сайта включены' : 'Превью сайта отключены');
        return;
      }

      var docFilter = e.target.closest('[data-doc-filter]');
      if (docFilter) {
        state.docGroup = docFilter.getAttribute('data-doc-filter');
        state.highlightDocId = '';
        renderView();
        return;
      }

      var copyIdBtn = e.target.closest('[data-copy-id]');
      if (copyIdBtn) {
        var id = copyIdBtn.getAttribute('data-copy-id');
        copyText(id, 'ID «' + id + '» скопирован');
        return;
      }

      var mcpClientBtn = e.target.closest('[data-mcp-client]');
      if (mcpClientBtn) {
        state.mcpClient = mcpClientBtn.getAttribute('data-mcp-client');
        renderView();
        return;
      }

      if (e.target.closest('#copyMcpUrlBtn')) {
        copyText(D.CONFIG.mcpUrl, 'Адрес Sanity MCP скопирован');
        return;
      }

      if (e.target.closest('#copyClientCodeBtn')) {
        var client = D.MCP_CLIENTS.find(function (c) { return c.id === state.mcpClient; });
        if (client && client.code) {
          copyText(client.code, 'JSON-конфиг скопирован');
        }
        return;
      }

      if (e.target.closest('#copySkillBtn')) {
        if (state.skillStatus === 'ready' && state.skillText) {
          copyText(state.skillText, 'Навык для Любочки скопирован!');
        } else {
          loadSkillText().then(function (txt) {
            if (txt) copyText(txt, 'Навык для Любочки скопирован!');
            else showToast('Не удалось загрузить lubochka-skill.md — скачайте файл кнопкой рядом');
          });
        }
        return;
      }

      if (e.target.closest('#copyTestPromptBtn')) {
        copyText(D.TEST_PROMPT, 'Тестовый запрос скопирован');
        return;
      }

      var exBtn = e.target.closest('[data-copy-example]');
      if (exBtn) {
        var idx = Number(exBtn.getAttribute('data-copy-example'));
        var item = D.EXAMPLE_PROMPTS[idx];
        if (item) copyText(item.text, 'Пример запроса скопирован');
      }
    });

    window.addEventListener('hashchange', function () {
      var next = resolveTabFromHash();
      if (next !== state.tab) {
        selectTab(next, { skipHash: true, scrollTop: false });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
