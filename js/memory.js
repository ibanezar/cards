/* Pokémon Memory — preprosta igra spomina. Slike: PokeAPI/sprites (official artwork), shranjene lokalno v images/memory/. */
(function () {
  // zbirka 30 Pokémonov: v vsaki igri se naključno izbere drugačen nabor
  const MONS = [
    ["pikachu", "#ffd60a"], ["charizard", "#ff7a1a"], ["bulbasaur", "#22ff88"], ["squirtle", "#00e5ff"],
    ["eevee", "#d9a066"], ["mewtwo", "#c4a3ff"], ["gengar", "#9b5cff"], ["snorlax", "#7fd6e8"],
    ["jigglypuff", "#ff8cc6"], ["lucario", "#6aa7ff"], ["gyarados", "#4d9bff"], ["mew", "#ffb3e6"],
    ["charmander", "#ff9a52"], ["blastoise", "#5cc8ff"], ["venusaur", "#5fe08a"], ["meowth", "#ffe58a"],
    ["psyduck", "#ffd23f"], ["abra", "#e0b3ff"], ["lapras", "#4fd0ff"], ["dragonite", "#ffb347"],
    ["togepi", "#ffd9ec"], ["umbreon", "#6c6cff"], ["espeon", "#ff9fd0"], ["tyranitar", "#7fcf7a"],
    ["gardevoir", "#7be8c0"], ["rayquaza", "#3ddc97"], ["piplup", "#58b8ff"], ["greninja", "#4a7bff"],
    ["sylveon", "#ff9ccf"], ["mimikyu", "#ffd75e"],
  ];
  const $ = (s) => document.querySelector(s);
  const board = $("#board");
  let pairs = 8, first = null, lock = false, moves = 0, miss = 0, matched = 0, t0 = 0, timer = null;
  let soundOn = localStorage.getItem("memory_sound") !== "0";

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

  // ---- zvok (Web Audio, brez datotek) ----
  let ac = null;
  function tone(freq, start, dur, type, vol) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + start;
      o.type = type || "square"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const sfx = {
    flip: () => tone(520, 0, 0.07, "triangle", 0.1),
    match: () => { tone(660, 0, 0.12, "square", 0.1); tone(880, 0.1, 0.18, "square", 0.1); },
    wrong: () => { tone(220, 0, 0.16, "sawtooth", 0.09); tone(165, 0.13, 0.22, "sawtooth", 0.09); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.22, "square", 0.1)),
  };
  function showSound() {
    const b = $("#sound");
    b.textContent = soundOn ? "🔊" : "🔇";
    b.setAttribute("aria-pressed", String(soundOn));
    b.setAttribute("aria-label", soundOn ? "Zvok vklopljen" : "Zvok izklopljen");
  }
  $("#sound").addEventListener("click", () => {
    soundOn = !soundOn; try { localStorage.setItem("memory_sound", soundOn ? "1" : "0"); } catch (e) {}
    showSound(); sfx.flip();
  });
  showSound();

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function tick() { $("#time").textContent = fmt(Math.floor((Date.now() - t0) / 1000)); }
  function stopTimer() { clearInterval(timer); timer = null; }

  function newGame() {
    stopTimer();
    first = null; lock = false; moves = 0; miss = 0; matched = 0; t0 = 0;
    $("#moves").textContent = "0"; $("#miss").textContent = "0"; $("#time").textContent = "0:00"; showBest();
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
    sfx.flip();
    if (!first) { first = card; return; }
    moves++; $("#moves").textContent = moves;
    const a = first; first = null;
    if (a.dataset.name === card.dataset.name) {
      [a, card].forEach((c) => { c.classList.remove("open"); c.classList.add("done"); });
      if (++matched === pairs) win(); else sfx.match();
    } else {
      lock = true; miss++; $("#miss").textContent = miss;
      setTimeout(sfx.wrong, 250);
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
    $("#winText").textContent = "Vse pare si našla v " + moves + " potezah (" + miss + (miss === 1 ? " napaka" : miss === 2 ? " napaki" : " napak") + ") in " + fmt(time) + ".";
    $("#winBest").textContent = better ? "🔥 Nov rekord!" : "";
    showBest(); sfx.win();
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
