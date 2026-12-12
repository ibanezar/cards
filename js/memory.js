/* Pokémon Memory — preprosta igra spomina. Slike: PokeAPI/sprites (official artwork), shranjene lokalno v images/memory/. */
(function () {
  const MONS = [
    ["pikachu", "#ffd60a"], ["charizard", "#ff7a1a"], ["bulbasaur", "#22ff88"], ["squirtle", "#00e5ff"],
    ["eevee", "#d9a066"], ["mewtwo", "#c4a3ff"], ["gengar", "#9b5cff"], ["snorlax", "#7fd6e8"],
    ["jigglypuff", "#ff8cc6"], ["lucario", "#6aa7ff"], ["gyarados", "#4d9bff"], ["mew", "#ffb3e6"],
  ];
  const $ = (s) => document.querySelector(s);
  const board = $("#board");
  let pairs = 8, first = null, lock = false, moves = 0, matched = 0, t0 = 0, timer = null;

  // tema je skupna z glavno stranjo
  try { const t = JSON.parse(localStorage.getItem("cards_theme")); if (t) document.documentElement.setAttribute("data-theme", t); } catch (e) {}
  $("#themeToggle").addEventListener("click", () => {
    const n = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", n);
    try { localStorage.setItem("cards_theme", JSON.stringify(n)); } catch (e) {}
  });

  const fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const bestKey = () => "memory_best_" + pairs;
  const loadBest = () => { try { return JSON.parse(localStorage.getItem(bestKey())); } catch (e) { return null; } };
  function showBest() { const b = loadBest(); $("#best").textContent = b ? b.moves + " p · " + fmt(b.time) : "—"; }

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function tick() { $("#time").textContent = fmt(Math.floor((Date.now() - t0) / 1000)); }
  function stopTimer() { clearInterval(timer); timer = null; }

  function newGame() {
    stopTimer();
    first = null; lock = false; moves = 0; matched = 0; t0 = 0;
    $("#moves").textContent = "0"; $("#time").textContent = "0:00"; showBest();
    const chosen = shuffle(MONS.slice()).slice(0, pairs);
    const deck = shuffle(chosen.flatMap((m) => [m, m]));
    board.style.setProperty("--cols", pairs === 6 ? 3 : 4);
    board.innerHTML = "";
    deck.forEach((m, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "mem-card"; b.dataset.name = m[0];
      b.setAttribute("aria-label", "Karta " + (i + 1));
      b.innerHTML = '<div class="mem-inner"><div class="mem-face mem-back-face"></div>' +
        '<div class="mem-face mem-front" style="--c:' + m[1] + '"><img src="images/memory/' + m[0] + '.png" alt="" draggable="false" /></div></div>';
      b.addEventListener("click", () => flip(b));
      board.appendChild(b);
    });
  }

  function flip(card) {
    if (lock || card.classList.contains("open") || card.classList.contains("done")) return;
    if (!timer) { t0 = Date.now(); timer = setInterval(tick, 500); }
    card.classList.add("open");
    card.setAttribute("aria-label", card.dataset.name);
    if (!first) { first = card; return; }
    moves++; $("#moves").textContent = moves;
    const a = first; first = null;
    if (a.dataset.name === card.dataset.name) {
      [a, card].forEach((c) => { c.classList.remove("open"); c.classList.add("done"); });
      if (++matched === pairs) win();
    } else {
      lock = true;
      [a, card].forEach((c) => c.classList.add("wrong"));
      setTimeout(() => {
        [a, card].forEach((c) => { c.classList.remove("open", "wrong"); c.setAttribute("aria-label", "Karta"); });
        lock = false;
      }, 850);
    }
  }

  function win() {
    stopTimer(); tick();
    const time = Math.floor((Date.now() - t0) / 1000);
    const old = loadBest();
    const better = !old || moves < old.moves || (moves === old.moves && time < old.time);
    if (better) { try { localStorage.setItem(bestKey(), JSON.stringify({ moves, time })); } catch (e) {} }
    $("#winText").textContent = "Vse pare si našla v " + moves + " potezah in " + fmt(time) + ".";
    $("#winBest").textContent = better ? "🔥 Nov rekord!" : "";
    showBest();
    setTimeout(() => $("#win").classList.remove("hidden"), 450);
  }

  $("#levels").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    document.querySelectorAll("#levels .tab").forEach((t) => t.classList.toggle("active", t === b));
    pairs = Number(b.dataset.pairs); newGame();
  });
  const close = () => $("#win").classList.add("hidden");
  $("#restart").addEventListener("click", newGame);
  $("#again").addEventListener("click", () => { close(); newGame(); });
  document.querySelector("[data-close-win]").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  newGame();
})();
