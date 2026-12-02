/* MM6 Walkthrough — rendering, search, filters, localStorage progress */
(function () {
  "use strict";

  var data = window.MM6_DATA;
  var STORAGE_KEY = "mm6-walkthrough-progress-v1";
  var content = document.getElementById("content");
  var searchInput = document.getElementById("search");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var progressFill = document.getElementById("progress-fill");
  var progressLabel = document.getElementById("progress-label");
  var progressBar = progressFill.parentNode;

  var state = { filter: "all", query: "" };
  var progress = loadProgress();
  var allIds = {};
  data.parts.forEach(function (p) {
    p.quests.forEach(function (q) { allIds[q.id] = true; });
  });

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) { /* private mode — progress just won't persist */ }
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function checkIcon() {
    return '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 4.8 9.2 10 3.5"/></svg>';
  }

  function questMatches(q, query) {
    if (!query) return true;
    var hay = [q.title, q.received, q.location, q.problems, q.difficulty, q.description]
      .join(" ")
      .toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function passesFilter(q, done) {
    if (state.filter === "required") return q.required;
    if (state.filter === "done") return done;
    if (state.filter === "todo") return !done;
    return true;
  }

  function render() {
    var query = state.query.trim().toLowerCase();
    var html = [];

    data.parts.forEach(function (part) {
      var questsHtml = [];
      var visibleCount = 0;

      part.quests.forEach(function (q) {
        var done = !!progress[q.id];
        var visible = passesFilter(q, done) && questMatches(q, query);
        if (!visible) return;
        visibleCount++;

        var badge = q.required ? '<span class="badge">Required</span>' : "";
        var metaRows = "";
        if (q.received) metaRows += '<div class="meta-row"><dt>From</dt><dd>' + esc(q.received) + "</dd></div>";
        if (q.location) metaRows += '<div class="meta-row"><dt>Where</dt><dd>' + esc(q.location) + "</dd></div>";
        if (q.difficulty) metaRows += '<div class="meta-row"><dt>Difficulty</dt><dd>' + esc(q.difficulty) + "</dd></div>";
        if (q.problems && q.problems.toLowerCase() !== "none") {
          metaRows += '<div class="meta-row problems"><dt>Watch out</dt><dd>' + esc(q.problems) + "</dd></div>";
        }

        questsHtml.push(
          '<article class="quest' + (done ? " is-done" : "") + '" data-id="' + esc(q.id) + '">' +
            '<button class="quest-head" type="button" aria-expanded="false">' +
              '<span class="check" aria-hidden="true">' + checkIcon() + "</span>" +
              '<span class="quest-title">' + esc(q.title) + "</span>" +
              badge +
              '<span class="chevron" aria-hidden="true"></span>' +
            "</button>" +
            '<div class="quest-body"><div class="quest-body-inner"><div class="quest-body-content">' +
              (metaRows ? '<dl class="meta">' + metaRows + "</dl>" : "") +
              (q.description ? "<p>" + esc(q.description) + "</p>" : "") +
            "</div></div></div>" +
          "</article>"
        );
      });

      if (visibleCount === 0) return;

      var interludeHtml = "";
      if (part.interlude && !query && state.filter === "all") {
        interludeHtml =
          '<aside class="interlude"><span class="interlude-label">Interlude</span>' +
          part.interlude.text.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
          "</aside>";
      }

      html.push(
        '<section class="part" id="' + esc(part.id) + '">' +
          '<header class="part-head">' +
            '<span class="part-num">' + esc(part.num) + "</span>" +
            '<h2 class="part-title">' + esc(part.title) + "</h2>" +
            (part.level ? '<span class="part-level">' + esc(part.level) + "</span>" : "") +
          "</header>" +
          questsHtml.join("") +
          interludeHtml +
        "</section>"
      );
    });

    content.innerHTML = html.length
      ? html.join("")
      : '<p class="empty">No quests match your search.</p>';

    updateProgress();
  }

  function updateProgress() {
    var done = 0;
    for (var id in progress) {
      if (progress[id] && allIds[id]) done++;
    }
    var total = Object.keys(allIds).length;
    progressFill.style.width = total ? (done / total) * 100 + "%" : "0%";
    progressLabel.textContent = done + " / " + total + " complete";
    progressBar.setAttribute("aria-valuenow", String(done));
    progressBar.setAttribute("aria-valuemax", String(total));
  }

  // --- Events ---

  content.addEventListener("click", function (e) {
    var head = e.target.closest(".quest-head");
    if (!head) return;
    var article = head.parentNode;
    var isOpen = article.classList.toggle("is-open");
    head.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  // Swipe/tap on the check box toggles done without expanding.
  content.addEventListener("click", function (e) {
    var check = e.target.closest(".check");
    if (!check) return;
    e.stopPropagation();
    var article = check.closest(".quest");
    var id = article.getAttribute("data-id");
    var nowDone = !article.classList.contains("is-done");
    article.classList.toggle("is-done", nowDone);
    if (nowDone) progress[id] = 1;
    else delete progress[id];
    saveProgress();
    applyFilterVisibility(id, nowDone);
    updateProgress();
  }, true);

  function applyFilterVisibility(id, done) {
    if (state.filter === "all" || state.filter === "required") return;
    var wantVisible = state.filter === "done" ? done : !done;
    if (!wantVisible) {
      var el = content.querySelector('.quest[data-id="' + id + '"]');
      if (el) {
        el.remove();
        maybeShowEmpty();
      }
    }
  }

  function maybeShowEmpty() {
    if (!content.querySelector(".quest") && !content.querySelector(".empty")) {
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "No quests match your search.";
      content.appendChild(p);
    }
  }

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    render();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      state.filter = chip.getAttribute("data-filter");
      render();
    });
  });

  render();
})();
