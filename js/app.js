function $(selector) {
  return document.querySelector(selector);
}

function $$(selector) {
  
  return Array.prototype.slice.call(document.querySelectorAll(selector));
}

function findMovie(id) {
  for (var i = 0; i < CATALOGUE.length; i++) {
    if (CATALOGUE[i].id === id) {
      return CATALOGUE[i];
    }
  }
  return null; 
}

function firstNameOf(movie) {
  return movie.title;
}

// stops the search box firing on every single keystroke
function debounce(fn, wait) {
  var timer = null;
  return function () {
    var args = arguments;
    clearTimeout(timer);
    timer = setTimeout(function () { fn.apply(null, args); }, wait);
  };
}

function starsFor(rating) {
  // quick visual rating, purely decorative
  if (rating === "U" || rating === "All") return "All ages";
  return rating + " rated";
}




var LIST_KEY = "kinora_mylist";

function getMyList() {
  var raw = localStorage.getItem(LIST_KEY);
  if (!raw) {
    return [];        // nothing saved yet
  }
  try {
    var parsed = JSON.parse(raw);
    // just in case something odd got saved in there
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch (e) {
    console.warn("My List was corrupted, starting fresh", e);
    return [];
  }
}

function saveMyList(list) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list));
  updateListCounters();
}

function isInMyList(id) {
  return getMyList().indexOf(id) > -1;
}

function toggleMyList(id) {
  var list = getMyList();
  var movie = findMovie(id);
  var pos = list.indexOf(id);

  if (pos > -1) {
    list.splice(pos, 1);
    saveMyList(list);
    popToast('Removed "' + movie.title + '" from My List', "warn");
  } else {
    list.push(id);
    saveMyList(list);
    popToast('Added "' + movie.title + '" to My List', "good");
  }

  refreshListButtons(id);
  renderWatchlist();     // no-op unless we are on the My List page
  return isInMyList(id);
}

// the little badge in the navbar
function updateListCounters() {
  var n = getMyList().length;
  $$(".js-list-count").forEach(function (el) {
    el.textContent = n;
    el.classList.toggle("is-empty", n === 0);
  });
}

function refreshListButtons(id) {
  var added = isInMyList(id);
  $$('[data-list="' + id + '"]').forEach(function (btn) {
    btn.classList.toggle("is-added", added);
    var icon = btn.querySelector("i");
    if (icon) {
      icon.className = added ? "fa-solid fa-check" : "fa-solid fa-plus";
    }
    btn.setAttribute("aria-label",
      (added ? "Remove " : "Add ") + (findMovie(id) ? findMovie(id).title : "title") + " to My List");
  });
}

// little pulse on the navbar heart when something gets added
function bumpNavHeart() {
  var heart = $(".js-nav-heart");
  if (!heart) return;
  heart.classList.remove("bump");
  void heart.offsetWidth;      // forces the animation to restart
  heart.classList.add("bump");
}




function popToast(message, kind) {
  var tray = $("#toastTray");
  if (!tray) {
    return;
  }

  var icon = "fa-circle-check";
  if (kind === "warn") icon = "fa-circle-minus";
  if (kind === "error") icon = "fa-triangle-exclamation";

  var t = document.createElement("div");
  t.className = "k-toast " + (kind || "good");
  t.innerHTML =
    '<i class="fa-solid ' + icon + '"></i>' +
    '<span>' + message + "</span>" +
    '<button class="k-toast__x" aria-label="Dismiss message">&times;</button>';

  tray.appendChild(t);

  // let it animate in first, then auto-remove
  setTimeout(function () { t.classList.add("show"); }, 20);

  var kill = function () {
    t.classList.remove("show");
    setTimeout(function () { t.remove(); }, 350);
  };

  t.querySelector(".k-toast__x").addEventListener("click", kill);
  setTimeout(kill, 3400);

  if (kind !== "error") bumpNavHeart();
}




