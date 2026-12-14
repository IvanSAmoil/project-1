const { titles, filmPosters, genres, genreLabels, translations } = window.FRAME_CATALOG;
const storageKey = "seans-watchlist-v1";
    const progressKey = "seans-progress-v1";
    const imageUrl = (id, width = 560) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
    let activeView = "home";
    let activeGenre = "Все";
    let searchQuery = "";
    let activeSort = "popular";
    const storedWatchlist = loadArray(storageKey);
    let watchlist = storedWatchlist.filter(id => titles.some(title => title.id === id));
    if (watchlist.length !== storedWatchlist.length) {
      try { localStorage.setItem(storageKey, JSON.stringify(watchlist)); } catch {}
    }
    let progress = loadObject(progressKey);
    let language = loadLanguage();
    let profile = loadProfile();
    let selectedTitle = null;
    let previewTimer = null;
    let previewStep = 0;
    let toastTimer = null;
    let watchTitle = null;
    let watchTimer = null;
    let watchStep = 0;
    const trailerIds = {
      shawshank: "NmzuHjWmXOc",
      interstellar: "2LqzF5WauAw",
      knives: "iPQT-2Bf9VQ",
      shutter: "v8yrZSkKXyt",
      grandbudapest: "1Fg5iWmQjLg",
      dune2: "Way9Dexny3w",
      jurassic: "lc0UehYemQA",
      arrival: "tFMo3UJ4B4g",
      inception: "YoHD9XEInc0",
      backfuture: "qvsgGtivCgs",
      lotr: "V75dMMIW2B4",
      darkknight: "EXeTwQWrcwY",
      godfather: "UaVTIH8mujA",
      pulpfiction: "s7EdQ4FqbhY",
      matrix: "vKQi3bBA1y8",
      parasite: "5xH0HfJHsaY",
      gladiator: "P5ieIbInFpg",
      forrest: "bLvqoHBptjg",
      madmax: "hEJnMQG9ev8",
      breakingbad: "HhesaQXLuRY",
      sherlock: "xK7S9mrFWL4",
      office: "LcKrLwOWx3c",
      strangerthings: "b9EkMc79ZSU",
      witcher: "ndl1W4ltcmg",
      dark: "rrwycJ08PSA",
      friends: "hDNNmeeJs1Q",
      mandalorian: "aOC8E8zIfV1",
      lastofus: "uLtkt8BonwM",
      house: "MczMB8nU1sY",
      moneyheist: "i7K9mD84A4M",
      severance: "xEQP4VVuyrY",
      chernobyl: "s9APLXM9Ei8",
      peaky: "oVzVdvGIC7U",
      bettercall: "lqOJqrf94k",
      squidgame: "oqxAJKy0ii4",
      wednesday: "Q73UhS4LrKs"
    };

    function loadLanguage() {
      try { return localStorage.getItem("frame-language") === "en" ? "en" : "ru"; }
      catch { return "ru"; }
    }
    function loadProfile() {
      try {
        const saved = JSON.parse(localStorage.getItem("frame-profile") || "null");
        return saved && typeof saved.name === "string" ? saved : null;
      } catch { return null; }
    }
    function text(key) {
      return translations[language][key] || translations.ru[key] || key;
    }
    function localized(ru, en) {
      return language === "en" ? en : ru;
    }
    function titleName(title) {
      return language === "en" ? title.titleEn : title.title;
    }
    function titleDescription(title) {
      return language === "en" ? title.descriptionEn : title.description;
    }
    function titleGenre(title) {
      return language === "en" ? title.genreEn : title.genre;
    }
    function titleBadge(title) {
      return language === "en" ? title.badgeEn : title.badge;
    }
    function renderLanguage() {
      document.documentElement.lang = language;
      document.title = text("pageTitle");
      document.querySelectorAll("[data-i18n]").forEach(element => { element.textContent = text(element.dataset.i18n); });
      document.querySelectorAll("[data-i18n-placeholder]").forEach(element => { element.placeholder = text(element.dataset.i18nPlaceholder); });
      document.querySelectorAll("[data-i18n-aria]").forEach(element => { element.setAttribute("aria-label", text(element.dataset.i18nAria)); });
      document.querySelector("#search").setAttribute("aria-label", text("searchLabel"));
      document.querySelector("#profile-open").setAttribute("aria-label", text("registerAria"));
      document.querySelector("#comment-text").placeholder = text("commentPlaceholder");
      document.querySelector("#watch-close").setAttribute("aria-label", text("watchBack"));
      document.querySelector("#watch-close span").textContent = text("watchBack");
      document.querySelector(".main-nav").setAttribute("aria-label", text("catalogNav"));
      document.querySelectorAll(".language-button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
      const heroTitle = titles.find(title => title.id === "interstellar");
      document.querySelector("#hero-title").textContent = titleName(heroTitle);
      document.querySelector("#hero-description").textContent = titleDescription(heroTitle);
      document.querySelector("#hero-year").textContent = String(heroTitle.year);
      document.querySelector("#hero-genre").textContent = titleGenre(heroTitle);
      document.querySelector("#hero-match").textContent = `${heroTitle.match}% ${text("heroMatch")}`;
      document.querySelector(".hero-side-note").textContent = text("heroTrending");
      document.querySelector("#category-bar").setAttribute("aria-label", text("genreFilters"));
      document.querySelector("#catalog-sort").setAttribute("aria-label", localized("Сортировка каталога", "Catalog sorting"));
      document.querySelector("#surprise-button").setAttribute("aria-label", localized("Случайный фильм", "Pick a random title"));
      document.querySelector("#surprise-button").title = localized("Случайный фильм", "Pick a random title");
      const sortLabels = {
        sortPopular: localized("Популярные", "Popular"),
        sortRating: localized("По рейтингу", "By rating"),
        sortNew: localized("По новизне", "Newest"),
        sortTitle: localized("По названию", "By title")
      };
      document.querySelectorAll("[data-i18n-option]").forEach(option => {
        option.textContent = sortLabels[option.dataset.i18nOption];
      });
      document.querySelector("#detail-dialog").setAttribute("aria-label", text("detailKicker"));
      if (previewTimer) {
        document.querySelector("#preview-title").textContent = `${text("previewCaption")} · ${titleName(selectedTitle)}`;
      }
      document.querySelector("#profile-open").textContent = profile?.name ? profile.name.charAt(0).toLocaleUpperCase(language) : "A";
      renderGenres();
      renderCatalog();
      if (selectedTitle && document.querySelector("#detail-dialog").open) openDetails(selectedTitle);
    }

    function loadArray(key) {
      try { const data = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(data) ? data : []; }
      catch { return []; }
    }
    function loadObject(key) {
      try { const data = JSON.parse(localStorage.getItem(key) || "{}"); return data && typeof data === "object" ? data : {}; }
      catch { return {}; }
    }
    function saveStorage(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); }
      catch { showToast(text("saveError")); }
    }
    function showToast(message) {
      const toast = document.querySelector("#toast");
      toast.textContent = message;
      toast.classList.add("visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("visible"), 2100);
    }
    function renderGenres() {
      document.querySelector("#category-bar").innerHTML = genres.map(genre => {
        const label = genre === "Все" ? text("all") : genreLabels[genre][language];
        return `<button class="category-button" type="button" data-genre="${genre}" aria-pressed="${String(activeGenre === genre)}">${label}</button>`;
      }).join("");
    }
    function matchesTitle(title) {
      const viewMatches = activeView === "home"
        || (activeView === "series" && title.type === "series")
        || (activeView === "films" && title.type === "film")
        || (activeView === "saved" && watchlist.includes(title.id));
      const genreMatches = activeGenre === "Все" || title.genre === activeGenre;
      const query = searchQuery.toLocaleLowerCase(language);
      const searchableText = [
        title.title, title.titleEn, title.genre, title.genreEn,
        title.description, title.descriptionEn
      ].join(" ").toLocaleLowerCase(language);
      return viewMatches && genreMatches && searchableText.includes(query);
    }
    function sortTitles(items) {
      return [...items].sort((a, b) => {
        if (activeSort === "rating") return Number(b.rating) - Number(a.rating);
        if (activeSort === "new") return b.year - a.year;
        if (activeSort === "title") return titleName(a).localeCompare(titleName(b), language);
        return b.match - a.match;
      });
    }
    function posterMarkup(title) {
      const saved = watchlist.includes(title.id);
      const watched = Number(progress[title.id]) || title.progress || 0;
      const name = titleName(title);
      const typeLabel = title.type === "series" ? text("seriesItem") : text("film");
      const favoriteLabel = saved ? text("removeFavorite") : text("addFavorite");
      const coverLabel = filmPosters[title.id] ? text("coverAlt") : text("seriesCoverAlt");
      return `<article class="poster-card" data-open="${title.id}" tabindex="0" role="button" aria-label="${text("moreDetails")}: ${name}">
        <img class="poster-image" src="${filmPosters[title.id] || imageUrl(title.image)}" alt="${coverLabel}: ${name}" loading="lazy">
        ${title.badge ? `<span class="poster-badge">${titleBadge(title)}</span>` : ""}
        <button class="favorite" type="button" data-favorite="${title.id}" aria-label="${favoriteLabel}: ${name}" aria-pressed="${saved}">${saved ? "♥" : "＋"}</button>
        <div class="poster-copy"><h3 class="poster-title">${name}</h3><div class="poster-meta"><span class="poster-rating">★ ${title.rating}</span><span>${title.year}</span><span>${typeLabel}</span></div>${watched ? `<div class="progress-track" aria-label="${text("watched")}: ${watched}%"><div class="progress-value" style="width:${watched}%"></div></div>` : ""}</div>
      </article>`;
    }
    function renderCatalog() {
      const sectionRoot = document.querySelector("#catalog-sections");
      const sorted = sortTitles(titles.filter(matchesTitle));
      if (searchQuery || activeView !== "home" || activeGenre !== "Все") {
        const label = searchQuery ? `${text("searchResults")}: «${searchQuery}»` : activeView === "saved" ? text("myList") : activeView === "series" ? text("series") : activeView === "films" ? text("films") : (language === "en" ? genreLabels[activeGenre]?.en : activeGenre);
        const resultCount = `${sorted.length} ${sorted.length === 1 ? text("resultsOne") : text("resultsMany")}`;
        sectionRoot.innerHTML = sorted.length
          ? `<section class="catalog-section"><div class="row-heading"><h2>${label}</h2><span>${resultCount}</span></div><div class="poster-row">${sorted.map(posterMarkup).join("")}</div></section>`
          : `<div class="empty-state">${text("empty")}</div>`;
        return;
      }
      const sections = [
        { title: text("continueWatching"), items: titles.filter(title => (Number(progress[title.id]) || title.progress) > 0) },
        { title: text("popular"), items: titles.slice(0, 7) },
        { title: text("seriesForEvening"), items: titles.filter(title => title.type === "series") },
        { title: text("filmsForToday"), items: titles.filter(title => title.type === "film") }
      ].filter(section => section.items.length);
      sectionRoot.innerHTML = sections.map(section => `<section class="catalog-section"><div class="row-heading"><h2>${section.title}</h2><span>${text("seeAll")}</span></div><div class="poster-row">${section.items.map(posterMarkup).join("")}</div></section>`).join("");
    }
    function toggleFavorite(id) {
      watchlist = watchlist.includes(id) ? watchlist.filter(item => item !== id) : [...watchlist, id];
      saveStorage(storageKey, watchlist);
      renderCatalog();
      if (selectedTitle?.id === id) updateDetailFavorite();
      showToast(watchlist.includes(id) ? text("addToast") : text("removeToast"));
    }
    function updateDetailFavorite() {
      if (!selectedTitle) return;
      const saved = watchlist.includes(selectedTitle.id);
      document.querySelector("#detail-save").textContent = saved ? `✓ ${text("inMyList")}` : `＋ ${text("addToList")}`;
      const watchFavorite = document.querySelector("#watch-favorite");
      if (watchFavorite) {
        watchFavorite.textContent = saved ? "♥" : "＋";
        watchFavorite.setAttribute("aria-pressed", String(saved));
      }
    }
    function openDetails(title) {
      selectedTitle = title;
      document.querySelector("#detail-backdrop").style.backgroundImage = `url("${imageUrl(title.backdrop, 1200)}")`;
      document.querySelector("#detail-title").textContent = titleName(title);
      document.querySelector("#detail-description").textContent = titleDescription(title);
      document.querySelector("#detail-kicker").textContent = `${text("detailKicker")} · ${title.type === "series" ? text("seriesItem") : text("film")}`;
      document.querySelector("#detail-info").innerHTML = `<span class="poster-rating">★ ${title.rating}</span><span>${title.year}</span><span>${titleGenre(title)}</span><span>${language === "en" ? (title.type === "series" ? title.seasonsEn : title.durationEn) : (title.type === "series" ? title.seasons : title.duration)}</span><span>12+</span>`;
      updateDetailFavorite();
      if (!document.querySelector("#detail-dialog").open) document.querySelector("#detail-dialog").showModal();
    }
    function seasonCount(title) {
      const match = `${title.seasons || ""}`.match(/(\d+)/);
      return title.type === "series" ? Math.max(1, Number(match?.[1] || 1)) : 1;
    }
    function renderWatchSelectors(title) {
      const root = document.querySelector("#watch-selectors");
      if (title.type === "series") {
        const count = seasonCount(title);
        const seasonLabel = localized("Сезон", "Season");
        const episodeLabel = localized("Серия", "Episode");
        const seasons = Array.from({ length: count }, (_, index) => `<option value="${index + 1}">${seasonLabel} ${index + 1}</option>`).join("");
        root.innerHTML = `<label class="watch-select">${seasonLabel}<select id="watch-season">${seasons}</select></label>
          <label class="watch-select">${episodeLabel}<select id="watch-episode"></select></label>`;
        const episodeCount = count === 1 ? 8 : 10;
        const episodeSelect = document.querySelector("#watch-episode");
        episodeSelect.innerHTML = Array.from({ length: episodeCount }, (_, index) => `<option value="${index + 1}">${episodeLabel} ${index + 1}</option>`).join("");
      } else {
        const franchiseParts = title.id === "lotr" ? 3 : title.id === "dune2" ? 2 : 1;
        const options = franchiseParts === 1
          ? `<option value="1">${localized("Полная версия", "Full movie")}</option>`
          : Array.from({ length: franchiseParts }, (_, index) => `<option value="${index + 1}">${localized("Часть", "Part")} ${index + 1}</option>`).join("");
        root.innerHTML = `<label class="watch-select">${localized("Вариант", "Film version")}<select id="watch-part">${options}</select></label>`;
      }
    }
    function commentStorageKey(title) {
      return `frame-comments-${title.id}`;
    }
    function loadComments(title) {
      try {
        const value = JSON.parse(localStorage.getItem(commentStorageKey(title)) || "[]");
        return Array.isArray(value) ? value : [];
      } catch { return []; }
    }
    function renderComments(title) {
      const comments = loadComments(title).filter(comment => comment && typeof comment.text === "string");
      const root = document.querySelector("#comment-list");
      root.innerHTML = comments.length
        ? comments.map(comment => `<article class="comment-item"><strong>${escapeHtml(String(comment.name || localized("Гость", "Guest")))}</strong><p>${escapeHtml(comment.text)}</p></article>`).join("")
        : `<p class="watch-description">${localized("Комментариев пока нет. Напишите первый!", "No comments yet. Be the first!")}</p>`;
    }
    function escapeHtml(value) {
      const element = document.createElement("div");
      element.textContent = value;
      return element.innerHTML;
    }
    function openWatch(title) {
      watchTitle = title;
      selectedTitle = title;
      document.querySelector("#detail-dialog").close();
      const trailerFrame = document.querySelector("#watch-trailer-frame");
      trailerFrame.classList.remove("active");
      trailerFrame.removeAttribute("src");
      document.querySelector("#watch-player").style.backgroundImage = `url("${filmPosters[title.id] || imageUrl(title.backdrop, 1400)}")`;
      document.querySelector("#watch-title").textContent = titleName(title);
      document.querySelector("#watch-kicker").textContent = `FRAME / ${title.type === "series" ? localized("СЕРИАЛ", "SERIES") : localized("ФИЛЬМ", "MOVIE")}`;
      document.querySelector("#watch-description").textContent = titleDescription(title);
      const duration = title.type === "series" ? localized(title.seasons, title.seasonsEn) : localized(title.duration, title.durationEn);
      document.querySelector("#watch-meta").innerHTML = `<span class="poster-rating">★ ${title.rating}</span><span>${title.year}</span><span>${titleGenre(title)}</span><span>${duration}</span>`;
      renderWatchSelectors(title);
      renderComments(title);
      const saved = watchlist.includes(title.id);
      const favorite = document.querySelector("#watch-favorite");
      favorite.textContent = saved ? "♥" : "＋";
      favorite.setAttribute("aria-pressed", String(saved));
      watchStep = 0;
      document.querySelector("#watch-progress").style.width = "0%";
      document.querySelector("#watch-status").textContent = language === "en" ? "Ready to watch" : "Готово к просмотру";
      document.querySelector("#watch-play").textContent = "▶";
      document.querySelector("#watch-dialog").showModal();
      if (location.hash !== `#watch/${title.id}`) history.pushState(null, "", `#watch/${title.id}`);
    }
    function closeWatch() {
      clearInterval(watchTimer);
      watchTimer = null;
      const frame = document.querySelector("#watch-trailer-frame");
      frame.classList.remove("active");
      frame.removeAttribute("src");
      document.querySelector("#watch-dialog").close();
      if (location.hash.startsWith("#watch/")) history.pushState(null, "", "#home");
    }
    function openTrailer(title) {
      const frame = document.querySelector("#watch-trailer-frame");
      const trailerId = trailerIds[title.id];
      const query = `${title.titleEn} official trailer`;
      frame.src = trailerId
        ? `https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&rel=0&modestbranding=1`
        : `https://www.youtube-nocookie.com/embed?autoplay=1&rel=0&modestbranding=1&listType=search&list=${encodeURIComponent(query)}`;
      frame.classList.add("active");
      document.querySelector("#watch-status").textContent = language === "en" ? "Playing trailer" : "Идёт трейлер";
    }
    function toggleWatch() {
      const button = document.querySelector("#watch-play");
      if (watchTimer) {
        clearInterval(watchTimer);
        watchTimer = null;
        button.textContent = "▶";
        document.querySelector("#watch-status").textContent = language === "en" ? "Paused" : "Пауза";
        return;
      }
      button.textContent = "Ⅱ";
      document.querySelector("#watch-status").textContent = language === "en" ? "Playing preview" : "Идёт просмотр";
      watchTimer = setInterval(() => {
        watchStep = Math.min(100, watchStep + 1);
        document.querySelector("#watch-progress").style.width = `${watchStep}%`;
        if (watchStep >= 100) {
          clearInterval(watchTimer);
          watchTimer = null;
          button.textContent = "↻";
          document.querySelector("#watch-status").textContent = language === "en" ? "Preview complete" : "Просмотр завершён";
        }
      }, 100);
    }
    function closePreview() {
      clearInterval(previewTimer);
      previewTimer = null;
      previewStep = 0;
      document.querySelector("#preview-progress").style.width = "0%";
      document.querySelector("#preview-toggle").textContent = "▶";
      document.querySelector("#preview-toggle").setAttribute("aria-label", text("previewPlay"));
      document.querySelector("#preview-dialog").close();
    }
    function openPreview(title) {
      selectedTitle = title;
      document.querySelector("#detail-dialog").close();
      const windowElement = document.querySelector("#preview-window");
      windowElement.style.backgroundImage = `url("${imageUrl(title.backdrop, 1400)}")`;
      document.querySelector("#preview-title").textContent = `${text("previewCaption")} · ${titleName(title)}`;
      previewStep = 0;
      document.querySelector("#preview-toggle").textContent = "▶";
      document.querySelector("#preview-toggle").setAttribute("aria-label", text("previewPlay"));
      document.querySelector("#preview-progress").style.width = "0%";
      document.querySelector("#preview-dialog").showModal();
      progress[title.id] = Math.max(Number(progress[title.id]) || 0, 5);
      saveStorage(progressKey, progress);
      renderCatalog();
    }
    function togglePreview() {
      const button = document.querySelector("#preview-toggle");
      if (previewTimer) {
        clearInterval(previewTimer);
        previewTimer = null;
        button.textContent = "▶";
        button.setAttribute("aria-label", text("previewResume"));
        return;
      }
      button.textContent = "Ⅱ";
      button.setAttribute("aria-label", "Пауза превью");
      previewTimer = setInterval(() => {
        previewStep += 1;
        const percent = Math.min(100, previewStep * 5);
        document.querySelector("#preview-progress").style.width = `${percent}%`;
        if (percent >= 100) {
          clearInterval(previewTimer);
          previewTimer = null;
          button.textContent = "↻";
          button.setAttribute("aria-label", text("previewRestart"));
          progress[selectedTitle.id] = 100;
          saveStorage(progressKey, progress);
          renderCatalog();
        } else {
          progress[selectedTitle.id] = Math.max(Number(progress[selectedTitle.id]) || 0, percent);
          saveStorage(progressKey, progress);
        }
      }, 1000);
    }

    document.querySelector("#category-bar").addEventListener("click", event => {
      const button = event.target.closest("[data-genre]");
      if (!button) return;
      activeGenre = button.dataset.genre;
      searchQuery = document.querySelector("#search").value.trim();
      renderGenres();
      renderCatalog();
    });
    document.querySelector(".main-nav").addEventListener("click", event => {
      const button = event.target.closest("[data-view]");
      if (!button) return;
      activeView = button.dataset.view;
      searchQuery = "";
      document.querySelector("#search").value = "";
      document.querySelectorAll(".nav-button").forEach(item => item.setAttribute("aria-current", String(item === button ? "page" : "false")));
      renderCatalog();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.querySelector("#search").addEventListener("input", event => {
      searchQuery = event.target.value.trim();
      renderCatalog();
    });
    document.querySelector("#catalog-sort").addEventListener("change", event => {
      activeSort = event.target.value;
      renderCatalog();
    });
    document.querySelector("#surprise-button").addEventListener("click", () => {
      const pool = titles.filter(matchesTitle);
      const choices = pool.length ? pool : titles;
      openDetails(choices[Math.floor(Math.random() * choices.length)]);
    });
    document.querySelector("#catalog-sections").addEventListener("click", event => {
      const favorite = event.target.closest("[data-favorite]");
      if (favorite) {
        event.stopPropagation();
        toggleFavorite(favorite.dataset.favorite);
        return;
      }
      const card = event.target.closest("[data-open]");
      if (card) openWatch(titles.find(title => title.id === card.dataset.open));
    });
    document.querySelector("#catalog-sections").addEventListener("keydown", event => {
      const card = event.target.closest("[data-open]");
      if (card && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openWatch(titles.find(title => title.id === card.dataset.open));
      }
    });
    document.querySelector("#detail-close").addEventListener("click", () => document.querySelector("#detail-dialog").close());
    document.querySelector("#detail-save").addEventListener("click", () => selectedTitle && toggleFavorite(selectedTitle.id));
    document.querySelector("#detail-preview").addEventListener("click", () => selectedTitle && openWatch(selectedTitle));
    document.querySelector("#preview-close").addEventListener("click", closePreview);
    document.querySelector("#preview-toggle").addEventListener("click", togglePreview);
    document.querySelector("#preview-dialog").addEventListener("close", () => { clearInterval(previewTimer); previewTimer = null; });
    document.querySelector("#watch-close").addEventListener("click", closeWatch);
    document.querySelector("#watch-play").addEventListener("click", toggleWatch);
    document.querySelector("#watch-trailer").addEventListener("click", () => {
      const frame = document.querySelector("#watch-trailer-frame");
      if (frame.classList.contains("active")) {
        frame.classList.remove("active");
        frame.removeAttribute("src");
        document.querySelector("#watch-status").textContent = language === "en" ? "Ready to watch" : "Готово к просмотру";
      } else if (watchTitle) {
        openTrailer(watchTitle);
      }
    });
    document.querySelector("#watch-trailer-search").addEventListener("click", () => {
      if (!watchTitle) return;
      const query = encodeURIComponent(`${titleName(watchTitle)} official trailer`);
      window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank", "noopener,noreferrer");
    });
    document.querySelector("#watch-favorite").addEventListener("click", () => watchTitle && toggleFavorite(watchTitle.id));
    document.querySelector("#watch-dialog").addEventListener("close", () => {
      clearInterval(watchTimer);
      watchTimer = null;
      if (location.hash.startsWith("#watch/")) history.pushState(null, "", "#home");
    });
    document.querySelector("#comment-form").addEventListener("submit", event => {
      event.preventDefault();
      if (!watchTitle) return;
      const input = document.querySelector("#comment-text");
      const textValue = input.value.trim();
      if (!textValue) return;
      const comments = loadComments(watchTitle);
      comments.unshift({ name: profile?.name || (language === "en" ? "Guest" : "Гость"), text: textValue, date: new Date().toISOString() });
      saveStorage(commentStorageKey(watchTitle), comments);
      input.value = "";
      renderComments(watchTitle);
    });

    function openRegister() {
      document.querySelector("#register-name").value = profile?.name || "";
      document.querySelector("#register-password").value = "";
      document.querySelector("#register-status").textContent = "";
      document.querySelector("#register-dialog").showModal();
      document.querySelector("#register-name").focus();
    }

    document.querySelectorAll(".language-button").forEach(button => button.addEventListener("click", () => {
      language = button.dataset.language;
      try { localStorage.setItem("frame-language", language); } catch {}
      renderLanguage();
    }));
    document.querySelector("#register-open").addEventListener("click", openRegister);
    document.querySelector("#profile-open").addEventListener("click", openRegister);
    document.querySelector("#register-close").addEventListener("click", () => document.querySelector("#register-dialog").close());
    document.querySelector("#register-form").addEventListener("submit", event => {
      event.preventDefault();
      if (!event.currentTarget.reportValidity()) return;
      profile = { name: document.querySelector("#register-name").value.trim() };
      try { localStorage.setItem("frame-profile", JSON.stringify(profile)); }
      catch { showToast(text("saveError")); }
      document.querySelector("#profile-open").textContent = profile.name.charAt(0).toLocaleUpperCase(language);
      document.querySelector("#register-password").value = "";
      document.querySelector("#register-dialog").close();
      showToast(text("profileCreated"));
    });

    document.querySelector("#hero-details").addEventListener("click", () => openDetails(titles.find(title => title.id === "interstellar")));
    document.querySelector("#hero-watch").addEventListener("click", () => openPreview(titles.find(title => title.id === "interstellar")));
    window.addEventListener("popstate", () => {
      if (location.hash.startsWith("#watch/")) {
        const title = titles.find(item => item.id === location.hash.replace("#watch/", ""));
        if (title) openWatch(title);
      } else if (document.querySelector("#watch-dialog").open) {
        clearInterval(watchTimer);
        watchTimer = null;
        document.querySelector("#watch-dialog").close();
      }
    });
    renderLanguage();
    if (location.hash.startsWith("#watch/")) {
      const title = titles.find(item => item.id === location.hash.replace("#watch/", ""));
      if (title) openWatch(title);
    }

