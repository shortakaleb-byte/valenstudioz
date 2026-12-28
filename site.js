// VALEN site. render(state) returns the whole page, so the owner editor can publish a new version of it.
(function (root) {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const okUrl = (u) => /^https:\/\/[^\s"'<>]+$/.test(u || "");
  // The seam copies the crooked henley placket: a bent diagonal with three buttons on it.
  const SEAM = [[17, 0], [12, 16], [13, 27], [3, 46], [2, 58], [-9, 80], [-15, 100]];
  const BUTTONS = [[8.3, 36], [2.6, 51], [-4, 70]];
  // x is where the seam stands, in % of the box. L keeps what is left of it, R what is right of it.
  const X0 = -18, X1 = 116, xOf = (v) => -20 + v * 1.4;
  const edge = (x) => SEAM.map(([d, y]) => `${(x + d).toFixed(2)}% ${y}%`).join(", ");
  const L = (x) => `polygon(0 0, ${edge(x)}, 0 100%)`, R = (x) => `polygon(100% 0, ${edge(x)}, 100% 100%)`;
  const LINE = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${SEAM.map((p) => p.join(",")).join(" ")}"/></svg>${BUTTONS.map(([d, y]) => `<i style="left:${d}%;top:${y}%"></i>`).join("")}`;
  // A section that starts on a crooked, stitched edge
  const HEM = '<svg class="hem" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V26L83 40 74 34 47 62 38 60 16 86 0 92Z"/><polyline points="0,97 16,91 38,66 47,68 74,40 83,46 100,32"/></svg>';
  const pic = (s, k) => (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s.photos?.[k] || "") ? s.photos[k] : `img/${k}.jpg`);

  const IDS = ["blue", "camo", "jeans", "zip", "tee"];
  const SHOTS = {
    blue: [["blue-top", "front"], ["blue-back", "back"], ["blue-placket", "slanted placket up close"], ["blue-pocket", "bound pocket up close"], ["blue", "full outfit"]],
    camo: [["camo-top", "front"], ["camo-back", "back"], ["camo-pocket", "leopard pocket up close"], ["camo-hood", "leopard hood up close"], ["camo-cuff", "sleeve and green cuff up close"], ["camo", "full outfit"]],
    jeans: [["jeans-front", "front"], ["jeans-back", "back"], ["jeans-pocket", "plaid front pockets up close"], ["jeans-charm", "back pockets and leather patch up close"], ["jeans-cuff", "cuffs and selvedge edge up close"], ["jeans-full", "full outfit"]],
    zip: [["zip", "front"], ["zip-back", "back"], ["zip-collar", "collar, zip and chest text up close"], ["zip-flower", "sleeve flowers up close"], ["zip-back-flower", "back of the sleeve up close"], ["zip-hang", "on a hanger"]],
    tee: [["tee", "front"], ["tee-back", "back"], ["tee-face", "knitted face up close"], ["tee-script", "knitted script up close"], ["tee-flower", "knitted flower up close"], ["tee-hang", "on a hanger"]],
  };
  const SLOTS = [["Blue hoodie", "blue"], ["Camo hoodie", "camo"], ["Jeans", "jeans"], ["Collared zip-up", "zip"], ["Waffle sweater", "tee"]].flatMap(([n, id]) => SHOTS[id].map(([k, t]) => [k, `${n}: ${t}`])).concat([["label", "Neck label"]]);
  // "$Name", "Name" or "https://cash.app/$Name" all give "Name"
  const tagOf = (v) => { const m = /^(?:https:\/\/cash\.app\/)?\$?([A-Za-z0-9_-]{1,20})\/?$/.exec(String(v || "").trim()); return m && /[A-Za-z]/.test(m[1]) ? m[1] : ""; };
  // "Name", "@Name" or a paypal.me link all give "Name"
  const payOf = (v) => /^(?:https:\/\/)?(?:www\.)?(?:paypal\.me\/|paypal\.com\/paypalme\/)?@?([A-Za-z0-9]{1,20})\/?$/i.exec(String(v || "").trim())?.[1] || "";
  // card pages we trust: Stripe and Square
  const cardOf = (v) => /^https:\/\/(?:buy\.stripe\.com|square\.link|checkout\.square\.site)\/[^\s"'<>]+$/.test(String(v || "").trim()) ? v.trim() : "";
  // jeans are saved as "W32 L30": waist, then inseam
  const sizeOk = (f, z) => { const [a, b] = String(z).split(" L"); return f.sizes.includes(a) && (f.inseams ? f.inseams.includes(b) : b === undefined); };
  const money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
  const amount = (p) => { const n = parseFloat(String(p.price || "").replace(/[^0-9.]/g, "")); return n > 0 ? n : 0; };
  const sizeLine = (f, i) => Object.entries(f.rows).map(([k, v]) => `${k.replace(/, flat$/, "")} ${v[i]}`).join(", ") + " in";

  function render(s) {
    const join = okUrl(s.joinUrl), pop = s.popup || {};
    const cta = (label) => join
      ? `<a class="btn" href="${esc(s.joinUrl)}" target="_blank" rel="noopener">${esc(label)}</a>`
      : `<p class="soon">${esc(s.soonText)}</p>`;
    const img = (k, alt, more = 'loading="lazy"') => `<img src="${pic(s, k)}" alt="${esc(alt)}" ${more}>`;
    const price = (p) => esc(p.price || s.priceSoon);
    const reel = (id, big, eager) => {
      const name = s.pieces[IDS.indexOf(id)].name;
      return `<div class="reel" data-id="${id}"><div class="track" tabindex="${big ? 0 : -1}" role="group" aria-label="${esc(name)} photos">${SHOTS[id].map(([k, t], i) => i ? `<img data-src="${pic(s, k)}" alt="${esc(name)}, ${esc(t)}" hidden>` : img(k, `${name}, ${t}`, `class="now"${eager ? "" : ' loading="lazy"'}`)).join("")}</div>
<button type="button" class="arw prev" aria-label="Previous photo"></button><button type="button" class="arw next" aria-label="Next photo"></button>${big ? `<button type="button" class="hold" aria-label="Pause slideshow" aria-pressed="false"></button>` : `<div class="dots" aria-hidden="true">${SHOTS[id].map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>`}</div>${big ? `<div class="thumbs">${SHOTS[id].map(([k, t], i) => `<button type="button" aria-label="Show ${esc(t)}"${i ? "" : ' aria-current="true"'}><img src="${pic(s, k)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}`;
    };
    const card = (id, eager) => {
      const p = s.pieces[IDS.indexOf(id)];
      return `<div class="card ${id}">${reel(id, false, eager)}<a href="#${id}"><b>${esc(p.name)}</b><em>${price(p)}</em></a></div>`;
    };
    const turn = (more) => `<section class="turn">${HEM}<div class="stage">
  <div class="spin"><img src="img/r71.webp" alt="Leather patch with a small VALEN stamped in the corner, and three gunmetal buttons" loading="lazy"><canvas width="760" height="760" aria-hidden="true"></canvas></div>
  <div><h2>${esc(s.patchTitle)}</h2><p>${esc(s.patchText)}</p>${more}</div>
</div></section>`;
    const product = (id, n) => {
      const p = s.pieces[n], f = s.fit[n], cols = Object.keys(f.rows);
      return `<article class="view product" id="v-${id}" data-n="${n}" hidden>
<div class="buy">
  <div class="shots">${reel(id, true)}</div>
  <div class="info">
    <a class="back" href="#shop">All pieces</a>
    <h1 tabindex="-1">${esc(p.name)}</h1>
    <p class="price">${price(p)}</p>
    <p>${esc(p.text)}</p>
    ${p.soon ? `<p class="soon">${esc(s.soonPiece || "Coming soon")}</p>` : `<div class="opts" role="group" aria-label="Size">${f.sizes.map((x, i) => `<button aria-pressed="${i === 2}">${esc(x)}</button>`).join("")}</div>
    ${f.inseams ? `<p class="opt-name" id="ins-${n}">Inseam</p><div class="opts ins" role="group" aria-labelledby="ins-${n}">${f.inseams.map((x, i) => `<button aria-pressed="${i === 1}">${esc(x)}</button>`).join("")}</div>` : ""}
    <p class="picked" aria-live="polite">${esc(sizeLine(f, 2))}</p>
    <button type="button" class="btn add">Add to cart</button>`}
  </div>
</div>
<section class="spec">
  <div><h2>Details</h2><ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  <div><h2>Measurements</h2><p>${esc(f.how)}</p>
    ${cols.length ? `<table><thead><tr><th scope="col">Size</th>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${f.sizes.map((z, i) => `<tr${i === 2 ? ' class="on"' : ""}><th scope="row">${esc(z)}</th>${cols.map((c) => `<td>${esc(f.rows[c][i])}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <p class="fine">${esc(s.fitNote)}</p>` : ""}</div>
</section>
${id === "jeans" ? turn("") : ""}
<section class="more"><h2>More from the drop</h2><div>${IDS.filter((x) => x !== id).map((x) => card(x)).join("")}</div></section>
</article>`;
    };
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>VALEN</title>
<meta name="claude:search" content="Online shop front for VALEN, a cotton streetwear label. Visitors drag a crooked buttoned seam to swap two hoodies, see each piece with its price, then open a piece for photos, details and a full measurement table. A pop-up offers a first purchase discount. Slate blue, forest green and pink plaid. Also a clothing store, lookbook or drop page.">
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;500;600;700&family=Montserrat:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
${s.notice ? `<p class="notice">${esc(s.notice)}</p>` : ""}
<header>
  <button type="button" class="icon burger" id="menu-open" aria-label="Open menu"><span></span></button>
  <a class="mark top" href="#shop" aria-label="VALEN, all pieces">VALEN<span class="orn" aria-hidden="true">
    <img class="o-face" src="img/orn-face.webp" alt="" width="165" height="190">
    <svg class="o-thread" viewBox="0 0 230 64"><defs><mask id="sew" maskUnits="userSpaceOnUse" x="0" y="0" width="230" height="64"><path pathLength="1" d="M42 50C56 45 62 53 76 49L92 47 100 52 124 48 134 51C150 47 160 50 170 47 182 42 180 34 174 36 167 39 172 50 184 50 190 50 193 48 196 44"/></mask></defs><path mask="url(#sew)" d="M42 50C56 45 62 53 76 49L92 47 100 52 124 48 134 51C150 47 160 50 170 47 182 42 180 34 174 36 167 39 172 50 184 50 190 50 193 48 196 44"/></svg>
    <img class="o-flower" src="img/orn-flower.webp" alt="" width="190" height="180">
    <svg class="o-charm" viewBox="0 0 20 40"><defs><linearGradient id="slv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".42" stop-color="#9ea1a8"/><stop offset=".6" stop-color="#e9eaed"/><stop offset="1" stop-color="#6b6e76"/></linearGradient></defs><g fill="none" stroke="#33353b" stroke-width="3.4"><circle cx="10" cy="5.500" r="3.600"/><path d="M10 9v7"/><path d="M6.500 23v-3.500a3.500 3.500 0 0 1 7 0V23"/></g><g fill="none" stroke="url(#slv)" stroke-width="1.900"><circle cx="10" cy="5.500" r="3.600"/><path stroke="#c9cbd0" d="M10 9v7"/><path d="M6.500 23v-3.500a3.500 3.500 0 0 1 7 0V23"/></g><path d="M3.500 22h13l-1.200 14.500H4.700z" fill="url(#slv)" stroke="#33353b"/><path d="M10 27.500v4" stroke="#33353b" stroke-width="2" stroke-linecap="round"/></svg>
  </span></a>
  <div class="right">${pop.on ? `<button type="button" class="offer" data-offer>${esc(pop.tab)}</button>` : ""}
  <a class="icon bag" id="bag" href="#cart" aria-label="Cart, empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7.5h15l-1 13h-13z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg><span class="heart" hidden><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21.2C4.6 15.6 1 11.900 1 7.300 1 3.700 3.700 1 7 1c2 0 3.900 1 5 2.700C13.100 2 15 1 17 1c3.300 0 6 2.700 6 6.300 0 4.600-3.600 8.300-11 13.900z"/></svg><b>0</b></span></a></div>
</header>
<main>
<div class="view" id="v-home">
<section class="front" id="shop">
  <div class="seam">
    ${img("blue", `Model wearing the ${s.pieces[0].name}`, 'fetchpriority="high"')}
    ${img("camo", `Model wearing the ${s.pieces[1].name}`, `class="over" style="clip-path:${L(xOf(44))}"`)}
    <div class="ln" style="transform:translateX(${xOf(44)}%)" aria-hidden="true">${LINE}</div>
    <input id="seam" type="range" min="0" max="100" step="0.1" value="44" aria-label="Drag to switch between the blue hoodie and the camo hoodie">
    <a class="tag l" href="#camo">Camo</a><span class="tag c">Drag to swap</span><a class="tag r" href="#blue">Blue</a>
  </div>
  <div class="shop"><div class="words"><h1>${esc(s.headline)}</h1><p>${esc(s.intro)}</p></div>${IDS.filter((x, i) => !s.pieces[i].soon).map((x) => card(x, true)).join("")}</div>
</section>
${s.pieces.some((p) => p.soon) ? `<section class="more next"><h2>${esc(s.nextTitle || "Coming next")}</h2><div>${IDS.filter((x, i) => s.pieces[i].soon).map((x) => card(x)).join("")}</div></section>` : ""}
${turn(`<a class="btn" href="#jeans">See the jeans</a>`)}
<section class="faq" id="questions"><h2>Questions</h2><div>${s.faq.map((x) => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("")}</div></section>
<section class="join" id="join">${img("label", "Black woven VALEN neck label")}<div><h2>${esc(s.joinTitle)}</h2>${cta(s.joinLabel)}</div></section>
</div>
${IDS.map(product).join("\n")}
<section class="view cart" id="v-cart" hidden>
  <h1 tabindex="-1">Your cart</h1>
  <p class="cart-msg" role="status"></p>
  <div class="cart-in"></div>
</section>
<section class="view legal" id="v-returns" hidden><h1 tabindex="-1">Returns and exchanges</h1>${String(s.returnsText || "").split(/\n+/).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("")}</section>
</main>
<footer><span class="mark">VALEN</span><p>${esc(s.photoNote)}</p><button id="edit" type="button">Owner edit</button></footer>
<dialog id="menu" aria-label="Menu">
  <div class="menu-top"><button type="button" class="icon close" aria-label="Close menu"></button><span class="mark">VALEN</span><a class="icon bag" href="#cart" aria-label="Open cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7.5h15l-1 13h-13z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg></a></div>
  <nav aria-label="Main">
    <ul class="panel" data-panel="main">
      <li><a href="#shop">All items</a></li>
      <li><button type="button" data-to="tops" class="more-in">Tops</button></li>
      <li><button type="button" data-to="bottoms" class="more-in">Bottoms</button></li>
      ${pop.on ? `<li><button type="button" data-offer>${esc(pop.tab)}</button></li>` : ""}
      <li><a href="#questions">Questions</a></li>
      <li><a href="#returns">Returns &amp; exchanges</a></li>
    </ul>
    <ul class="panel" data-panel="tops" hidden><li><button type="button" data-to="main" class="less">Tops</button></li><li><a href="#blue">${esc(s.pieces[0].name)}</a></li>${["camo", "zip", "tee"].map((x) => `<li><a href="#${x}">${esc(s.pieces[IDS.indexOf(x)].name)}</a></li>`).join("")}</ul>
    <ul class="panel" data-panel="bottoms" hidden><li><button type="button" data-to="main" class="less">Bottoms</button></li><li><a href="#jeans">${esc(s.pieces[2].name)}</a></li></ul>
  </nav>
  ${okUrl(s.instagram) || okUrl(s.tiktok) ? `<div class="menu-foot">${okUrl(s.instagram) ? `<a href="${esc(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}${okUrl(s.tiktok) ? `<a href="${esc(s.tiktok)}" target="_blank" rel="noopener">TikTok</a>` : ""}</div>` : ""}
</dialog>
<dialog id="pay" aria-labelledby="pay-t"><h2 id="pay-t" tabindex="-1" autofocus>Checkout</h2><div class="pay-in"></div><button type="button" class="no" data-close>Back to cart</button></dialog>
${pop.on ? `<dialog id="offer" aria-labelledby="offer-t"><div>
  <button type="button" class="x" data-close aria-label="Close"></button>
  <h2 id="offer-t" tabindex="-1" autofocus>${esc(pop.title)}</h2>
  <p>${esc(pop.text)}</p>
  ${cta(pop.button)}
  <button type="button" class="no" data-close>${esc(pop.no)}</button>
</div></dialog>` : ""}
<script type="application/json" id="state">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>
<script src="site.js"></script>
</body>
</html>
`;
  }
  if (typeof module !== "undefined") { module.exports = { render }; return; }

  /* ---------- the page ---------- */
  let busy = false; // true while the page wipe is crossing
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const state = JSON.parse($("#state").textContent);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  // Hero seam: it glides after the finger instead of jumping to it
  {
    const input = $("#seam"), over = $(".seam .over"), ln = $(".seam .ln");
    let at = 44, to = 44, raf = 0, touched = false;
    const put = (v) => { at = v; const x = xOf(v); over.style.clipPath = L(x); ln.style.transform = `translateX(${x}%)`; };
    const chase = () => { const d = to - at; if (Math.abs(d) < 0.05) { put(to); raf = 0; return; } put(at + d * 0.24); raf = requestAnimationFrame(chase); };
    const mine = () => (touched = true);
    input.addEventListener("pointerdown", mine);
    input.addEventListener("input", () => { mine(); to = +input.value; if (calm) put(to); else raf ||= requestAnimationFrame(chase); });
    if (!calm) setTimeout(() => {
      let t0;
      requestAnimationFrame(function run(t) {
        if (touched) return;
        t0 ??= t;
        const p = Math.min((t - t0) / 1900, 1);
        put(44 + 42 * Math.sin(ease(p) * Math.PI * 2) * (1 - p)); to = at;
        if (p < 1) requestAnimationFrame(run);
      });
    }, 700);
  }

  // The patch turns with the scroll, and eases into place
  {
    const N = 72, fr = [];
    let asked = false;
    const load = () => { if (asked) return; asked = true; const order = [...Array(N).keys()].sort((a, b) => (a % 6 ? 1 : 0) - (b % 6 ? 1 : 0)); order.forEach((i) => { fr[i] = new Image(); fr[i].src = `img/r${String(i).padStart(2, "0")}.webp`; }); };
    const got = (i) => { for (let d = 0; d < N; d++) for (const k of [i - d, i + d]) if (fr[k]?.complete && fr[k].naturalWidth) return k; return -1; };
    $$(".turn").forEach((box) => {
      const cv = $("canvas", box), g = cv.getContext("2d");
      if (calm) return box.classList.add("still");
      let pos = 0, last = -1, on = false;
      const tick = () => {
        if (!on) return;
        const r = box.getBoundingClientRect(), span = r.height - innerHeight;
        const want = Math.max(0, Math.min(1, (-r.top + innerHeight * 0.45) / (span + innerHeight * 0.45))) * (N - 1);
        pos += (want - pos) * 0.14;
        const i = got(Math.round(pos));
        if (i >= 0 && i !== last) { last = i; g.clearRect(0, 0, 760, 760); g.drawImage(fr[i], 0, 0); cv.classList.add("on"); }
        requestAnimationFrame(tick);
      };
      new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && load(), { rootMargin: "1200px" }).observe(box);
      new IntersectionObserver((e) => { const now = e[e.length - 1].isIntersecting; if (now && !on) { on = true; requestAnimationFrame(tick); } on = now; }).observe(box);
    });
  }

  // Cart: kept on the customer's own device
  const cart = (() => {
    const KEY = "valen-cart", bag = $("#bag"), heart = $(".heart", bag), box = $("#v-cart .cart-in"), msg = $("#v-cart .cart-msg"), pay = $("#pay");
    let items = [];
    const piece = (it) => state.pieces[IDS.indexOf(it.id)];
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) items = v.filter((x) => IDS.includes(x.id) && x.n > 0 && sizeOk(state.fit[IDS.indexOf(x.id)], x.size)).map((x) => ({ id: x.id, size: x.size, n: Math.min(10, Math.round(x.n)), on: !!x.on })); } catch {} };
    const count = (l = items) => l.reduce((a, x) => a + x.n, 0), sum = (l) => l.reduce((a, x) => a + x.n * amount(piece(x)), 0);
    const things = (n) => `${n} ${n === 1 ? "piece" : "pieces"}`;
    const links = state.pieces.some((p) => okUrl(p.buyUrl)), cash = tagOf(state.cashtag), paypal = payOf(state.paypal), card = cardOf(state.cardLink), open = state.payOn !== false && !!(cash || paypal || card), test = !!state.testCheckout && !links && !cash && !paypal && !card, ship = amount({ price: state.shipping });
    let mail = "", no = "";
    const badge = (pop) => {
      const n = count();
      heart.hidden = !n; $("b", heart).textContent = n > 99 ? "99" : n; bag.setAttribute("aria-label", n ? `Cart, ${things(n)}` : "Cart, empty");
      if (pop && n && !calm) heart.animate([{ transform: "scale(.3)" }, { transform: "scale(1.35)", offset: 0.55 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" });
    };
    const save = (pop) => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} badge(pop); draw(); };
    // numbers count up or down to their new value
    const count2 = (el, to) => {
      const from = +el.dataset.n; el.dataset.n = to; if (from === to) return;
      if (calm || Number.isNaN(from)) return void (el.textContent = money(to));
      const id = (el.run = (el.run || 0) + 1); let t0;
      requestAnimationFrame(function f(t) { if (el.run !== id) return; t0 ??= t; const p = Math.min((t - t0) / 420, 1); el.textContent = money(p < 1 ? Math.round(from + (to - from) * (1 - (1 - p) ** 3)) : to); if (p < 1) requestAnimationFrame(f); });
    };
    // same rows, new numbers: no redraw, so nothing flickers
    const sync = () => {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} badge();
      const picked = items.filter((x) => x.on);
      $$(".line", box).forEach((el, i) => { const x = items[i], c = amount(piece(x)); el.classList.toggle("on", x.on); $("[data-k^=on]", el).checked = x.on; $(".qty span", el).textContent = x.n; $("[data-k^=more]", el).disabled = x.n > 9; if (c) count2($(".cost", el), c * x.n); });
      $("[data-k=all]", box).checked = picked.length === items.length;
      const [a, b] = $$("dl dt", box), [c, d] = $$("dl dd", box), go = $("[data-k=go]", box);
      a.textContent = `Everything in your cart (${count()})`; b.textContent = `Checking out (${count(picked)})`; count2(c, sum(items)); count2(d, sum(picked));
      go.disabled = !picked.length; go.textContent = picked.length ? `Check out ${things(count(picked))}` : "Tick a piece to check out";
    };
    // rows fold away before they leave
    const fold = (gone, then) => {
      const rows = $$(".line", box).filter((_, i) => gone.includes(items[i]));
      if (calm || !rows.length || !box.offsetParent) return then();
      Promise.all(rows.map((el) => { el.style.overflow = "hidden"; const h = el.offsetHeight; return el.animate([{ height: h + "px", opacity: 1, transform: "none", paddingBlock: "18px" }, { height: h + "px", opacity: 0, transform: "translateX(40px)", paddingBlock: "18px", offset: 0.45 }, { height: 0, opacity: 0, transform: "translateX(40px)", paddingBlock: 0 }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished.catch(() => {}); })).then(then);
    };
    function draw() {
      const picked = items.filter((x) => x.on), priced = items.every((x) => amount(piece(x)));
      const held = document.activeElement?.dataset?.k;
      if (!items.length) { box.innerHTML = `<div class="empty"><p>Nothing in here yet.</p><a class="btn" href="#shop">See the pieces</a></div>`; return; }
      box.innerHTML = `<div class="lines"><label class="all"><input type="checkbox" data-k="all"${picked.length === items.length ? " checked" : ""}><span>Select everything</span></label>
${items.map((x, i) => { const p = piece(x), c = amount(p); return `<article class="line${x.on ? " on" : ""}"><a href="#${x.id}" tabindex="-1" aria-hidden="true"><img src="${pic(state, SHOTS[x.id][0][0])}" alt=""></a>
<div><h2><a href="#${x.id}">${esc(p.name)}</a></h2><p>Size ${esc(x.size)}</p><p class="cost" data-n="${c * x.n}">${c ? money(c * x.n) : esc(state.priceSoon)}</p>
<div class="qty"><button type="button" data-k="less-${i}" aria-label="One less">&minus;</button><span aria-label="Quantity">${x.n}</span><button type="button" data-k="more-${i}" aria-label="One more"${x.n > 9 ? " disabled" : ""}>+</button><button type="button" class="rm" data-k="rm-${i}">Remove</button></div></div>
<label class="tick"><input type="checkbox" data-k="on-${i}"${x.on ? " checked" : ""} aria-label="Check out ${esc(p.name)}, size ${esc(x.size)}"></label></article>`; }).join("")}</div>
<aside><dl><div><dt>Everything in your cart (${count()})</dt><dd data-n="${sum(items)}">${money(sum(items))}</dd></div><div class="now"><dt>Checking out (${count(picked)})</dt><dd data-n="${sum(picked)}">${money(sum(picked))}</dd></div></dl>
<button type="button" class="btn" data-k="go"${picked.length ? "" : " disabled"}>${picked.length ? `Check out ${things(count(picked))}` : "Tick a piece to check out"}</button>
<p class="fine">${priced ? "" : "Pieces without a price aren't counted yet. "}${ship ? `US shipping is ${money(ship)} per order, added at checkout.` : "Shipping and tax aren't included."}</p></aside>`;
      if (held) $(`[data-k="${held}"]`, box)?.focus({ preventScroll: true });
    }
    box.addEventListener("click", (e) => {
      const k = e.target.closest("button")?.dataset.k; if (!k) return;
      const [a, i] = k.split("-"), x = items[i];
      msg.textContent = "";
      if (a === "go") return openPay();
      if (!x || x.gone) return;
      if (a === "rm" || (a === "less" && x.n < 2)) { x.gone = true; return fold([x], () => { items = items.filter((y) => y !== x); save(); }); }
      x.n = a === "more" ? Math.min(10, x.n + 1) : x.n - 1;
      sync();
    });
    box.addEventListener("change", (e) => {
      const k = e.target.dataset.k; if (!k) return;
      if (k === "all") items.forEach((x) => (x.on = e.target.checked)); else items[k.split("-")[1]].on = e.target.checked;
      msg.textContent = ""; sync();
    });
    // Bought pieces leave the cart, everything else stays
    const bought = (list, words) => {
      const left = items.filter((x) => !list.includes(x));
      fold(list, () => { items = left; save(true); });
      msg.textContent = words + (left.length ? ` ${things(count(left))} still in your cart.` : "");
    };
    // One payment for everything ticked. The order travels in the payment note.
    function cashPay(list, el) {
      const total = sum(list) + ship, plain = total.toFixed(2).replace(/\.00$/, "");
      no ||= Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ACDEFHJKMNPRTUVWXY34679"[b % 23]).join("");
      const note = () => `VALEN ${no}: ${list.map((x) => `${piece(x).name} ${x.size} x${x.n}`).join(", ")}. ${mail}`;
      el.innerHTML = `${list.map((x) => `<div class="pay-line"><p><b>${esc(piece(x).name)}</b><br>Size ${esc(x.size)}, ${x.n} ${x.n === 1 ? "piece" : "pieces"}, ${money(amount(piece(x)) * x.n)}</p></div>`).join("")}
${ship ? `<div class="pay-line"><p>US shipping, ${money(ship)}</p></div>` : ""}<p class="pay-sum">Total ${money(total)}</p>
<form class="cash" novalidate><label for="pay-mail">Your email</label><input id="pay-mail" type="email" autocomplete="email" inputmode="email" value="${esc(mail)}" aria-describedby="pay-err"><p class="err" id="pay-err" role="alert"></p>
<button class="btn">Continue</button></form>
<div class="cash-go" hidden><p>1. Copy your order so we know what to send.</p>
<p class="slip"></p><button type="button" class="btn copy" data-copy>Copy my order</button>
<p>2. Choose how to pay, and paste your order in the note.</p>
${card ? `<a class="btn way" href="${esc(card)}" target="_blank" rel="noopener" data-went><b>Card, Apple Pay or Google Pay</b><span>Enter ${money(total)} on the next page</span></a>` : ""}
${paypal ? `<a class="btn way" href="https://paypal.me/${esc(paypal)}/${plain}USD" target="_blank" rel="noopener" data-went><b>PayPal</b><span>${money(total)} to ${esc(paypal)}</span></a>` : ""}
${cash ? `<a class="btn way" href="https://cash.app/$${esc(cash)}/${plain}" target="_blank" rel="noopener" data-went><b>Cash App</b><span>${money(total)} to $${esc(cash)}</span></a>` : ""}
<p class="fine">You pay on their page, never on this one. Your total is ${money(total)}.${ship ? "" : " Shipping isn't included."} We'll email you to confirm your order and shipping address.</p>
<button type="button" class="no" data-done hidden>I've paid, clear these from my cart</button></div>`;
      const form = $("form", el), go = $(".cash-go", el);
      form.onsubmit = (e) => {
        e.preventDefault(); mail = $("#pay-mail", el).value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { $(".err", el).textContent = "Enter your email so we can reach you about the order."; return $("#pay-mail", el).focus(); }
        form.hidden = true; go.hidden = false; $(".slip", el).textContent = note(); $("[data-copy]", el).focus();
      };
      el.onclick = async (e) => {
        const d = (e.target.closest("a,button") || e.target).dataset;
        if ("copy" in d) {
          let ok = false; try { await navigator.clipboard.writeText(note()); ok = true; } catch { const q = document.createRange(); q.selectNodeContents($(".slip", el)); const z = getSelection(); z.removeAllRanges(); z.addRange(q); try { ok = document.execCommand("copy"); } catch {} }
          e.target.textContent = ok ? "Copied" : "Press and hold the order to copy it";
        }
        if ("went" in d) $("[data-done]", el).hidden = false;
        if ("done" in d) { pay.close(); bought(list, `Order ${no} sent. We'll check the payment and email ${mail}.`); no = ""; }
      };
      if (!pay.open) pay.showModal();
    }
    function openPay() {
      const list = items.filter((x) => x.on), el = $(".pay-in", pay);
      if (open && list.every((x) => amount(piece(x)))) return cashPay(list, el);
      el.innerHTML = `${list.map((x, i) => { const p = piece(x), c = amount(p); return `<div class="pay-line"><p><b>${esc(p.name)}</b><br>Size ${esc(x.size)}, ${x.n} ${x.n === 1 ? "piece" : "pieces"}, ${c ? money(c * x.n) : esc(state.priceSoon)}</p>${okUrl(p.buyUrl) ? `<a class="btn" href="${esc(p.buyUrl)}" target="_blank" rel="noopener" data-pay="${i}">Pay</a><button type="button" class="no" data-paid="${i}" hidden>I've paid, take it out of my cart</button>` : ""}</div>`; }).join("")}
<p class="pay-sum">Total ${money(sum(list))}</p>${test ? `<p class="fine">Test checkout. No payment is taken and nothing is ordered.</p><button type="button" class="btn" data-test>Finish test purchase</button>` : list.every((x) => okUrl(piece(x).buyUrl)) ? `<p class="fine">Payment opens on a secure page. Pick your size and quantity there if it asks.</p>` : `<p class="fine">Checkout opens with the drop. Your cart is saved on this device.</p>`}`;
      el.onclick = (e) => {
        const d = e.target.dataset;
        if ("test" in d) { pay.close(); bought(list, "Test purchase finished."); }
        if (d.pay) $(`[data-paid="${d.pay}"]`, el).hidden = false;
        if (d.paid) { const x = list[d.paid]; bought([x], `${piece(x).name} removed.`); if (items.some((y) => y.on)) openPay(); else pay.close(); }
      };
      if (!pay.open) pay.showModal();
    }
    pay.addEventListener("click", (e) => { if (e.target === pay || e.target.closest("[data-close]")) pay.close(); });
    addEventListener("storage", (e) => { if (e.key === KEY) { read(); badge(); draw(); } });
    read(); badge(); draw();
    return { add(id, size) { const x = items.find((y) => y.id === id && y.size === size); if (x) x.n = Math.min(10, x.n + 1); else items.push({ id, size, n: 1, on: false }); msg.textContent = ""; save(true); } };
  })();

  // Details around the name at the top: the charm swings and the flower turns when the page scrolls
  if (!calm) {
    const charm = $(".o-charm"), bloom = $(".o-flower"); let x = 0, v = 0, turn = 0, y = scrollY, raf = 0, last = 0;
    const tick = (t) => {
      const d = Math.min(0.032, (t - last) / 1000 || 0.016); last = t; v += (-80 * x - 3.2 * v) * d; x += v * d;
      const live = Math.abs(x) > 0.15 || Math.abs(v) > 1; if (!live) x = v = 0;
      charm.style.rotate = `${x.toFixed(2)}deg`; raf = live ? requestAnimationFrame(tick) : 0;
    };
    const push = (n) => { v = Math.max(-420, Math.min(420, v + n)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    addEventListener("scroll", () => { const d = scrollY - y; y = scrollY; if (Math.abs(d) > 500) return; push(d * 2.6); turn += d * 0.09; bloom.style.rotate = `${turn.toFixed(1)}deg`; }, { passive: true });
    $(".mark.top").addEventListener("pointerenter", () => push(260)); setTimeout(() => push(340), 1500);
  }

  // Side menu
  {
    const m = $("#menu"), panel = (n) => $$(".panel", m).forEach((p) => (p.hidden = p.dataset.panel !== n));
    $("#menu-open").onclick = () => { panel("main"); m.showModal(); };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("a, button");
      if (e.target === m || b?.matches("a, .close, [data-offer]")) return m.close();
      if (b?.dataset.to) { panel(b.dataset.to); $(`[data-panel="${b.dataset.to}"] button, [data-panel="${b.dataset.to}"] a`, m).focus(); }
    });
  }

  // Sizes on each piece's page
  $$(".product").forEach((v) => {
    if (!$(".add", v)) return;
    const f = state.fit[+v.dataset.n], bs = $$(".opts:not(.ins) button", v), ls = $$(".ins button", v), rows = $$("tbody tr", v);
    let size = 2, leg = 1;
    const full = () => f.sizes[size] + (f.inseams ? ` L${f.inseams[leg]}` : "");
    ls.forEach((b, i) => (b.onclick = () => { leg = i; ls.forEach((x, j) => x.setAttribute("aria-pressed", i === j)); }));
    const pick = (i) => { size = i; bs.forEach((b, j) => b.setAttribute("aria-pressed", i === j)); rows.forEach((r, j) => r.classList.toggle("on", i === j)); $(".picked", v).textContent = sizeLine(f, i); };
    bs.forEach((b, i) => (b.onclick = () => pick(i)));
    const add = $(".add", v);
    let t;
    add.onclick = () => {
      const im = $(".track .now", v), a = im.getBoundingClientRect(), b = $("#bag").getBoundingClientRect(), put = () => cart.add(IDS[+v.dataset.n], z), z = full();
      if (calm) put();
      else {
        const c = im.cloneNode(), from = add.getBoundingClientRect(), seen = a.bottom > 160, x = seen ? a.left + a.width / 2 : from.left + from.width / 2, y = seen ? Math.max(140, a.top + a.height / 2) : from.top, X = b.left + b.width / 2 - x, Y = b.top + b.height / 2 - y;
        c.className = "fly"; c.removeAttribute("alt"); c.alt = ""; c.style.cssText = `left:${x - 60}px;top:${y - 75}px`; document.body.append(c);
        c.animate([{ transform: "scale(.6) rotate(0)", opacity: 0 }, { transform: "scale(1) rotate(-5deg)", opacity: 1, offset: 0.22 }, { transform: `translate(${X * 0.55}px,${Y * 0.75 - 30}px) scale(.62) rotate(6deg)`, opacity: 1, offset: 0.66 }, { transform: `translate(${X}px,${Y}px) scale(.08) rotate(16deg)`, opacity: 0.6 }], { duration: 820, easing: "cubic-bezier(.45,.1,.35,1)" }).finished.catch(() => {}).then(() => { c.remove(); put(); });
      }
      add.textContent = `Added, size ${full()}`; clearTimeout(t); t = setTimeout(() => (add.textContent = "Add to cart"), 1600); };
  });

  // Dust: a picture (or a plain colour) crumbles from the bottom up, and the grains float away upwards.
  // Everything is worked out from one number, so a finger can scrub it back and forth.
  function makeDust() {
    const cv = document.createElement("canvas"); cv.className = "dust"; cv.setAttribute("aria-hidden", "true");
    const gl = calm ? null : cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const NOISE = `precision highp float;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
uniform vec2 size;uniform float front;uniform float seed;
float when(vec2 u){vec2 q=u*vec2(size.x/size.y,1.)*4.+seed;return u.y*.7+.3*(vn(q)*.62+vn(q*2.7)*.38);}
`;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, NOISE + c); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    let sheet, grains;
    try {
      sheet = prog(`attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0,1);}`,
        `varying vec2 v;uniform sampler2D tex;uniform vec4 flat_;uniform float cover;
void main(){float t=when(v)+(hash(floor(v*size/1.6))-.5)*.13,d=t-front;if(cover>.5?d>0.:d<0.)discard;
vec3 c=mix(texture2D(tex,v).rgb,flat_.rgb*(.95+.07*hash(floor(v*size/1.5))),flat_.a);c+=smoothstep(.09,0.,abs(d))*.1;gl_FragColor=vec4(c,1);}`);
      grains = prog(`attribute vec4 a;uniform sampler2D tex;uniform vec4 flat_;uniform float px,grain;varying vec4 c;varying vec2 k;
void main(){float big=step(1.5,a.w),r1=a.z,r2=fract(a.z*17.13),r3=fract(a.z*91.7);float life=mix(.42,.62,big),t=(front-when(a.xy)-r2*.05)/life;k=vec2(big,t);
if(t<=0.||t>=1.){gl_Position=vec4(3,3,0,1);gl_PointSize=0.;c=vec4(0);return;}
float rise=pow(t,1.25)*(.42+.85*r3*r3);vec2 p=a.xy+vec2((r2-.5)*.16*t+sin(t*6.+r1*40.)*.035*t,rise);
gl_Position=vec4(p*2.-1.,0,1);gl_PointSize=px*mix(grain*(1.1-.7*t)*(.45+.95*r1*r1),14.+11.*r1,big);
vec3 q=mix(texture2D(tex,a.xy).rgb,flat_.rgb,flat_.a);c=vec4(q*(.9+.32*r2)+.03,(1.-smoothstep(.4,1.,t))*smoothstep(0.,.05,t));}`,
        `varying vec4 c;varying vec2 k;void main(){vec2 u=gl_PointCoord*2.-1.;
if(k.x>.5){float s=sin(k.y*9.+c.r*8.),w=.28+.72*abs(s),an=k.y*4.+c.g*6.;u=mat2(cos(an),-sin(an),sin(an),cos(an))*u;u.x/=w;float d=length(u);if(d>1.)discard;
float ring=smoothstep(.16,0.,abs(d-.78)),m=.17+.27*smoothstep(.9,-.7,u.x+u.y)+ring*.2-smoothstep(.24,.14,d)*.3;float al=min(1.,c.a*1.6);gl_FragColor=vec4(vec3(m*.97,m,m*1.06)*al,al);return;}
float d=length(u);if(d>1.)discard;float al=c.a*smoothstep(1.,.55,d);gl_FragColor=vec4(c.rgb*al,al);}`);
    } catch (e) { return null; }
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const pts = gl.createBuffer(), tex = gl.createTexture(), pad = document.createElement("canvas"), pc = pad.getContext("2d");
    gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    let W = 0, H = 0, n = 0, px = 1, cell = 4, key = "", flat = [0, 0, 0, 1], seed = 0, lost = false;
    cv.addEventListener("webglcontextlost", () => (lost = true));
    return {
      cv, get ok() { return !lost; },
      size(w, h, buttons) {
        W = w; H = h; px = Math.min(2, devicePixelRatio || 1); const k = `${w}x${h}x${buttons}x${px}`;
        if (k === key) return; key = k;
        cv.width = Math.round(w * px); cv.height = Math.round(h * px); gl.viewport(0, 0, cv.width, cv.height);
        cell = Math.max(2.4, Math.sqrt((w * h) / 21000)); const nx = Math.ceil(w / cell), ny = Math.ceil(h / cell), d = [];
        for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) d.push((x + Math.random()) / nx, (y + Math.random()) / ny, Math.random(), 1);
        for (let i = 0; i < buttons; i++) d.push(0.06 + (0.88 * (i + Math.random())) / buttons, Math.random() * 0.75, Math.random(), 2);
        n = d.length / 4; gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      },
      colour(c) { flat = [...c, 1]; seed = Math.random() * 40; },
      photo(im, fx, fy) {
        seed = Math.random() * 40;
        pad.width = Math.round(W * px); pad.height = Math.round(H * px);
        const q = Math.max(pad.width / im.naturalWidth, pad.height / im.naturalHeight), w = im.naturalWidth * q, h = im.naturalHeight * q;
        pc.drawImage(im, (pad.width - w) * fx, (pad.height - h) * fy, w, h);
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pad); flat = [0, 0, 0, 0];
      },
      // f: how far the crumbling edge has climbed. cover: 1 fills the screen instead of clearing it
      draw(f, cover = 0) {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        for (const [P, buf, sz, mode, count] of [[sheet, quad, 2, gl.TRIANGLE_STRIP, 4], [grains, pts, 4, gl.POINTS, n]]) {
          gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const a = gl.getAttribLocation(P.p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, sz, gl.FLOAT, false, 0, 0);
          gl.uniform2f(P.u.size, W, H); gl.uniform1f(P.u.front, f); gl.uniform1f(P.u.seed, seed); gl.uniform4fv(P.u.flat_, flat);
          if (P.u.cover) gl.uniform1f(P.u.cover, cover); if (P.u.px) { gl.uniform1f(P.u.px, px); gl.uniform1f(P.u.grain, cell * 1.3); }
          gl.drawArrays(mode, 0, count);
        }
      },
    };
  }
  const F0 = -0.1, F1 = 1.62;
  const photoDust = makeDust();
  let dustOwner = null;

  // Photo sliders: the old photo turns to dust and drifts up off the new one. Drag to do it by hand, use the arrows, or let it run.
  $$(".reel").forEach((r, n) => {
    const track = $(".track", r), pics = $$(".track img", r), N = pics.length, dots = $$(".dots i", r), box = r.parentElement, thumbs = $$(".thumbs button", box), hold = $(".hold", r);
    let rest = 0, seen = false, over = false, held = calm, run = 0, live = null, drag = null, moved = false;
    r.at = 0;
    const load = (i) => { const im = pics[(i + N) % N]; if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im; };
    const ready = (im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve());
    const mark = (i) => {
      r.at = i;
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      thumbs.forEach((t, j) => (j === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
      const t = thumbs[i], strip = t && t.parentElement;
      if (strip) strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2, behavior: calm ? "instant" : "smooth" });
    };
    const settle = (i) => { pics.forEach((p, j) => { p.hidden = j !== i; p.className = j === i ? "now" : ""; p.style.opacity = ""; }); live = null; if (dustOwner === r) { dustOwner = null; photoDust.cv.remove(); } };
    r.stop = () => { if (live) { run++; settle(r.at); } };
    const put = (p) => { live.p = p; if (live.dust) photoDust.draw(F0 + (F1 - F0) * p); else live.old.style.opacity = 1 - p; };
    // lay the next photo underneath, with the old one standing on top as dust
    const start = (i) => {
      const im = load(i), old = pics[r.at];
      if (dustOwner && dustOwner !== r) dustOwner.stop();
      let dust = !!photoDust?.ok;
      if (dust) try { photoDust.size(track.clientWidth, track.clientHeight, hold ? 7 : 4); photoDust.photo(old, 0.5, 0.35); dustOwner = r; track.append(photoDust.cv); } catch (e) { dust = false; dustOwner = null; photoDust.cv.remove(); }
      live = { i, im, old, dust, p: 0 }; put(0);
      im.hidden = false; im.className = "under"; old.className = "now"; if (dust) old.hidden = true;
    };
    const slide = (to, ms, done) => { const from = live.p, id = ++run; let t0; requestAnimationFrame(function f(t) { if (id !== run) return; t0 ??= t; const p = Math.min((t - t0) / ms, 1); put(from + (to - from) * (0.5 - Math.cos(p * Math.PI) / 2)); if (p < 1) requestAnimationFrame(f); else done(); }); };
    const finish = (ms) => { const { i } = live; mark(i); slide(1, ms, () => { settle(i); load(i + 1); load(i - 1); }); };
    const jump = (i) => { run++; load(i); settle(i); mark(i); };
    const go = async (i, dir) => {
      i = (i + N) % N; if (i === r.at && !live) return;
      if (live) { run++; settle(r.at); }
      if (i === r.at) return;
      const id = ++run; await ready(load(i)); if (id !== run) return;
      if (calm) return jump(i);
      drag = null; start(i); finish(1500);
    };
    const mine = () => (rest = Date.now() + 9000);
    r.jump = (i) => { jump(i); rest = Date.now() + 2500; };
    $(".prev", r).onclick = () => { mine(); go(r.at - 1, -1); };
    $(".next", r).onclick = () => { mine(); go(r.at + 1, 1); };
    thumbs.forEach((t, i) => (t.onclick = () => { mine(); go(i); }));
    track.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mine(); go(r.at + d, d); } });
    track.addEventListener("dragstart", (e) => e.preventDefault());
    track.addEventListener("pointerdown", (e) => { if (e.button) return; mine(); load(r.at + 1); load(r.at - 1); drag = { x: e.clientX, t: e.timeStamp, id: e.pointerId, w: track.clientWidth }; moved = false; });
    track.addEventListener("pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!moved) { if (Math.abs(dx) < 8) return; moved = true; try { track.setPointerCapture(e.pointerId); } catch {} if (live) { run++; settle(r.at); } }
      const dir = dx < 0 ? 1 : -1;
      if (!live || drag.dir !== dir) { if (live) settle(r.at); drag.dir = dir; start((r.at + dir + N) % N); }
      drag.p = Math.min(1, Math.abs(dx) / drag.w); put(drag.p * 0.8);
    });
    const up = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const d = drag, fast = d.p > 0.06 && e.timeStamp - d.t < 260; drag = false; mine();
      if (!moved || !live) return;
      if (e.type === "pointerup" && (d.p > 0.25 || fast)) finish(1200 * (1 - live.p) + 250);
      else slide(0, 420, () => settle(r.at));
    };
    for (const ev of ["pointerup", "pointercancel"]) track.addEventListener(ev, up);
    r.addEventListener("pointerenter", (e) => (over = e.pointerType === "mouse")); r.addEventListener("pointerleave", () => (over = false));
    if (!hold) track.addEventListener("click", () => { if (!moved) location.hash = r.dataset.id; });
    else {
      const paint = () => { hold.setAttribute("aria-pressed", held); hold.setAttribute("aria-label", held ? "Play slideshow" : "Pause slideshow"); };
      hold.onclick = () => { held = !held; rest = 0; paint(); }; paint();
    }
    new IntersectionObserver((e) => { seen = e[e.length - 1].intersectionRatio > 0.5; if (seen) load(r.at + 1); }, { threshold: [0, 0.5, 0.51, 1] }).observe(r);
    // neighbours take turns, so they never all move at once
    setTimeout(() => setInterval(() => { if (seen && !over && !held && !live && !drag && !busy && !document.hidden && Date.now() > rest && !$("dialog[open]")) go(r.at + 1, 1); }, 4500), 1500 + (n % 3) * 1500);
  });

  // Things rise into place as they come into view
  const RISE = ".words > *, .shop .card, .turn h2, .turn p, .turn .btn, .faq h2, .faq details, .join > *, .info > *, .thumbs button, .spec h2, .spec li, .spec > div > p, tbody tr, .more h2, .more .card, .cart h1, .line, .cart aside, .legal > *";
  const seenIt = new WeakSet();
  const io = calm ? null : new IntersectionObserver((e) => {
    e.filter((x) => x.isIntersecting).forEach((x, i) => { io.unobserve(x.target); lift(x.target, i * 55); });
  }, { rootMargin: "0px 0px -7% 0px" });
  const lift = (el, wait) => {
    const a = el.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 720, delay: wait, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" });
    el.style.opacity = ""; a.finished.catch(() => {});
  };
  function reveal(view, again) {
    if (calm || !view) return;
    $$(RISE, view).forEach((el) => {
      if (seenIt.has(el) && !again) return;
      seenIt.add(el);
      const top = el.getBoundingClientRect().top;
      if (again && top < innerHeight && top > -200) return lift(el, 120 + Math.min(12, Math.max(0, top / 70)) * 32);
      if (top > innerHeight) { el.style.opacity = 0; io.observe(el); }
    });
  }

  // Questions open and close smoothly
  $$(".faq details").forEach((d) => {
    const q = $("summary", d);
    q.addEventListener("click", (e) => {
      if (calm) return;
      e.preventDefault();
      const h0 = d.offsetHeight, shut = d.open && !d.closing;
      d.anim?.cancel(); d.closing = shut; d.classList.toggle("open", !shut);
      if (!shut) d.open = true;
      const h1 = shut ? q.offsetHeight + 2 : d.scrollHeight;
      d.style.overflow = "hidden";
      d.anim = d.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 420, easing: "cubic-bezier(.25,.8,.25,1)" });
      d.anim.onfinish = () => { if (shut) d.open = false; d.closing = false; d.style.overflow = ""; };
    });
  });

  // Pages: #blue, #camo and #jeans open a piece, anything else is the shop front
  {
    history.scrollRestoration = "manual";
    const PAGES = [...IDS, "cart", "returns"], NAMES = { cart: "Your cart", returns: "Returns and exchanges" };
    const TINT = { blue: [0.247, 0.345, 0.486], camo: [0.141, 0.271, 0.184], jeans: [0.09, 0.094, 0.11], zip: [0.247, 0.396, 0.584], tee: [0.42, 0.42, 0.435], cart: [0.961, 0.561, 0.71], returns: [0.247, 0.345, 0.486] };
    let now = "home", homeY = 0, pageDust;
    const want = () => { const h = location.hash.slice(1); return PAGES.includes(h) ? h : "home"; };
    const reelOf = (view, id) => (view === "home" ? $(`#v-home .card.${id} .reel`) : $(`#v-${view} .shots .reel`));
    const jump = (y) => scrollTo({ top: y, behavior: "instant" });
    const show = (to, from) => {
      $$(".view").forEach((v) => (v.hidden = v.id !== "v-" + to));
      document.title = to === "home" ? "VALEN" : `${NAMES[to] || state.pieces[IDS.indexOf(to)].name} | VALEN`;
      const spot = to === "home" && location.hash.length > 1 && location.hash !== "#shop" ? document.getElementById(location.hash.slice(1)) : null;
      if (spot) spot.scrollIntoView({ behavior: "instant" });
      else jump(to === "home" && from !== "home" ? homeY : 0);
      if (to !== "home") { const h = $(`#v-${to} h1`); h.focus({ preventScroll: true }); }
      // keep the same photo up when moving between the shop and a piece
      const a = IDS.includes(to) ? reelOf("home", to) : IDS.includes(from) ? reelOf(from) : null, b = IDS.includes(to) ? reelOf(to) : IDS.includes(from) ? reelOf("home", from) : null;
      if (a && b && b.jump) b.jump(from === "home" || to === "home" ? a.at || 0 : 0);
    };
    const go = () => {
      if (busy) return;
      const to = want(), from = now;
      if (to === from) { if (to === "home" && (location.hash === "#shop" || !location.hash)) scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" }); return; }
      if (from === "home") homeY = scrollY;
      now = to;
      if (calm) return show(to, from);
      busy = true;
      const D = (pageDust ??= makeDust() || false), c = TINT[to === "home" ? from : to] || TINT.blue;
      const swap = () => { show(to, from); reveal($(`#v-${to}`), true); };
      const end = () => { busy = false; if (want() !== now) go(); };
      if (!D || !D.ok) { // no graphics support: a plain quick fade
        const m = $("main");
        return void m.animate([{ opacity: 1 }, { opacity: 0 }], 180).finished.then(() => { swap(); end(); return m.animate([{ opacity: 0 }, { opacity: 1 }], 260); });
      }
      D.cv.classList.add("page"); D.size(innerWidth, innerHeight, 16); D.colour(c); D.draw(F0, 1); document.body.append(D.cv);
      // dust climbs and fills the screen, the page changes underneath, then it crumbles away upwards
      const IN = 620, OUT = 1250; let t0, half = false, free = false;
      requestAnimationFrame(function f(t) {
        t0 ??= t; const p = (t - t0) / IN;
        if (p < 1) { D.draw(F0 + 1.25 * (0.5 - Math.cos(p * Math.PI) / 2), 1); return requestAnimationFrame(f); }
        if (!half) { half = true; D.colour(c); D.draw(F0); swap(); t0 = t + 60 - IN; return requestAnimationFrame(f); }
        const q = Math.max(0, Math.min(1, (t - t0 - IN) / OUT)); D.draw(F0 + (F1 - F0) * (0.5 - Math.cos(q * Math.PI) / 2));
        if (q > 0.72 && !free) { free = true; end(); if (busy) return; }
        if (q < 1 && !busy) requestAnimationFrame(f); else if (q < 1 && !free) requestAnimationFrame(f); else if (!busy) D.cv.remove();
      });
    };
    addEventListener("hashchange", go);
    if (want() !== "home") { now = want(); show(now, "home"); }
    reveal($(`#v-${now}`));
  }

  // First visit offer
  {
    const d = $("#offer");
    if (d) {
      const KEY2 = "valen-offer-seen";
      let seen = false;
      try { seen = !!localStorage.getItem(KEY2); } catch {}
      const open = () => { if (!$("dialog[open]")) d.showModal(); };
      d.addEventListener("close", () => { try { localStorage.setItem(KEY2, "1"); } catch {} });
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close], .btn")) d.close(); });
      $$("[data-offer]").forEach((b) => (b.onclick = () => { $("#menu").close(); open(); }));
      if (!seen) setTimeout(open, 2600);
    }
  }

  /* ---------- owner editor ---------- */
  const KEY = "valen-draft";
  const store = { get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* photos can be too big to stash */ } }, clear() { try { sessionStorage.removeItem(KEY); } catch {} } };
  let api = null;
  const ready = window.claude?.use ? window.claude.use("artifact").then((x) => (api = x)).catch(() => null) : Promise.resolve(null);

  function openEditor() {
    if ($("#editor")) return;
    const base = JSON.stringify(state), saved = store.get();
    const s = saved && saved.base === base ? saved.s : JSON.parse(base);
    const d = document.createElement("dialog");
    d.id = "editor"; d.setAttribute("aria-label", "Edit the site");
    let n = 0;
    const field = (label, get, set, long) => {
      const w = document.createElement("label"), t = document.createElement("span"), i = document.createElement(long ? "textarea" : "input");
      t.textContent = label; i.id = "ed-" + n++; i.value = get() ?? ""; if (long) i.rows = 3;
      i.oninput = () => { set(i.value); touch(); };
      w.append(t, i); return w;
    };
    const group = (title, ...kids) => { const x = document.createElement("details"), h = document.createElement("summary"); h.textContent = title; x.append(h, ...kids); return x; };
    const of = (o, k, label, long) => field(label, () => o[k], (v) => (o[k] = v), long);
    const note = document.createElement("p"); note.className = "ed-note"; note.setAttribute("role", "status");
    const touch = () => { note.textContent = "Not published yet."; store.set({ base, s }); };
    const toggle = (label, o, k) => { const w = document.createElement("label"), i = document.createElement("input"); w.className = "ed-check"; i.type = "checkbox"; i.id = "ed-" + n++; i.checked = !!o[k]; i.onchange = () => { o[k] = i.checked; touch(); }; w.append(i, label); return w; };
    const lines = (o, k, label) => field(label, () => o[k].join("\n"), (v) => (o[k] = v.split("\n").map((x) => x.trim()).filter(Boolean)), true);

    const faqBox = document.createElement("div");
    const drawFaq = () => {
      faqBox.replaceChildren(...s.faq.map((q, i) => {
        const b = document.createElement("div"), x = document.createElement("button");
        x.type = "button"; x.className = "ed-plain"; x.textContent = "Remove this question"; x.onclick = () => { s.faq.splice(i, 1); touch(); drawFaq(); };
        b.append(of(q, "q", "Question"), of(q, "a", "Answer", true), x); return b;
      }));
      const add = document.createElement("button"); add.type = "button"; add.className = "ed-plain"; add.textContent = "Add a question";
      add.onclick = () => { s.faq.push({ q: "New question", a: "" }); touch(); drawFaq(); };
      faqBox.append(add);
    };
    drawFaq();

    const photos = SLOTS.map(([k, label]) => {
      const w = document.createElement("div"); w.className = "ed-photo";
      const im = document.createElement("img"); im.alt = ""; im.src = pic(s, k);
      const l = document.createElement("label"), t = document.createElement("span"), f = document.createElement("input");
      t.textContent = label; f.type = "file"; f.accept = "image/*"; f.id = "ed-photo-" + k;
      f.onchange = async () => {
        if (!f.files[0]) return;
        try {
          const bmp = await createImageBitmap(f.files[0], { imageOrientation: "from-image" }), c = document.createElement("canvas"), q = Math.min(1, 1200 / bmp.width);
          c.width = Math.round(bmp.width * q); c.height = Math.round(bmp.height * q); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
          (s.photos ??= {})[k] = c.toDataURL("image/jpeg", 0.82); im.src = s.photos[k]; touch();
        } catch { note.textContent = "That photo couldn't be opened. Try a JPG or PNG."; }
      };
      l.append(t, f); w.append(im, l); return w;
    });

    const top = document.createElement("div"); top.className = "ed-top";
    const h = document.createElement("h2"); h.textContent = "Edit the site";
    const close = document.createElement("button"); close.type = "button"; close.className = "ed-plain"; close.textContent = "Close"; close.onclick = () => d.close();
    top.append(h, close);
    const bar = document.createElement("div"); bar.className = "ed-bar";
    const pub = document.createElement("button"); pub.type = "button"; pub.className = "btn"; pub.textContent = "Publish changes";
    bar.append(pub, note);
    note.textContent = saved && saved.base === base ? "Your unpublished changes are back." : "Only the owner and editors can publish.";
    pub.onclick = async () => {
      if ([s.joinUrl, s.instagram, s.tiktok, ...s.pieces.map((p) => p.buyUrl)].some((u) => u && !okUrl(u))) return void (note.textContent = "Links have to start with https://");
      if (String(s.cashtag || "").trim() && !tagOf(s.cashtag)) return void (note.textContent = "That $cashtag doesn't look right. It's letters and numbers, up to 20.");
      if (String(s.paypal || "").trim() && !payOf(s.paypal)) return void (note.textContent = "That PayPal.Me name doesn't look right. Use only the part after paypal.me/");
      if (String(s.cardLink || "").trim() && !cardOf(s.cardLink)) return void (note.textContent = "The card link should start with https://buy.stripe.com/ or https://square.link/");
      const bad = s.fit.find((p) => Object.values(p.rows).some((r) => r.length !== p.sizes.length || r.some((x) => !(Number(x) > 0))));
      if (bad) return void (note.textContent = `${bad.name}: each measurement needs ${bad.sizes.length} numbers with commas between them.`);
      pub.disabled = true; note.textContent = "Publishing";
      try {
        await ready;
        if (!api) throw { code: "not_granted" };
        await api.publish(render(s)); store.clear(); note.textContent = "Published.";
      } catch (e) {
        const c = e?.code;
        note.textContent = c === "conflict" ? "Someone else just published. The page will reload with their version."
          : c === "too_large" ? "The photos are too big together. Use fewer new ones."
          : c === "rate_limited" ? "That was a lot of publishing. Wait a minute and try again."
          : c === "upstream_error" ? "It didn't publish. Try again in a moment."
          : "You can look, but only the owner and editors can publish. Open this page while signed in to the right account.";
        pub.disabled = false;
      }
    };
    const body = document.createElement("div"); body.className = "ed-body";
    body.append(
      group("Get paid", toggle("Checkout is open and takes real payments", s, "payOn"), of(s, "cashtag", "Cash App: your $cashtag"), of(s, "paypal", "PayPal: your PayPal.Me name"), of(s, "cardLink", "Cards, Apple Pay, Google Pay: your Stripe or Square payment link"), of(s, "shipping", "Shipping per order, like $8, blank for none")),
      group("Prices and buy links", ...s.pieces.flatMap((p) => [of(p, "price", `${p.name}: price, like $85`), of(p, "buyUrl", `${p.name}: payment link, if you have one`)]), of(s, "priceSoon", "Shown while a price is blank"), toggle("Test checkout while there are no payment links", s, "testCheckout")),
      group("Menu, socials and returns", of(s, "returnsText", "Returns and exchanges page", true), of(s, "instagram", "Instagram link"), of(s, "tiktok", "TikTok link")),
      group("Sign-up and pop-up", of(s, "joinUrl", "Sign-up link (a Google Form or any https link)"), of(s.popup, "title", "Pop-up heading"), of(s.popup, "text", "Pop-up text", true), of(s.popup, "button", "Pop-up button"), of(s.popup, "no", "Pop-up close text"), of(s.popup, "tab", "Offer button in the menu"), toggle("Show the pop-up", s.popup, "on"), of(s, "joinLabel", "Waitlist button text"), of(s, "soonText", "Shown while there is no sign-up link"), of(s, "joinTitle", "Bottom heading"), of(s, "notice", "Notice bar at the top, blank to hide")),
      group("Opening words", of(s, "headline", "Headline"), of(s, "intro", "Intro", true)),
      ...s.pieces.map((p) => group(p.name, of(p, "name", "Name"), of(p, "text", "Description", true), lines(p, "points", "Details, one per line"))),
      group("Photos", ...photos, of(s, "photoNote", "Photo note at the bottom")),
      group("Sizes", ...s.fit.filter((p) => p.sizes.length).flatMap((p) => { const b = document.createElement("b"); b.textContent = `${p.name} (${p.sizes.join(", ")})`; return [b, ...Object.keys(p.rows).map((k) => field(k, () => p.rows[k].join(", "), (v) => (p.rows[k] = v.split(",").map((x) => Number(x.trim()))))), of(p, "how", "How it fits", true)]; }), of(s, "fitNote", "Small print", true)),
      group("Patch section", of(s, "patchTitle", "Heading"), of(s, "patchText", "Text", true)),
      group("Questions", faqBox),
    );
    body.firstChild.open = true;
    d.append(top, body, bar); d.addEventListener("close", () => d.remove());
    document.body.append(d); d.showModal();
  }
  $("#edit").onclick = openEditor;
  const saved = store.get();
  if (saved && saved.base !== JSON.stringify(state)) store.clear();
})(typeof window === "undefined" ? globalThis : window);