function makeCard(movie, index) {
  var delay = (index % 6) * 60;   // stagger the reveal

  var html = "";
  html += '<article class="k-card reveal" data-id="' + movie.id + '" style="transition-delay:' + delay + 'ms">';
  html += '  <div class="k-card__art">';
  html += '    <img src="' + movie.poster + '" alt="Poster artwork for ' + movie.title + '" loading="lazy">';
  html += '    <span class="k-card__match">' + movie.match + "% match</span>";
  html += '    <button class="k-card__list" type="button" data-list="' + movie.id + '" aria-label="Add ' + movie.title + ' to My List"><i class="fa-solid fa-plus"></i></button>';
  html += '    <span class="k-card__play" aria-hidden="true"><i class="fa-solid fa-play"></i></span>';
  html += '  </div>';
  html += '  <div class="k-card__meta">';
  html += "    <h3>" + movie.title + "</h3>";
  html += '    <p class="k-card__tags"><span>' + movie.year + "</span><span>" + movie.genre + "</span><span>" + movie.type + "</span></p>";
  html += '    <p class="k-card__desc">' + movie.desc + "</p>";
  html += "  </div>";
  html += "</article>";

  return html;
}

// used by browse.html - bigger card with a button
function makeBigCard(movie, index) {
  var delay = (index % 9) * 45;
  var card = document.createElement("article");
  card.className = "k-card k-card--big reveal";
  card.setAttribute("data-id", movie.id);
  card.style.transitionDelay = delay + "ms";

  card.innerHTML =
    '<div class="k-card__art">' +
      '<img src="' + movie.poster + '" alt="Poster artwork for ' + movie.title + '" loading="lazy">' +
      '<span class="k-card__match">' + movie.match + "% match</span>" +
      '<button class="k-card__list" type="button" data-list="' + movie.id + '" aria-label="Add ' + movie.title + ' to My List"><i class="fa-solid fa-plus"></i></button>' +
      '<span class="k-card__play" aria-hidden="true"><i class="fa-solid fa-play"></i></span>' +
    "</div>" +
    '<div class="k-card__meta">' +
      "<h3>" + movie.title + "</h3>" +
      '<p class="k-card__tags"><span>' + movie.year + "</span><span>" + movie.genre + "</span><span>" + movie.duration + "</span></p>" +
      '<p class="k-card__desc">' + movie.desc + "</p>" +
      '<button class="k-btn k-btn--ghost k-btn--sm" type="button" data-open="' + movie.id + '">More info</button>' +
    "</div>";

  return card;
}




function buildRow(rowKey, limit) {
  var wrap = document.createElement("section");
  wrap.className = "k-row";
  wrap.setAttribute("aria-label", ROWS[rowKey] || rowKey);

  var head = document.createElement("div");
  head.className = "k-row__head";
  head.innerHTML =
    "<h2>" + (ROWS[rowKey] || rowKey) + "</h2>" +
    '<div class="k-row__arrows">' +
      '<button class="k-arrow" data-dir="-1" aria-label="Scroll left"><i class="fa-solid fa-chevron-left"></i></button>' +
      '<button class="k-arrow" data-dir="1" aria-label="Scroll right"><i class="fa-solid fa-chevron-right"></i></button>' +
    "</div>";
  wrap.appendChild(head);

  var track = document.createElement("div");
  track.className = "k-row__track";

  var count = 0;
  var html = "";

  for (var i = 0; i < CATALOGUE.length; i++) {
    var m = CATALOGUE[i];
    if (m.rows.indexOf(rowKey) !== -1) {
      if (limit && count >= limit) break;
      html += makeCard(m, count);
      count++;
    }
  }

  if (count === 0) {
    track.innerHTML = '<p class="k-empty-line">Nothing here yet.</p>';
  } else {
    track.innerHTML = html;
  }

  wrap.appendChild(track);
  return wrap;
}

function renderHomeRows() {
  var zone = $("#rowZone");
  if (!zone) return;

  var order = ["trending", "new", "popular", "docs", "learning"];

  // a small loop so we don't repeat ourselves five times
  for (var i = 0; i < order.length; i++) {
    zone.appendChild(buildRow(order[i], 8));
  }

  // "Recommended for you" - a cheap trick: picks 6 titles at random
  zone.appendChild(buildRecommended());
}

