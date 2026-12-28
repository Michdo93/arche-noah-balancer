const $ = (id) => document.getElementById(id),
  box = $("game"),
  rand = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[rand(a.length)];
const btn = (label, action) =>
  '<button onclick="' + action + '">' + label + "</button>";
function show(html) {
  box.innerHTML = html;
}
let timer, frame;
function stop() {
  clearInterval(timer);
  cancelAnimationFrame(frame);
  document.onkeyup = document.onkeydown = null;
}
function finish(title, details, score) {
  stop();
  let record = "";
  if (score != null)
    try {
      const key = location.pathname + "-best",
        best = Math.max(score, Number(localStorage.getItem(key) || 0));
      localStorage.setItem(key, best);
      record = "<p>Punkte · " + score + " &nbsp; Rekord · " + best + "</p>";
    } catch {}
  show(
    "<h2>" + title + "</h2>" + details + record + btn("Noch einmal", "start()"),
  );
}
function board(w, h) {
  const c = $("field");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.textAlign = "center";
  g.textBaseline = "middle";
  return g;
}
function ink(g, s, x, y, size = 32, color = "#183844") {
  g.fillStyle = color;
  g.font = "bold " + size + "px system-ui";
  g.fillText(s, x, y);
}
function sky(g) {
  const bg = g.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, "#8bd4da");
  bg.addColorStop(1, "#fff0bd");
  g.fillStyle = bg;
  g.fillRect(0, 0, 640, 320);
  ink(g, "☀️", 545, 58, 66);
  ink(g, "☁️", 120, 64, 76);
  ink(g, "☁️", 390, 100, 48);
}
let animals, deck, wave;
function start() {
  stop();
  animals = Array.from("🐇🐓🐕🐑🐖🦁🐪🐘").flatMap((icon, i) => [
    [icon, i + 1],
    [icon, i + 1],
  ]);
  for (let i = animals.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [animals[i], animals[j]] = [animals[j], animals[i]];
  }
  deck = [[], [], [], []];
  wave = 0;
  render();
}
function moment() {
  return deck.reduce(
    (s, col, i) => s + col.reduce((a, t) => a + t[1], 0) * (2 * i - 3),
    0,
  );
}
function place(i) {
  deck[i].push(animals.shift());
  const tilt = moment() + wave;
  if (Math.abs(tilt) > 18)
    return finish(
      "Die Arche kippt!",
      "Neigung " + tilt + " bei einer Grenze von ±18.",
      (16 - animals.length - 1) * 100,
    );
  if (!animals.length)
    return finish(
      "Land in Sicht!",
      "Alle acht Tierpaare sind sicher.",
      1800 - 10 * Math.abs(tilt),
    );
  const strength = Math.floor((16 - animals.length) / 2);
  wave = rand(2 * strength + 1) - strength;
  render();
}
function render() {
  const [icon, w] = animals[0];
  show(
    "<b>Tier " +
      (17 - animals.length) +
      " / 16 · " +
      icon +
      " Gewicht " +
      w +
      "</b><p>Last " +
      moment() +
      " · Welle " +
      wave +
      ' · Grenze ±18</p><canvas id="field"></canvas><p>Platz wählen · Vorschau der Neigung</p>' +
      [-3, -1, 1, 3]
        .map((x, i) =>
          btn(
            "× " + x + "<br>" + (moment() + wave + w * x),
            "place(" + i + ")",
          ),
        )
        .join(""),
  );
  const g = board(640, 320);
  sky(g);
  g.fillStyle = "#267599";
  g.fillRect(0, 242, 640, 80);
  g.save();
  g.translate(320, 218);
  g.rotate(moment() / 125);
  g.fillStyle = "#934d27";
  g.beginPath();
  g.moveTo(-265, 0);
  g.lineTo(265, 0);
  g.lineTo(205, 62);
  g.lineTo(-205, 62);
  g.fill();
  deck.forEach((col, i) => {
    const x = i * 120 - 180;
    ink(g, ["−3", "−1", "+1", "+3"][i], x, 24, 24, "white");
    col.forEach(([s], j) =>
      ink(g, s, x, -24 - j * Math.min(37, 140 / col.length), 36),
    );
  });
  g.restore();
  ink(g, "🌊", 65, 290, 42);
  ink(g, "🌊", 565, 290, 42);
  const bar = document.querySelectorAll("#game button");
  bar.forEach(
    (b, i) =>
      (b.style.background =
        Math.abs(moment() + wave + w * (2 * i - 3)) > 18
          ? "#a23c33"
          : "#126958"),
  );
}
