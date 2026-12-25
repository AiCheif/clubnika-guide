(function () {
  var P = 'https:/' + '/';
  var DEFAULT_SITE_URL = P + 'clubnika.pages.dev';
  var STUDIO_URL = P + 'clubnika.sanity.studio';
  var MCP_URL = P + 'mcp.sanity.io';
  var MANAGE_URL = P + 'www.sanity.io/manage';

  function resolveSiteUrl(fallback) {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      var raw = (sp.get('site') || '').trim();
      if (raw) {
        var parsed = new URL(raw);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin + parsed.pathname.replace(/\/+$/, '');
        }
      }
    } catch (e) {}
    return fallback;
  }

  var SITE_URL = resolveSiteUrl(DEFAULT_SITE_URL);

  function editSingleton(id) {
    return STUDIO_URL + '/intent/edit/id=' + encodeURIComponent(id) + ';type=' + encodeURIComponent(id);
  }

  function openStructure(path) {
    return STUDIO_URL + '/structure/' + path;
  }

  var CONFIG = {
    targetMode: 'studio',
    projectId: 'xee3vn34',
    dataset: 'production',
    defaultSiteUrl: DEFAULT_SITE_URL,
    siteUrl: SITE_URL,
    isCustomSite: SITE_URL !== DEFAULT_SITE_URL,
    studioUrl: STUDIO_URL,
    mcpUrl: MCP_URL,
    manageUrl: MANAGE_URL,
    verifiedMonth: 'декабрь 2026',
    skillFileUrl: 'lubochka-skill.md',
    skillVersion: '2026-12-25.1',
  };

  var TABS = [
    { id: 'map', icon: '🗺', label: 'Карта сайта' },
    { id: 'sanity', icon: '🗂', label: 'Как работает Sanity' },
    { id: 'docs', icon: '📚', label: 'Все документы', badge: '26' },
    { id: 'mcp', icon: '✨', label: 'Любочка, MCP и навык' },
  ];

  var QUICK_TASKS = [
    {
      label: 'Поменять цены заказа песен',
      docId: 'songsPage',
      url: editSingleton('songsPage'),
      hint: 'Репертуар → Каталог репертуара (songsPage)',
    },
    {
      label: 'Добавить песню в репертуар',
      docId: 'repertoireArtist',
      url: openStructure('repertoireGroup;repertoireList'),
      hint: 'Репертуар → Список репертуара (repertoireArtist)',
    },
    {
      label: 'Сменить или выключить премьеру',
      docId: 'release',
      url: openStructure('originalsGroup;originalsList'),
      hint: 'Авторские → Список авторских (release, флаг isFeatured)',
    },
    {
      label: 'Выключить баннер премьеры везде',
      docId: 'siteSettings',
      url: editSingleton('siteSettings'),
      hint: 'Общие настройки сайта (showPremiereGlobally)',
    },
    {
      label: 'Поправить расписание эфиров',
      docId: 'blockLive',
      url: editSingleton('blockLive'),
      hint: 'Общие блоки → Панель эфиров (blockLive)',
    },
    {
      label: 'Загрузить фото в галерею «Обо мне»',
      docId: 'aboutPage',
      url: editSingleton('aboutPage'),
      hint: 'Основные страницы → Страница «Обо мне» → вкладка Фотографии',
    },
    {
      label: 'Добавить новость со скриншотом',
      docId: 'news',
      url: openStructure('newsGroup;newsList'),
      hint: 'Новости → Список новостей (news)',
    },
    {
      label: 'Добавить или скрыть ролик (YT / VK / TikTok)',
      docId: 'shortVideo',
      url: openStructure('shortsGroup;shortsList'),
      hint: 'Ролики → Список роликов (Все) (shortVideo)',
    },
    {
      label: 'Поменять ссылки перед подвалом',
      docId: 'blockPlatformLinks',
      url: editSingleton('blockPlatformLinks'),
      hint: 'Общие блоки → Ссылки перед подвалом (blockPlatformLinks)',
    },
    {
      label: 'Поменять меню, подвал или темы',
      docId: 'siteSettings',
      url: editSingleton('siteSettings'),
      hint: 'Общие настройки сайта (siteSettings)',
    },
  ];

  var SCENARIOS = [
    {
      id: 'add-news',
      title: 'Сценарий 1: Добавить новость',
      subtitle: 'Новости → Список новостей (news)',
      steps: [
        'Откройте в Studio <strong>Новости → Список новостей</strong> и нажмите иконку создания новой записи (карандаш сверху списка).',
        'Выберите <strong>Площадку</strong> (<code>ВКонтакте</code>, <code>Сайт</code>, <code>Telegram</code> или <code>YouTube</code>) и проверьте <strong>Дату публикации</strong>.',
        'Заполните <strong>Заголовок</strong>, <strong>Текст</strong> и при необходимости прикрепите <strong>Фото / скриншот</strong> и <strong>Ссылку на оригинал</strong>. Текст кнопки можно оставить пустым — он подставится сам.',
        'До нажатия <strong>Publish</strong> убедитесь, что заполнено хотя бы одно из полей: заголовок, текст или картинка. Если добавляете ссылку — лучше указывать полный адрес с <code>https://</code>.',
        'Нажмите <strong>Publish</strong>, дождитесь завершения сборки сайта и откройте страницу <code>/news/</code> (на ПК обновите без кэша: <code>Ctrl + Shift + R</code> / на Mac <code>Cmd + Shift + R</code>, на телефоне — откройте в приватной вкладке), чтобы сверить карточку.',
      ],
      resultNote: 'Где проверять на сайте: страница /news/ — новая запись появится наверху ленты по дате.',
      studioUrl: openStructure('newsGroup;newsList'),
      siteUrl: SITE_URL + '/news/',
      siteLabel: 'Открыть /news/ ↗',
    },
    {
      id: 'add-repertoire',
      title: 'Сценарий 2: Добавить песню в репертуар',
      subtitle: 'Репертуар → Список репертуара (repertoireArtist)',
      steps: [
        'Откройте <strong>Репертуар → Список репертуара</strong> и сначала введите имя исполнителя в поиск (проверьте варианты с «е/ё»).',
        'Если исполнитель уже есть — откройте его карточку. Новую карточку создавайте только если исполнителя точно нет в списке (авторские песни Ники сюда не добавляются — они попадают на <code>/songs/</code> автоматически из <code>release</code> через флаг <code>availableForOrder</code>).',
        'В списке песен убедитесь, что этой песни ещё нет, нажмите <strong>Add item</strong> и введите точное название. Для нового исполнителя также выберите категорию (обычная, народные или из кино).',
        'До публикации проверьте отсутствие дублей и опечаток, затем нажмите <strong>Publish</strong>.',
        'После завершения сборки откройте <code>/songs/</code>, введите название песни в поиск на странице и проверьте, что она находится под нужным исполнителем.',
      ],
      resultNote: 'Где проверять на сайте: страница /songs/ (поиск по репертуару и фильтр категории).',
      studioUrl: openStructure('repertoireGroup;repertoireList'),
      siteUrl: SITE_URL + '/songs/',
      siteLabel: 'Открыть /songs/ ↗',
    },
    {
      id: 'switch-premiere',
      title: 'Сценарий 3: Сменить или выключить премьеру',
      subtitle: 'Авторские → Список авторских (release)',
      steps: [
        'Откройте <strong>Авторские → Список авторских</strong> — активная премьера обычно находится в самом верху списка.',
        'Если сейчас уже есть другая премьера, сначала откройте <strong>прежнюю</strong> песню, снимите галочку <strong>«Текущая премьера сайта»</strong> (<code>isFeatured</code>) и нажмите <strong>Publish</strong> (если активной премьеры больше не нужно — на этом можно остановиться).',
        'Откройте <strong>новую</strong> песню (или создайте её), включите <code>isFeatured</code>, проверьте <code>slug</code>, <code>shortSlug</code> (не должен совпадать с системными путями сайта), обложку, дату и ссылки площадок / пресейва, затем нажмите <strong>Publish</strong>.',
        'Проверьте двойной выключатель баннера: в <strong>Общих настройках сайта</strong> (<code>siteSettings</code>) должен быть включён <code>showPremiereGlobally</code>, а на <strong>Главной</strong> (<code>homePage</code> → вкладка «Общие блоки») — галочка «Анонс премьеры».',
        'После завершения сборки откройте главную <code>/</code> (на ПК: <code>Ctrl + Shift + R</code> / на Mac: <code>Cmd + Shift + R</code>, на телефоне — в приватной вкладке), проверьте баннер премьеры и переход по нему на страницу <code>/originals/&lt;slug&gt;/</code> (служебный адрес <code>/release/</code> также перенаправляет на текущую премьеру).',
      ],
      resultNote: 'Одновременно может быть активна максимум одна премьера (но может не быть ни одной — тогда баннер и пункт премьеры скрываются).',
      studioUrl: openStructure('originalsGroup;originalsList'),
      extraStudioUrl: editSingleton('siteSettings'),
      extraStudioLabel: 'Рубильник в siteSettings ↗',
      siteUrl: SITE_URL + '/',
      siteLabel: 'Проверить главную ↗',
    },
  ];

  var SITE_CARDS = [
    {
      id: 'home',
      icon: '🏠',
      title: 'Главная страница',
      path: '/',
      summary: 'Приветствие, фото Ники, счётчики «Ника в цифрах», порядок секций, карусель роликов и блок сигн.',
      studioPath: 'Основные страницы → Главная страница',
      primary: { label: 'Главная (homePage)', url: editSingleton('homePage') },
      extras: [
        { label: 'Панель эфиров', url: editSingleton('blockLive') },
        { label: 'ТВ-эфир', url: editSingleton('blockTvCard') },
        { label: 'Блок авторских', url: editSingleton('blockOriginalsCard') },
        { label: 'Ссылки перед подвалом', url: editSingleton('blockPlatformLinks') },
      ],
      keywords: 'главная приветствие фото счётчики секции карусель отзывы цитаты homePage',
    },
    {
      id: 'originals',
      icon: '🎤',
      title: 'Авторские песни и премьера',
      path: '/originals/',
      summary: 'Каталог авторских песен Ники, отдельные страницы песен (/originals/<slug>/) с текстом и индивидуальным оформлением songDesign, страницы роликов челленджа (/originals/<slug>/clips/, пока showFanClips не выключен явно и у песни есть страница) и выбор активной премьеры.',
      studioPath: 'Авторские → Каталог / Страница / Список авторских',
      primary: { label: 'Список авторских (release)', url: openStructure('originalsGroup;originalsList') },
      extras: [
        { label: 'Каталог (originalsPage)', url: editSingleton('originalsPage') },
        { label: 'Шаблон песни и роликов (/originals/<slug>/clips/)', url: editSingleton('originalSongPage') },
        { label: 'Скрытые из каталога', url: openStructure('originalsGroup;originalsHiddenList') },
      ],
      keywords: 'авторские песни релизы премьера обложка аудио текст lyrics пресейв bandlink boosty сниппеты клипы челлендж скрытые дизайн оформление songDesign release originalsPage originalSongPage',
    },
    {
      id: 'videos',
      icon: '🎬',
      title: 'Мои видео (Ролики)',
      path: '/videos/',
      summary: 'Каталог коротких видео YouTube Shorts, VK Клипов и TikTok: названия, категории, даты, скрытие роликов, фильтры и вид переключателя площадок. Базовый список приходит из файлов сайта, а карточки shortVideo его дополняют и переопределяют.',
      studioPath: 'Ролики → Каталог роликов / Список роликов (Все)',
      primary: { label: 'Список роликов (Все)', url: openStructure('shortsGroup;shortsList') },
      extras: [
        { label: 'Настройки каталога', url: editSingleton('videosPage') },
        { label: 'YouTube', url: openStructure('shortsGroup;shortsYoutubeList') },
        { label: 'VK', url: openStructure('shortsGroup;shortsVkList') },
        { label: 'TikTok', url: openStructure('shortsGroup;shortsTiktokList') },
        { label: 'Скрытые ролики', url: openStructure('shortsGroup;shortsHiddenList') },
      ],
      keywords: 'видео шортсы ролики youtube shorts vk клипы tiktok скрыть скрытые shortVideo videosPage',
    },
    {
      id: 'music',
      icon: '📄',
      title: 'Посадочные SEO-страницы песен',
      path: '/music/cause-you-are-young/',
      summary: 'Отдельные страницы переводов и каверов для поиска: плеер (YouTube/VK/TikTok), факты, статья, отзывы, FAQ, журнальное оформление songDesign и флаг индексации. Создать черновик можно также кнопкой «Создать страницу песни» в карточке ролика.',
      studioPath: 'Посадочные → Шаблон посадочной / Список посадочных',
      primary: { label: 'Список посадочных (songPage)', url: openStructure('landingsGroup;landingsList') },
      extras: [
        { label: 'Общий шаблон (songPageTemplate)', url: editSingleton('songPageTemplate') },
        { label: 'Без индексации', url: openStructure('landingsGroup;landingsNoindexList') },
      ],
      keywords: 'посадочные seo страницы переводы каверы индексация index noindex без индексации faq отзывы оформление дизайн songDesign songPage songPageTemplate music',
    },
    {
      id: 'news',
      icon: '📰',
      title: 'Новости',
      path: '/news/',
      summary: 'Лента постов с сайта, из ВКонтакте, Telegram и YouTube, альбомы сигн в ленте и блок ссылок на другие соцсети и каналы Ники.',
      studioPath: 'Новости → Каталог новостей / Список новостей',
      primary: { label: 'Список новостей (news)', url: openStructure('newsGroup;newsList') },
      extras: [
        { label: 'Настройки страницы (newsPage)', url: editSingleton('newsPage') },
      ],
      keywords: 'новости пост анонсы скриншот вк telegram youtube каналы news newsPage',
    },
    {
      id: 'songs',
      icon: '🎵',
      title: 'Заказать песню и репертуар',
      path: '/songs/',
      summary: 'Список всех исполнителей и песен Ники, тарифы заказа, пояснение про сигну и кнопки донатов.',
      studioPath: 'Репертуар → Каталог репертуара / Список репертуара',
      primary: { label: 'Список репертуара', url: openStructure('repertoireGroup;repertoireList') },
      extras: [
        { label: 'Тарифы и донаты (songsPage)', url: editSingleton('songsPage') },
      ],
      keywords: 'заказать песню репертуар исполнитель цены тарифы донат donationalerts boosty repertoireArtist songsPage',
    },
    {
      id: 'about',
      icon: '🌸',
      title: 'Обо мне и фотогалерея',
      path: '/about/',
      summary: 'История Ники по абзацам, кнопки, видео-знакомство и фотогалерея (/about/gallery/).',
      studioPath: 'Основные страницы → Страница «Обо мне»',
      primary: { label: 'Обо мне (aboutPage)', url: editSingleton('aboutPage') },
      extras: [
        { label: 'Галерея на сайте ↗', url: SITE_URL + '/about/gallery/', externalSite: true },
      ],
      keywords: 'обо мне биография история фото фотографии галерея знакомство aboutPage gallery',
    },
    {
      id: 'streams',
      icon: '📡',
      title: 'Песни из эфиров и Видеоплеер',
      path: '/streams/',
      summary: 'Тексты и SEO страницы архива исполнений (/streams/), страницы видеоплеера (/video-player/) и регулярное расписание в blockLive. Сам архив исполнений хранится в файлах репозитория сайта.',
      studioPath: 'Эфиры → Страница эфиров / Страница видеоплеера',
      primary: { label: 'Страница эфиров (streamsPage)', url: editSingleton('streamsPage') },
      extras: [
        { label: 'Видеоплеер (videoPlayerPage)', url: editSingleton('videoPlayerPage') },
        { label: 'Панель эфиров (расписание)', url: editSingleton('blockLive') },
      ],
      keywords: 'эфиры стримы расписание архив исполнений видеоплеер streamsPage videoPlayerPage blockLive',
    },
    {
      id: 'moments',
      icon: '✨',
      title: 'Моменты эфиров',
      path: '/moments/',
      summary: 'Коллекция весёлых, курьёзных и трогательных фрагментов эфиров с таймкодами YouTube и VK Видео.',
      studioPath: 'Моменты эфиров → Страница моментов / Список моментов',
      primary: { label: 'Список моментов (streamMoment)', url: openStructure('momentsGroup;momentsList') },
      extras: [
        { label: 'Настройки страницы (momentsPage)', url: editSingleton('momentsPage') },
      ],
      keywords: 'моменты эфиров нарезки таймкоды юмор курьёз истории streamMoment momentsPage',
    },
    {
      id: 'signs',
      icon: '💌',
      title: 'Сигны и «Доброе слово»',
      path: '/signs/',
      summary: 'Страница альбомов сигн (/signs/) и страница благодарности и отзывов «Доброе слово» (/support/).',
      studioPath: 'Основные страницы → Страница сигн / Страница «Доброе слово»',
      primary: { label: 'Страница сигн (signsPage)', url: editSingleton('signsPage') },
      extras: [
        { label: 'Доброе слово (supportPage)', url: editSingleton('supportPage') },
        { label: 'Страница 404 (notFoundPage)', url: editSingleton('notFoundPage') },
      ],
      keywords: 'сигны доброе слово отзывы поддержка 404 signsPage supportPage notFoundPage',
    },
    {
      id: 'siteSettings',
      icon: '🎨',
      title: 'Общий дизайн, меню и подвал',
      path: '/',
      noLivePreview: true,
      summary: 'Имя и логотип в шапке, пункты главного меню, подвал, глобальный рубильник премьеры, цветовые темы, шрифты, видеоплощадки, CSS и «Манифест вкуса (ИИ)».',
      studioPath: 'Общие настройки сайта / Манифест вкуса (ИИ) (в самом низу меню Studio)',
      primary: { label: 'Общие настройки (siteSettings)', url: editSingleton('siteSettings') },
      extras: [
        { label: 'Манифест вкуса (ИИ)', url: editSingleton('aiDesignManifesto') },
        { label: 'Ссылки перед подвалом', url: editSingleton('blockPlatformLinks') },
        { label: 'Панель эфиров', url: editSingleton('blockLive') },
      ],
      keywords: 'настройки дизайн темы цвета шрифты меню шапка подвал логотип css видеоплощадки премьера рубильник манифест вкуса ии siteSettings aiDesignManifesto',
    },
  ];

  var DOCUMENTS = [
    // --- 14 страниц-синглтонов ---
    {
      id: 'homePage',
      group: 'page',
      title: 'Главная страница',
      studioPath: 'Основные страницы → Главная страница',
      sitePath: '/',
      desc: 'Первый экран, приветствие, фото Ники, счётчики «Ника в цифрах», порядок секций, карусель роликов и блок сигн.',
      gotcha: 'Тексты карточек «ТВ-эфир» и «Авторские песни» правятся в папке «Общие блоки». Сами цитаты зрителей и базовый список роликов карусели хранятся в файлах сайта.',
      url: editSingleton('homePage'),
      keywords: 'главная приветствие фото счётчики секции карусель сигны отзывы',
    },
    {
      id: 'aboutPage',
      group: 'page',
      title: 'Страница «Обо мне»',
      studioPath: 'Основные страницы → Страница «Обо мне»',
      sitePath: '/about/ и /about/gallery/',
      desc: 'История Ники по абзацам, кнопки действий, видео-знакомство, фотогалерея (и настройки отдельной страницы галереи), общие блоки и SEO.',
      gotcha: 'Кнопка «Фотографии» появляется автоматически, когда включена галерея и добавлено хотя бы одно фото.',
      url: editSingleton('aboutPage'),
      keywords: 'обо мне биография фото галерея видео знакомство',
    },
    {
      id: 'signsPage',
      group: 'page',
      title: 'Страница сигн',
      studioPath: 'Основные страницы → Страница сигн',
      sitePath: '/signs/',
      desc: 'Заголовок, описание, блок-призыв оставить доброе слово после просмотра и SEO. Сами альбомы сигн хранятся в файлах сайта.',
      url: editSingleton('signsPage'),
      keywords: 'сигны альбомы приветы призыв',
    },
    {
      id: 'supportPage',
      group: 'page',
      title: 'Страница «Доброе слово»',
      studioPath: 'Основные страницы → Страница «Доброе слово»',
      sitePath: '/support/',
      desc: 'Обращение Ники, призыв оставить комментарий под записью эфира, подсказки, блок «Поделиться» и SEO.',
      url: editSingleton('supportPage'),
      keywords: 'доброе слово отзывы комментарии поддержать',
    },
    {
      id: 'notFoundPage',
      group: 'page',
      title: 'Страница 404',
      studioPath: 'Основные страницы → Страница 404',
      sitePath: '/404.html',
      desc: 'Текст и кнопки навигации на странице «Страница не найдена», если кто-то перешёл по неверной ссылке.',
      url: editSingleton('notFoundPage'),
      keywords: '404 ошибка не найдена',
    },
    {
      id: 'originalsPage',
      group: 'page',
      title: 'Каталог авторских',
      studioPath: 'Авторские → Каталог авторских',
      sitePath: '/originals/',
      desc: 'Шапка, заголовки и подписи кнопок на карточках каталога авторских песен. Сами песни лежат в коллекции release.',
      url: editSingleton('originalsPage'),
      keywords: 'каталог авторские песни кнопки карточки',
    },
    {
      id: 'originalSongPage',
      group: 'page',
      title: 'Страница авторских (шаблон)',
      studioPath: 'Авторские → Страница авторских',
      sitePath: '/originals/<slug>/ и /originals/<slug>/clips/',
      desc: 'Общий шаблон, порядок блоков и все подписи кнопок для страниц авторских песен (/originals/<slug>/) и их страниц роликов сообщества (/originals/<slug>/clips/, собираются, пока showFanClips не равен false и у песни есть страница).',
      gotcha: 'Один документ влияет сразу на все авторские песни. Правки для одной конкретной песни делайте в коллекции release.',
      url: editSingleton('originalSongPage'),
      keywords: 'шаблон авторская песня пресейв таймер ролики клипы челлендж showFanClips',
    },
    {
      id: 'videosPage',
      group: 'page',
      title: 'Каталог роликов',
      studioPath: 'Ролики → Каталог роликов',
      sitePath: '/videos/',
      desc: 'Шапка каталога коротких видео, стиль переключателя площадок (YouTube / VK / TikTok), фильтры, сортировка и счётчики.',
      gotcha: 'Базовый список роликов на /videos/ подгружается из файлов shorts-data.js (YouTube) и vk-clips.json (VK), а TikTok хранится только в Sanity; коллекция shortVideo дополняет и переопределяет этот список.',
      url: editSingleton('videosPage'),
      keywords: 'видео шортсы ролики каталог фильтры youtube vk tiktok',
    },
    {
      id: 'songPageTemplate',
      group: 'page',
      title: 'Шаблон посадочной',
      studioPath: 'Посадочные → Шаблон посадочной',
      sitePath: '/music/<slug>/',
      desc: 'Общий порядок секций, заголовки отзывов/FAQ, правила перелинковки и режим индексации для всех SEO-страниц переводов и каверов.',
      gotcha: 'Открытие страниц в поиск зависит одновременно от флага indexed на конкретной песне и режима в этом шаблоне.',
      url: editSingleton('songPageTemplate'),
      keywords: 'шаблон посадочной seo переводы каверы перелинковка индексация',
    },
    {
      id: 'newsPage',
      group: 'page',
      title: 'Каталог новостей',
      studioPath: 'Новости → Каталог новостей',
      sitePath: '/news/',
      desc: 'Заголовок страницы новостей, блок карточек других соцсетей и каналов Ники вне ленты и тумблер показа альбомов сигн в ленте. Тумблер «Показывать карточки достижений в ленте» (showDailyStats) есть в форме Studio, но сайт его пока не читает: включение ничего не меняет.',
      url: editSingleton('newsPage'),
      keywords: 'новости шапка каналы лента сигны',
    },
    {
      id: 'songsPage',
      group: 'page',
      title: 'Каталог репертуара',
      studioPath: 'Репертуар → Каталог репертуара',
      sitePath: '/songs/',
      desc: 'Шапка страницы «Заказать песню», условия и тарифы заказа, пояснение про сигну, сервисы донатов и SEO.',
      url: editSingleton('songsPage'),
      keywords: 'заказать песню цены тарифы донат сервисы',
    },
    {
      id: 'streamsPage',
      group: 'page',
      title: 'Страница эфиров',
      studioPath: 'Эфиры → Страница эфиров',
      sitePath: '/streams/',
      desc: 'Заголовок, подписи поиска по архиву исполнений, кнопка видеоплеера, общие блоки и SEO.',
      gotcha: 'Сам архив исполнений хранится в файлах репозитория сайта (performances.json и vk-performance-links.json) и редактируется вне Sanity Studio.',
      url: editSingleton('streamsPage'),
      keywords: 'эфиры стримы архив исполнений performances',
    },
    {
      id: 'videoPlayerPage',
      group: 'page',
      title: 'Страница видеоплеера',
      studioPath: 'Эфиры → Страница видеоплеера',
      sitePath: '/video-player/',
      desc: 'Заголовок, ссылка «назад», описание и SEO страницы видеоплеера фрагментов.',
      gotcha: 'Список исполнений и плейлистов в плеере строится из архивных файлов репозитория сайта, а не из Sanity.',
      url: editSingleton('videoPlayerPage'),
      keywords: 'видеоплеер плеер фрагменты плейлисты',
    },
    {
      id: 'momentsPage',
      group: 'page',
      title: 'Страница моментов',
      studioPath: 'Моменты эфиров → Страница моментов',
      sitePath: '/moments/',
      desc: 'Шапка, счётчик, строка поиска и кнопки фильтров на странице «Моменты эфиров». Сами моменты лежат в коллекции streamMoment.',
      url: editSingleton('momentsPage'),
      keywords: 'моменты эфиров фильтры шапка',
    },

    // --- 6 общих блоков, настроек и правил ИИ (синглтоны) ---
    {
      id: 'siteSettings',
      group: 'block',
      title: 'Общие настройки сайта',
      studioPath: 'Общие настройки сайта',
      sitePath: 'Весь сайт',
      desc: 'Имя и логотип в шапке, пункты главного меню, подвал, глобальный рубильник премьеры (showPremiereGlobally), цветовые темы, шрифты, видеоплощадки (videoPlatforms) и CSS.',
      gotcha: 'Если выключить showPremiereGlobally здесь, баннер премьеры скроется на всех страницах сразу.',
      url: editSingleton('siteSettings'),
      keywords: 'настройки шапка меню подвал логотип темы цвета шрифты css премьера рубильник видеоплощадки',
    },
    {
      id: 'blockLive',
      group: 'block',
      title: 'Панель эфиров',
      studioPath: 'Общие блоки → Панель эфиров',
      sitePath: 'Сквозной блок',
      desc: 'Регулярное расписание эфиров по МСК (дни недели, время ЧЧ:ММ, подпись), тексты счётчика и настройки блока после эфира.',
      gotcha: 'Отвечает только за постоянный график. Живая плашка «Сейчас в эфире», разовые анонсы и отмены приходят с отдельного сервера (воркера) вне Sanity.',
      url: editSingleton('blockLive'),
      keywords: 'расписание эфиров время мск счётчик плашка панель эфиров',
    },
    {
      id: 'blockPlatformLinks',
      group: 'block',
      title: 'Ссылки перед подвалом',
      studioPath: 'Общие блоки → Ссылки перед подвалом',
      sitePath: 'Сквозной блок',
      desc: 'Четыре списка ссылок: прямые эфиры, музыка на площадках, соцсети и поддержка донатом (с иконками и тумблерами показа).',
      url: editSingleton('blockPlatformLinks'),
      keywords: 'ссылки подвал площадки соцсети музыка донаты эфиры',
    },
    {
      id: 'blockTvCard',
      group: 'block',
      title: 'ТВ-эфир',
      studioPath: 'Общие блоки → ТВ-эфир',
      sitePath: 'Главная и «Подключаемые модули» других страниц',
      desc: 'Карточка выступления в программе «Песни от всей души»: общий заголовок, отдельные надзаголовок и описание для полной и компактной карточек, ссылки YouTube / VK и своя обложка.',
      url: editSingleton('blockTvCard'),
      keywords: 'тв эфир малахов песни от всей души карточка подключаемые модули',
    },
    {
      id: 'blockOriginalsCard',
      group: 'block',
      title: 'Блок «Авторские песни»',
      studioPath: 'Общие блоки → Блок «Авторские песни»',
      sitePath: 'Главная и «Подключаемые модули» других страниц',
      desc: 'Карточка-витрина авторских песен: заголовки, анимация эквалайзера, кнопка прослушивания ▶ у чипов и ссылки кнопок.',
      url: editSingleton('blockOriginalsCard'),
      keywords: 'блок авторские песни эквалайзер прослушивание отрывки подключаемые модули',
    },
    {
      id: 'aiDesignManifesto',
      group: 'block',
      title: 'Манифест вкуса (ИИ)',
      studioPath: 'Манифест вкуса (ИИ)',
      sitePath: 'Правила оформления песен для ИИ',
      desc: 'Единый стандарт вкуса для ИИ при оформлении страниц песен: режим «Афиша релиза» (/originals/), «Журнальная полоса» (/music/), стоп-лист, техническая гигиена и 7-пунктовый чек-лист приёмки.',
      gotcha: 'На публичный сайт напрямую не влияет, но его обязательно читают ИИ-помощники перед оформлением любой песни.',
      url: editSingleton('aiDesignManifesto'),
      keywords: 'манифест вкуса ии дизайн оформление песен стоп-лист чек-лист критик songDesign aiDesignManifesto',
    },

    // --- 6 коллекций ---
    {
      id: 'release',
      group: 'collection',
      title: 'Список авторских',
      studioPath: 'Авторские → Список авторских',
      sitePath: '/originals/<slug>/, /originals/<slug>/clips/ (и редирект /release/)',
      desc: 'Авторские песни Ники: обложка, даты, площадки, пресейвы, аудио-отрывки, текст песни (lyrics), видео-сниппеты, история, челлендж и конструктор оформления songDesign (атмосфера, слои декора, раскладка, обложка, шрифты, эпиграф, эффекты, видео-цикл, записка от Ники и кадры со съёмок).',
      gotcha: 'Дата выхода — дата и время; пока она в будущем, страница в режиме пресейва и в указанный момент переключается сама. Ключевые флаги: isFeatured (максимум одна активная премьера, либо ни одной; баннер и меню ведут на /originals/<slug>/, а /release/ — служебный редирект), hasPage (без него и без isFeatured страницы песни не будет), showInCatalog (скрытые видны в «Авторские → Скрытые из каталога»; у активной премьеры с isFeatured песня остаётся в каталоге и со страницей даже при выключенных showInCatalog и hasPage), showFanClips (страница /originals/<slug>/clips/ есть, пока поле не равно false — в том числе если его нет у старой песни — и у песни есть страница; чтобы убрать ролики, поставьте явный false), availableForOrder (добавляет песню в /songs/). Поле shortSlug создаёт короткий редирект /<shortSlug>/ и не должно совпадать с системными путями (about, data, moments, news, originals, release, signs, songs, streams, support, videos, video-player, music, index, 404).',
      url: openStructure('originalsGroup;originalsList'),
      keywords: 'авторские песни релиз премьера isFeatured hasPage showInCatalog showFanClips availableForOrder slug shortSlug обложка аудио текст lyrics пресейв сниппеты скрытые дизайн оформление songDesign декор записка кадры',
    },
    {
      id: 'shortVideo',
      group: 'collection',
      title: 'Список роликов (Все)',
      studioPath: 'Ролики → Список роликов (Все)',
      sitePath: '/videos/',
      desc: 'Короткие видео YouTube Shorts, VK Клипы и TikTok: название на сайте, категория (перевод/кавер/авторская/личное), связь с релизом, дата и скрытие. Дополняет и переопределяет базовый список роликов из файлов сайта.',
      gotcha: 'Нельзя создавать два ролика с одинаковой связкой площадка + videoId. Скрытые ролики видны в «Ролики → Список роликов (Скрытые)». В меню действий карточки ролика есть кнопка «Создать страницу песни» для быстрого создания черновика посадочной (songPage).',
      url: openStructure('shortsGroup;shortsList'),
      keywords: 'ролики шортсы youtube vk tiktok клипы скрыть скрытые создать страницу песни',
    },
    {
      id: 'songPage',
      group: 'collection',
      title: 'Список посадочных',
      studioPath: 'Посадочные → Список посадочных',
      sitePath: '/music/<slug>/',
      desc: 'Отдельные SEO-страницы переводов и каверов: видео (YouTube/VK/TikTok), вступление, факты, статья, отзывы зрителей, FAQ, сдержанное журнальное оформление songDesign («Журнальная полоса») и флаг indexed.',
      gotcha: 'Slug должен быть уникальным (строчная латиница, цифры и одиночные дефисы). Абзацы в тексте раздела статьи разделяйте пустой строкой. Неоткрытые страницы удобно проверять в разделе «Посадочные → Без индексации». Не путать с авторскими песнями (release).',
      url: openStructure('landingsGroup;landingsList'),
      keywords: 'посадочные seo переводы каверы статьи faq отзывы indexed noindex без индексации оформление дизайн songDesign',
    },
    {
      id: 'news',
      group: 'collection',
      title: 'Список новостей',
      studioPath: 'Новости → Список новостей',
      sitePath: '/news/',
      desc: 'Ручные посты для ленты новостей: площадка (ВКонтакте, Сайт, Telegram, YouTube), дата, заголовок, текст, фото/скриншот и ссылка на оригинал.',
      gotcha: 'Должно быть заполнено хотя бы одно из полей: заголовок, текст или картинка.',
      url: openStructure('newsGroup;newsList'),
      keywords: 'новости посты анонсы скриншот вк telegram youtube',
    },
    {
      id: 'repertoireArtist',
      group: 'collection',
      title: 'Список репертуара',
      studioPath: 'Репертуар → Список репертуара',
      sitePath: '/songs/',
      desc: '1 документ = 1 исполнитель со списком песен и категорией (обычная, народные, из кино). Авторские песни подтягиваются сюда отдельно из release, если у песни включён флаг availableForOrder.',
      gotcha: 'Перед созданием нового исполнителя всегда проверьте поиском, нет ли его уже в списке, чтобы не сделать дубль.',
      url: openStructure('repertoireGroup;repertoireList'),
      keywords: 'репертуар исполнитель песня заказ народные кино',
    },
    {
      id: 'streamMoment',
      group: 'collection',
      title: 'Список моментов',
      studioPath: 'Моменты эфиров → Список моментов',
      sitePath: '/moments/',
      desc: 'Весёлые, курьёзные и трогательные фрагменты эфиров: категория (9 вариантов), дата, таймкоды начала/конца в секундах для YouTube и VK Видео.',
      url: openStructure('momentsGroup;momentsList'),
      keywords: 'моменты эфиров нарезки таймкоды юмор курьёз',
    },
  ];

  var TEST_PROMPT =
    'Найди последнюю опубликованную новость «Клубники» в Sanity и покажи заголовок, дату и ссылку на документ.';

  var EXAMPLE_PROMPTS = [
    {
      title: 'Проверить опечатки и стиль',
      text: 'Любочка, прочитай опубликованную страницу «Обо мне» (aboutPage), найди опечатки и предложи, как сделать текст теплее. Пока ничего не меняй.',
    },
    {
      title: 'Добавить песню в репертуар',
      text: 'Проверь, есть ли песня «Кукушка» у исполнителя Кино в репертуаре. Если нет — добавь её в черновик и пришли ссылку на проверку.',
    },
    {
      title: 'Подготовить черновик новости',
      text: 'Сделай черновик новости для сайта на сегодняшнюю дату: завтра эфир в 19:30 МСК, поём любимые песни по вашим заявкам. Пришли ссылку на черновик.',
    },
    {
      title: 'Проверить ссылки у релизов',
      text: 'Посмотри все авторские песни (release) и скажи, у каких песен не заполнена ссылка listenUrl или обложка. Ничего не редактируй.',
    },
    {
      title: 'Найти неопубликованные правки',
      text: 'Проверь, какие черновики сейчас висят в Sanity, и дай на каждый короткое описание и ссылку в Studio.',
    },
    {
      title: 'Подготовить черновик момента эфира',
      text: 'Создай черновик момента эфира в streamMoment: категория «Юмор с чатом», дата ГГГГ-ММ-ДД, YouTube ID …, с 125 по 160 секунду, заголовок «…».',
    },
  ];

  var MCP_CLIENTS = [
    {
      id: 'chatgpt',
      label: 'ChatGPT (Любочка)',
      steps: [
        'Откройте ChatGPT (удобнее на компьютере) и перейдите в <strong>Настройки → Приложения / Коннекторы</strong> (в части интерфейсов раздел называется <em>Плагины</em> или <em>Apps &amp; Connectors</em>).',
        'Если в списке готовых приложений уже есть <strong>Sanity</strong> — выберите его и нажмите <strong>Подключить</strong>.',
        'В открывшемся окне входа Sanity авторизуйтесь тем же аккаунтом, которому выдан доступ к проекту <code>xee3vn34</code>, и подтвердите подключение.',
        'Убедитесь, что в чате или проекте Любочки коннектор <strong>Sanity</strong> включён в списке доступных инструментов.',
      ],
      tip: 'Для Любочки удобно создать отдельный <strong>Проект «Сайт Клубники»</strong> в ChatGPT и вставить навык в <em>Инструкции проекта</em> — так правила сайта не будут мешать личным чатам. Наличие коннектора в мобильном приложении зависит от текущего тарифа и версии ChatGPT — при необходимости проверьте его отдельно в телефоне.',
      manualTitle: 'Если готового приложения Sanity нет — ручное подключение MCP',
      manualNote: 'Для добавления пользовательского MCP-сервера в ChatGPT может потребоваться включённый режим разработчика (Developer mode) и поддерживаемый тариф / права рабочего пространства.',
      manualSteps: [
        'В <strong>Настройках → Приложения / Коннекторы (Плагины)</strong> включите расширенный / режим разработчика (если пункт создания скрыт) и нажмите <strong>Создать коннектор (Create)</strong>.',
        'Укажите название <code>Sanity</code>, вставьте URL <code>' + MCP_URL + '</code> и выберите авторизацию <strong>OAuth</strong>.',
        'Нажмите <strong>Создать / Подключить</strong> и войдите в свой аккаунт Sanity.',
      ],
    },
    {
      id: 'claude',
      label: 'Claude',
      steps: [
        'Откройте <strong>Settings → Connectors</strong> (в веб-версии или Claude Desktop).',
        'Если в каталоге есть готовый коннектор <strong>Sanity</strong> — подключите его. Иначе нажмите <strong>Add custom connector</strong> и укажите URL <code>' + MCP_URL + '</code>.',
        'Войдите в свой аккаунт Sanity через OAuth и подтвердите доступ к проекту <code>xee3vn34</code>.',
        'В Проекте Claude вставьте командный навык из шага 3 в <em>Project instructions</em>.',
      ],
      tip: 'Убедитесь, что в меню инструментов конкретного чата коннектор Sanity включён.',
    },
    {
      id: 'gemini',
      label: 'Gemini / другие клиенты',
      steps: [
        'В настройках подключений / MCP-серверов вашего ИИ-клиента выберите готовый коннектор <strong>Sanity</strong> или добавьте удалённый сервер вручную.',
        'При ручной настройке укажите URL <code>' + MCP_URL + '</code> и авторизацию <strong>OAuth</strong>.',
        'Войдите под своим аккаунтом Sanity с доступом к проекту <code>xee3vn34</code>.',
        'Вставьте командный навык из шага 3 в <strong>системные инструкции</strong> или настройки <strong>Gem</strong>.',
      ],
      tip: 'Файл <code>lubochka-skill.md</code> предназначен для вставки в инструкции проекта или Gem (в нём нет YAML frontmatter для загрузки как отдельного Skill-пакета). В крайнем случае его можно просто прикрепить в начале нового чата.',
    },
    {
      id: 'desktop',
      label: 'Cursor / Claude Code (ПК)',
      steps: [
        'Добавьте удалённый MCP-сервер Sanity в конфигурацию вашего редактора (например, <code>.cursor/mcp.json</code> или настройки MCP).',
        'При первом запуске редактор откроет браузер для входа в Sanity через OAuth.',
        'Для разработки в репозиториях <code>clubnika-sanity</code> и сайта (на диске папка <code>clubnika-astro-test</code>, удалённый репозиторий <code>clubnika.github.io</code>) уже подключён расширенный разработческий <code>SKILL.md</code>.',
      ],
      code: JSON.stringify(
        {
          mcpServers: {
            sanity: {
              url: MCP_URL,
            },
          },
        },
        null,
        2
      ),
    },
  ];

  window.CLUBNIKA_GUIDE_DATA = {
    CONFIG: CONFIG,
    TABS: TABS,
    QUICK_TASKS: QUICK_TASKS,
    SCENARIOS: SCENARIOS,
    SITE_CARDS: SITE_CARDS,
    DOCUMENTS: DOCUMENTS,
    TEST_PROMPT: TEST_PROMPT,
    EXAMPLE_PROMPTS: EXAMPLE_PROMPTS,
    MCP_CLIENTS: MCP_CLIENTS,
    editSingleton: editSingleton,
    openStructure: openStructure,
  };
})();