function buildRecommended() {
  var pool = CATALOGUE.slice();          // copy, otherwise we shuffle the original
  var picked = [];

  // shuffle-ish and grab six
  while (picked.length < 6 && pool.length > 0) {
    var r = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(r, 1)[0]);
  }

  var wrap = document.createElement("section");
  wrap.className = "k-row";
  wrap.setAttribute("aria-label", "Recommended for you");
  wrap.innerHTML =
    '<div class="k-row__head"><h2>Recommended for you</h2>' +
    '<div class="k-row__arrows">' +
      '<button class="k-arrow" data-dir="-1" aria-label="Scroll left"><i class="fa-solid fa-chevron-left"></i></button>' +
      '<button class="k-arrow" data-dir="1" aria-label="Scroll right"><i class="fa-solid fa-chevron-right"></i></button>' +
    "</div></div>";

  var track = document.createElement("div");
  track.className = "k-row__track";
  for (var i = 0; i < picked.length; i++) {
    track.innerHTML += makeCard(picked[i], i);
  }
  wrap.appendChild(track);

  return wrap;
}

function initHero() {
  var hero = $("#hero");
  if (!hero) return;

  var bg = hero.querySelector(".hero__bg");
  var titleEl = hero.querySelector(".hero__title");
  var blurbEl = hero.querySelector(".hero__blurb");
  var metaEl = hero.querySelector(".hero__meta");
  var dotsEl = hero.querySelector(".hero__dots");
  var playBtn = hero.querySelector(".js-hero-play");
  var listBtn = hero.querySelector(".js-hero-list");

  var idx = 0;
  var timer = null;
  var heroMounted = false;

  function paint() {
    var item = FEATURED[idx];
    var movie = findMovie(item.id);

    bg.style.backgroundImage = "url('" + item.banner + "')";
    bg.classList.remove("ken");
    void bg.offsetWidth;
    bg.classList.add("ken");

    titleEl.textContent = movie.title;
    blurbEl.textContent = item.blurb;
    metaEl.innerHTML =
      "<span>" + movie.year + "</span>" +
      "<span>" + movie.genre + "</span>" +
      "<span>" + movie.duration + "</span>" +
      '<span class="k-chip">' + movie.rating + "</span>";

    playBtn.setAttribute("data-open", movie.id);
    listBtn.setAttribute("data-list", movie.id);

    $$(".hero__dot").forEach(function (d, i) {
      d.classList.toggle("on", i === idx);
    });

    heroMounted = true;
  }

  // build the little dots
  var dotHtml = "";
  for (var i = 0; i < FEATURED.length; i++) {
    dotHtml += '<button class="hero__dot' + (i === 0 ? " on" : "") + '" data-go="' + i + '" aria-label="Show featured title ' + (i + 1) + '"></button>';
  }
  dotsEl.innerHTML = dotHtml;

  dotsEl.addEventListener("click", function (ev) {
    var b = ev.target.closest(".hero__dot");
    if (!b) return;
    idx = parseInt(b.getAttribute("data-go"), 10);
    paint();
    restart();
  });

  function next() {
    idx = idx + 1;
    if (idx >= FEATURED.length) idx = 0;
    paint();
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(next, 7000);
  }

  paint();
  restart();

  
  hero.addEventListener("mouseenter", function () { clearInterval(timer); });
  hero.addEventListener("mouseleave", restart);
}




var titleModal = null;      // bootstrap modal instance

function injectModal() {
  if ($("#titleModal")) return;

  var shell = document.createElement("div");
  shell.className = "modal fade";
  shell.id = "titleModal";
  shell.tabIndex = -1;
  shell.setAttribute("aria-hidden", "true");
  shell.setAttribute("aria-labelledby", "titleModalHeading");

  shell.innerHTML =
    '<div class="modal-dialog modal-dialog-centered modal-lg">' +
      '<div class="modal-content k-modal">' +
        '<button type="button" class="k-modal__x" data-bs-dismiss="modal" aria-label="Close title details">&times;</button>' +
        '<div id="modalBody" class="k-modal__body"></div>' +
      "</div>" +
    "</div>";

  document.body.appendChild(shell);
  titleModal = new bootstrap.Modal(shell);

  // stop the video when the modal closes, otherwise it keeps playing
  shell.addEventListener("hidden.bs.modal", function () {
    var holder = $("#modalVideo");
    if (holder) holder.innerHTML = "";
  });
}

function openTitle(id) {
  var m = findMovie(id);
  if (!m || !titleModal) return;

  var attribution = ATTRIBUTIONS[m.trailer];

  var body = "";
  body += '<div class="k-modal__top">';
  body += '  <img src="' + m.poster + '" alt="Poster artwork for ' + m.title + '" class="k-modal__poster">';
  body += "  <div class=\"k-modal__info\">";
  body += "    <p class=\"k-modal__kicker\">" + m.type + " &middot; " + m.genre + "</p>";
  body += '    <h2 id="titleModalHeading">' + m.title + "</h2>";
  body += "    <p class=\"k-modal__meta\"><span>" + m.year + "</span><span>" + m.duration + "</span><span>" + m.rating + '</span><span class="k-match">' + m.match + "% match</span></p>";
  body += "    <p class=\"k-modal__desc\">" + m.desc + "</p>";
  body += '    <p class="k-modal__cast"><strong>Cast:</strong> ' + m.cast + "</p>";
  body += '    <div class="k-modal__actions">';
  body += '      <button class="k-btn k-btn--primary js-watch" type="button"><i class="fa-solid fa-play"></i> Watch Now</button>';
  body += '      <button class="k-btn k-btn--ghost js-modal-list" type="button" data-list="' + m.id + '"><i class="fa-solid fa-plus"></i> My List</button>';
  body += "    </div>";
  body += "  </div>";
  body += "</div>";

  body += '<div class="k-modal__video" id="modalVideo">';
  body += '  <div class="k-video-poster" style="background-image:url(' + (m.poster) + ')">';
  body += '    <button class="k-video-play js-watch" type="button" aria-label="Play the sample trailer for ' + m.title + '"><i class="fa-solid fa-play"></i></button>';
  body += "    <p>Sample trailer &mdash; press play</p>";
  body += "  </div>";
  body += "</div>";

  if (attribution) {
    body += '<p class="k-credit">Trailer: <strong>' + attribution.name + "</strong> by " + attribution.by +
            " &mdash; used under " + attribution.licence + " (Creative Commons). Shown here as a stand-in for our own trailer.</p>";
  }

  $("#modalBody").innerHTML = body;

  
  $$("#modalBody .js-watch").forEach(function (b) {
    b.addEventListener("click", function () { playTrailer(m); });
  });

  refreshListButtons(m.id);
  titleModal.show();
}

function playTrailer(m) {
  var holder = $("#modalVideo");
  if (!holder) return;

  holder.innerHTML =
    '<div class="k-video-frame">' +
      '<iframe src="https://www.youtube-nocookie.com/embed/' + m.trailer + "?autoplay=1&rel=0" +
      '" title="Sample trailer for ' + m.title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
      "allowfullscreen></iframe>" +
    "</div>";
}




var browseState = {
  q: "",
  genre: "All",
  type: "All",
  year: "All",
  sort: "match"
};

function initBrowse() {
  var grid = $("#catalogueGrid");
  if (!grid) return;

  var search = $("#searchInput");
  var typeSel = $("#typeFilter");
  var yearSel = $("#yearFilter");
  var sortSel = $("#sortFilter");
  var reset = $("#resetFilters");
  var countEl = $("#resultCount");
  var chips = $$(".genre-chip");

  // build the year dropdown from the data so it is never out of date
  var years = [];
  CATALOGUE.forEach(function (m) {
    if (years.indexOf(m.year) === -1) years.push(m.year);
  });
  years.sort(function (a, b) { return b - a; });
  years.forEach(function (y) {
    var o = document.createElement("option");
    o.value = y;
    o.textContent = y;
    yearSel.appendChild(o);
  });

  function readChips() {
    var active = $$(".genre-chip.is-on")[0];
    browseState.genre = active ? active.getAttribute("data-genre") : "All";
  }

  function draw() {
    var list = CATALOGUE.slice();

    // --- filtering ---
    list = list.filter(function (m) {
      var q = browseState.q.toLowerCase();
      var hitText = m.title.toLowerCase().indexOf(q) > -1 ||
                    m.desc.toLowerCase().indexOf(q) > -1;
      var hitGenre = browseState.genre === "All" || m.genre === browseState.genre;
      var hitType = browseState.type === "All" || m.type === browseState.type;
      var hitYear = browseState.year === "All" || String(m.year) === String(browseState.year);
      return hitText && hitGenre && hitType && hitYear;
    });

    
    if (browseState.sort === "match") {
      list.sort(function (a, b) { return b.match - a.match; });
    } else if (browseState.sort === "newest") {
      list.sort(function (a, b) { return b.year - a.year; });
    } else if (browseState.sort === "oldest") {
      list.sort(function (a, b) { return a.year - b.year; });
    } else if (browseState.sort === "az") {
      list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    }

    grid.innerHTML = "";

    if (list.length === 0) {
      grid.innerHTML =
        '<div class="k-noresults">' +
          '<i class="fa-solid fa-magnifying-glass"></i>' +
          "<h3>No titles matched</h3>" +
          "<p>Try a shorter search word, or reset the filters to see everything again.</p>" +
          '<button class="k-btn k-btn--primary" id="clearAll" type="button">Reset filters</button>' +
        "</div>";
      $("#clearAll").addEventListener("click", doReset);
    } else {
      list.forEach(function (m, i) {
        grid.appendChild(makeBigCard(m, i));
      });
    }

    countEl.textContent = list.length + (list.length === 1 ? " title" : " titles");
    observeNewReveals();
  }

  function doReset() {
    browseState.q = "";
    browseState.genre = "All";
    browseState.type = "All";
    browseState.year = "All";
    browseState.sort = "match";
    search.value = "";
    typeSel.value = "All";
    yearSel.value = "All";
    sortSel.value = "match";
    chips.forEach(function (c) {
      c.classList.toggle("is-on", c.getAttribute("data-genre") === "All");
    });
    draw();
    popToast("Filters reset", "good");
  }

  search.addEventListener("input", debounce(function () {
    browseState.q = search.value.trim();
    draw();
  }, 220));

  typeSel.addEventListener("change", function () {
    browseState.type = typeSel.value;
    draw();
  });

  yearSel.addEventListener("change", function () {
    browseState.year = yearSel.value;
    draw();
  });

  sortSel.addEventListener("change", function () {
    browseState.sort = sortSel.value;
    draw();
  });

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.classList.remove("is-on"); });
      c.classList.add("is-on");
      readChips();
      draw();
    });
  });

  reset.addEventListener("click", doReset);

  readChips();
  draw();
}




function loadChart() {
  var box = $("#chartZone");
  if (!box) return;

  var status = $("#chartStatus");

  
  var sk = '<section class="k-row"><div class="k-row__head"><h2>Top 8 this week</h2></div><div class="k-row__track">';
  for (var s = 0; s < 4; s++) {
    sk += '<div class="k-skel"><span class="k-skel__block"></span><span class="k-skel__line"></span><span class="k-skel__line short"></span></div>';
  }
  sk += "</div></section>";
  box.innerHTML = sk;
  status.innerHTML = '<span class="k-loading"><span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading this week\'s chart&hellip;</span>';

  // extremely old browsers (and a couple of locked-down file:// setups) have
  // no fetch at all - fall straight through to the offline copy
  if (typeof fetch !== "function") {
    status.innerHTML =
      '<span class="k-warn"><i class="fa-solid fa-triangle-exclamation"></i> ' +
      "This browser cannot load JSON files, so the saved offline chart is shown instead.</span>";
    paintChartFallback();
    return;
  }

  fetch("data/trending-now.json")
    .then(function (res) {
      if (!res.ok) {
        throw new Error("Server replied with " + res.status);
      }
      return res.json();
    })
    .then(function (data) {
      paintChart(data);
      status.innerHTML = '<span class="k-ok"><i class="fa-solid fa-circle-check"></i> Chart updated ' +
                         data.generated.substring(0, 10) + " &middot; region: " + data.region + "</span>";
    })
    .catch(function (err) {
      // this is what happens when the page is opened straight from the
      // hard drive with file:// - the browser blocks reading local JSON
      console.warn("chart fetch failed:", err);
      status.innerHTML =
        '<span class="k-warn"><i class="fa-solid fa-triangle-exclamation"></i> ' +
        "Could not load the live chart (" + err.message + "). " +
        "Showing our saved offline list instead.</span>";
      paintChartFallback();
    });
}

function paintChart(data) {
  var box = $("#chartZone");
  var track = document.createElement("div");
  track.className = "k-row__track k-row__track--chart";

  data.chart.forEach(function (row, i) {
    var m = findMovie(row.id);
    if (!m) return;                       // skip anything we don't recognise

    var arrow = "";
    if (row.change === "up") arrow = '<i class="fa-solid fa-arrow-trend-up up"></i>';
    else if (row.change === "down") arrow = '<i class="fa-solid fa-arrow-trend-down down"></i>';
    else if (row.change === "new") arrow = '<i class="fa-solid fa-bolt new"></i>';

    track.innerHTML +=
      '<article class="k-chart-card reveal" data-id="' + m.id + '" style="transition-delay:' + (i * 55) + 'ms">' +
        '<span class="k-chart-rank">' + row.rank + "</span>" +
        '<img src="' + m.poster + '" alt="Poster artwork for ' + m.title + '" loading="lazy">' +
        '<div class="k-chart-meta"><h3>' + m.title + '</h3>' +
          "<p>" + m.genre + " &middot; " + m.year + " " + arrow + "</p>" +
          '<span class="k-chart-score">' + row.score.toLocaleString() + " plays</span>" +
        "</div>" +
      "</article>";
  });

  box.innerHTML = '<section class="k-row" aria-label="Top 8 this week"><div class="k-row__head"><h2>Top 8 this week</h2>' +
                  '<span class="k-row__badge">live from trending-now.json</span></div></section>';
  box.querySelector(".k-row").appendChild(track);
  observeNewReveals();
}

function paintChartFallback() {
  // backup plan that still shows the concept using the local array
  var box = $("#chartZone");
  var pool = CATALOGUE.slice().sort(function (a, b) { return b.match - a.match; }).slice(0, 8);

  var track = document.createElement("div");
  track.className = "k-row__track k-row__track--chart";

  pool.forEach(function (m, i) {
    track.innerHTML +=
      '<article class="k-chart-card reveal" data-id="' + m.id + '" style="transition-delay:' + (i * 55) + 'ms">' +
        '<span class="k-chart-rank">' + (i + 1) + "</span>" +
        '<img src="' + m.poster + '" alt="Poster artwork for ' + m.title + '" loading="lazy">' +
        '<div class="k-chart-meta"><h3>' + m.title + '</h3><p>' + m.genre + " &middot; " + m.year + "</p>" +
          '<span class="k-chart-score">offline copy</span></div>' +
      "</article>";
  });

  box.innerHTML = '<section class="k-row" aria-label="Top 8 offline"><div class="k-row__head"><h2>Top 8 this week</h2>' +
                  '<span class="k-row__badge off">offline copy</span></div></section>';
  box.querySelector(".k-row").appendChild(track);
  observeNewReveals();
}




function renderWatchlist() {
  var grid = $("#listGrid");
  if (!grid) return;          
  var ids = getMyList();
  var emptyBox = $("#listEmpty");
  var stats = $("#listStats");
  var clearBtn = $("#clearList");

  grid.innerHTML = "";

  if (ids.length === 0) {
    if (emptyBox) emptyBox.hidden = false;
    if (stats) stats.hidden = true;
    if (clearBtn) clearBtn.hidden = true;
    return;
  }

  if (emptyBox) emptyBox.hidden = true;
  if (stats) stats.hidden = false;
  if (clearBtn) clearBtn.hidden = false;

  var films = 0, series = 0;

  ids.forEach(function (id, i) {
    var m = findMovie(id);
    if (!m) return;
    if (m.type === "Film") films++;
    if (m.type === "Series") series++;
    grid.appendChild(makeBigCard(m, i));
  });

  $("#statCount").textContent = ids.length;
  $("#statFilms").textContent = films;
  $("#statSeries").textContent = series;

  if (!clearBtn.dataset.wired) {
    clearBtn.dataset.wired = "yes";
    clearBtn.addEventListener("click", function () {
      if (confirm("Remove every title from My List?")) {
        saveMyList([]);
        renderWatchlist();
        $$(".k-card__list").forEach(function (b) {
          b.classList.remove("is-added");
          b.querySelector("i").className = "fa-solid fa-plus";
        });
        popToast("My List cleared", "warn");
      }
    });
  }

  observeNewReveals();
}




var revealWatcher = null;

function initReveal() {
  revealWatcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        revealWatcher.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  observeNewReveals();
}


function observeNewReveals() {
  if (!revealWatcher) return;
  $$(".reveal:not(.in)").forEach(function (el) {
    revealWatcher.observe(el);
  });
}

function initNav() {
  var nav = $("#topNav");
  if (!nav) return;

  var progress = $("#scrollProgress");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle("is-stuck", y > 40);

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? (y / h) * 100 : 0;
      progress.style.width = pct + "%";
    }

    var top = $("#toTop");
    if (top) top.classList.toggle("show", y > 620);
  }

  window.addEventListener("scroll", onScroll);
  onScroll();

  var toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function initGlobalClicks() {
  document.addEventListener("click", function (ev) {
    // add / remove from My List (cards, modal, hero)
    var listBtn = ev.target.closest("[data-list]");
    if (listBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      toggleMyList(listBtn.getAttribute("data-list"));
      return;
    }

    // open the details modal
    var opener = ev.target.closest("[data-open]");
    if (opener) {
      ev.preventDefault();
      openTitle(opener.getAttribute("data-open"));
      return;
    }

    // the whole card is also clickable
    var card = ev.target.closest(".k-card, .k-chart-card");
    if (card && card.getAttribute("data-id")) {
      openTitle(card.getAttribute("data-id"));
      return;
    }

    // row scroll arrows
    var arrow = ev.target.closest(".k-arrow");
    if (arrow) {
      var track = arrow.closest(".k-row").querySelector(".k-row__track");
      var dir = parseInt(arrow.getAttribute("data-dir"), 10);
      track.scrollBy({ left: dir * 640, behavior: "smooth" });
      return;
    }

    // mobile nav auto-close after picking a link
    var navLink = ev.target.closest(".navbar .nav-link, .navbar .k-btn");
    if (navLink) {
      var openMenu = $(".navbar-collapse.show");
      var collapse = openMenu ? bootstrap.Collapse.getInstance(openMenu) : null;
      if (collapse) collapse.hide();
    }
  });
}

function initRipples() {
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".k-btn");
    if (!btn) return;

    var r = document.createElement("span");
    r.className = "k-ripple";
    var box = btn.getBoundingClientRect();
    r.style.left = (ev.clientX - box.left) + "px";
    r.style.top = (ev.clientY - box.top) + "px";
    btn.appendChild(r);
    setTimeout(function () { r.remove(); }, 620);
  });
}

function initPreloader() {
  var pre = $("#preloader");
  if (!pre) return;

  window.addEventListener("load", function () {
    setTimeout(function () {
      pre.classList.add("done");
      setTimeout(function () { pre.remove(); }, 700);
    }, 550);
  });

  // safety net - never trap the user behind the splash
  setTimeout(function () {
    if (document.body.contains(pre)) pre.classList.add("done");
  }, 4000);
}

function initYear() {
  $$(".js-year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}

// numbers on the about page that count up when you scroll to them
function initCounters() {
  var nums = $$("[data-count]");
  if (!nums.length) return;

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;

      var el = en.target;
      var target = parseInt(el.getAttribute("data-count"), 10);
      var current = 0;
      var step = Math.max(1, Math.round(target / 45));

      var tick = setInterval(function () {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(tick);
        }
        el.textContent = current.toLocaleString();
      }, 24);

      watcher.unobserve(el);
    });
  }, { threshold: 0.5 });

  nums.forEach(function (n) { watcher.observe(n); });
}

function initNewsletter() {
  var f = $("#miniSignup");
  if (!f) return;

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("#miniEmail");
    var out = $("#miniSignupMsg");

    if (email.value.indexOf("@") === -1 || email.value.length < 5) {
      out.className = "k-form-msg bad";
      out.textContent = "That does not look like an email address yet.";
      return;
    }

    out.className = "k-form-msg good";
    out.textContent = "Thanks! You are on the list - check your inbox on Friday.";
    f.reset();
  });
}




var THEME_KEY = "pono_theme";

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function paintThemeButton(btn, theme) {
  btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
}

function initTheme() {
  var btn = $("#themeToggle");
  if (!btn) return;   // not every page has to show the switch

  // the little script in <head> already picked the theme, we just sync up
  paintThemeButton(btn, currentTheme());

  btn.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    paintThemeButton(btn, next);

    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) { /* storage blocked, the choice just won't stick around */ }

    popToast(next === "dark" ? "Dark mode on" : "Light mode on", "good");
  });
}




document.addEventListener("DOMContentLoaded", function () {
  injectModal();
  initPreloader();
  initNav();
  initTheme();
  initGlobalClicks();
  initRipples();
  initReveal();
  initYear();
  initCounters();
  initNewsletter();

  updateListCounters();

  // page specific jobs - each of these returns straight away if the
  // elements they need are not on the page
  initHero();
  renderHomeRows();
  loadChart();
  initBrowse();
  renderWatchlist();

  // paint the correct +/check state on the very first render
  getMyList().forEach(function (id) {
    refreshListButtons(id);
  });

  observeNewReveals();
});
