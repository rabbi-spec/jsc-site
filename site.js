/* Seacoast Chabad homepage hero. Split from custom-header-code-NEW.txt, 1 Dec 2026.
   Serve as text/javascript (or application/javascript). Do not rename the extension. */
(function () {
try {
var VIDEO = "https://www.jewishseacoast.com/media/av/1398/rOfx13987057.mp4";
var POSTER = "https://www.jewishseacoast.com/media/images/1398/MRxq13987059.jpg";
var EVENTS = "/templates/articlecco_cdo/aid/7418209/jewish/Upcoming-Events.htm";
var DONATE = "/4238509";
var TITLES = {
"5685188": "Chanukah 2026",
"5919486": "Hebrew School of the Arts",
"4869140": "Shabbat Services",
"4199187": "Pizza and Kabbalah"
};
var started = false;
function ready(fn) {
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
else fn();
}
function isHome() {
var b = document.body;
if (!b || !b.classList) return false;
return b.classList.contains("section_root") ||
(b.classList.contains("cco_body") && b.classList.contains("home"));
}
function aidOf(href) {
if (!href) return "";
var m = String(href).match(/\/(?:aid\/)?(\d{6,})/i);
if (m) return m[1];
m = String(href).match(/(?:^|\/)(\d{6,})(?:\/|$|\.|\?)/);
return m ? m[1] : "";
}
function safeHref(href) {
if (!href) return "";
var h = String(href).trim();
if (!h || /^javascript:/i.test(h) || /^data:/i.test(h) || h === "#") return "";
return h;
}
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function textOf(el) {
if (!el) return "";
var html = el.innerHTML || el.textContent || "";
var t = String(html).replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ");
return t.replace(/\s+/g, " ").trim();
}
function bgUrl(el) {
if (!el) return "";
var style = (el.getAttribute("style") || "") + " " + (el.style && el.style.backgroundImage ? el.style.backgroundImage : "");
var m = /url\((['"]?)([^"')]+)\1\)/.exec(style);
if (m && m[2] && m[2].indexOf("spacer.gif") === -1) return m[2];
try {
if (window.getComputedStyle) {
var bg = window.getComputedStyle(el).backgroundImage || "";
m = /url\((['"]?)([^"')]+)\1\)/.exec(bg);
if (m && m[2] && m[2].indexOf("spacer.gif") === -1) return m[2];
}
} catch (e) {}
return "";
}
function imgOf(slide) {
var img = slide.querySelector("img");
if (img) {
var src = img.getAttribute("src") || "";
if (src && src.indexOf("spacer.gif") === -1) return src;
var u = bgUrl(img);
if (u) return u;
}
return bgUrl(slide);
}
function captionFor(slider, slide, index) {
var key = slide.getAttribute("caption") || "";
var cap = null;
if (key) {
try { cap = slider.querySelector(key) || slider.querySelector(key.replace(/^\./, "")); } catch (e) {}
if (!cap && key.charAt(0) === ".") cap = slider.querySelector(".cycle-html-caption" + key);
}
if (!cap) cap = slider.querySelector(".cycle-html-caption.caption-" + index);
return cap;
}
function shortCta(label, aid) {
var t = (label || "").replace(/\s+/g, " ").trim();
if (/register/i.test(t)) return "Register";
if (/sponsor/i.test(t) && /kiddush/i.test(t)) return "Sponsor a Kiddush";
if (/chanukah|events & more/i.test(t)) return "Chanukah Events & More";
if (/click here/i.test(t)) return "Learn more";
if (t && t.length <= 42) return t;
if (aid === "5919486") return "Register";
if (aid === "4869140") return "Sponsor a Kiddush";
if (aid === "5685188") return "Chanukah Events & More";
return "Learn more";
}
function teaserFrom(cap, title) {
if (!cap) return "";
var raw = textOf(cap);
if (title) raw = raw.replace(title, "");
raw = raw.replace(/click here.*$/i, "").replace(/\s+/g, " ").trim();
if (raw.length > 110) raw = raw.slice(0, 107).replace(/\s+\S*$/, "") + "…";
return raw;
}
function findHeroSlider() {
var table = document.querySelector(".hp-table");
if (!table) return null;
var row = table.querySelector(".hp-row-first") || table.querySelector(".hp-row");
if (!row) return null;
return row.querySelector(".widget-4.promo_slider, .promo_slider");
}
function bannerInfo() {
var banner = document.querySelector(".hp-table .widget-4.banner, .widget-4.banner");
if (!banner) return null;
var a = banner.querySelector(".title a, a.readMore, a[href]");
var href = a ? safeHref(a.getAttribute("href")) : "";
if (!href) return null;
var title = textOf(banner.querySelector(".title")) || textOf(a);
var img = banner.querySelector(".icon img, img");
var src = img && img.getAttribute("src") && img.getAttribute("src").indexOf("spacer.gif") === -1 ? img.getAttribute("src") : "";
var cta = textOf(banner.querySelector("a.readMore")) || "More Info";
return { el: banner, href: href, aid: aidOf(href), title: title, image: src, cta: cta, teaser: "" };
}
function slidesFrom(slider) {
var wraps = slider.querySelectorAll(".slides .slide_wrapper, .slide_wrapper");
var items = [];
var i, slide, link, href, aid, cap, title, cta, item;
for (i = 0; i < wraps.length; i++) {
slide = wraps[i];
link = slide.querySelector("a[href]");
href = link ? safeHref(link.getAttribute("href")) : "";
if (!href) continue;
aid = aidOf(href);
cap = captionFor(slider, slide, i);
title = cap ? textOf(cap.querySelector("big")) : "";
if (!title && TITLES[aid]) title = TITLES[aid];
if (!title) title = link.getAttribute("title") || "";
cta = cap ? textOf(cap.querySelector("a.readMore, a")) : "";
item = {
href: href,
aid: aid,
title: title || "Learn more",
image: imgOf(slide),
cta: shortCta(cta, aid),
teaser: teaserFrom(cap, title)
};
items.push(item);
}
return items;
}
function tileHtml(item) {
var img = item.image
? '<img class="sjcc-tile-img" src="' + esc(item.image) + '" alt="">'
: '<span class="sjcc-tile-img" aria-hidden="true"></span>';
var teaser = item.teaser ? '<p class="sjcc-tile-text">' + esc(item.teaser) + "</p>" : "";
return '<a class="sjcc-tile" href="' + esc(item.href) + '">' +
img +
'<div class="sjcc-tile-body">' +
"<h3 class=\"sjcc-tile-title\">" + esc(item.title) + "</h3>" +
teaser +
'<span class="sjcc-tile-cta">' + esc(item.cta) + "</span>" +
"</div></a>";
}
function bindVideo(root) {
var video = root.querySelector(".sjcc-hero-video");
if (!video) return;
var reduce = false;
try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
if (reduce) {
video.pause();
video.removeAttribute("autoplay");
return;
}
var play = function () {
var p = video.play();
if (p && typeof p.catch === "function") p.catch(function () {});
};
if (video.readyState >= 2) play();
else video.addEventListener("canplay", play, { once: true });
}
function init() {
if (started) return;
if (!isHome()) return;
var slider = findHeroSlider();
if (!slider) return;
var items = slidesFrom(slider);
var banner = bannerInfo();
var seen = {};
var i, aid;
for (i = 0; i < items.length; i++) {
aid = items[i].aid || items[i].href;
seen[aid] = true;
if ((!items[i].title || items[i].title === "Learn more") && banner && banner.aid && banner.aid === items[i].aid && banner.title) {
items[i].title = banner.title;
}
if (!items[i].image && banner && banner.aid === items[i].aid && banner.image) items[i].image = banner.image;
}
if (banner && !seen[banner.aid || banner.href]) {
items.push(banner);
seen[banner.aid || banner.href] = true;
}
if (!items.length) return;
started = true;
var tiles = "";
for (i = 0; i < items.length; i++) tiles += tileHtml(items[i]);
var hero = document.createElement("div");
hero.className = "sjcc-hero";
hero.setAttribute("role", "region");
hero.setAttribute("aria-label", "Seacoast Jewish Community Center");
hero.innerHTML =
'<div class="sjcc-hero-stage">' +
'<div class="sjcc-hero-media">' +
'<img class="sjcc-hero-poster" src="' + POSTER + '" alt="Seacoast Jewish Community Center. Your Jewish Home on the Seacoast.">' +
'<video class="sjcc-hero-video" autoplay muted loop playsinline preload="metadata" poster="' + POSTER + '" aria-hidden="true">' +
'<source src="' + VIDEO + '" type="video/mp4">' +
"</video>" +
"</div>" +
'<div class="sjcc-hero-actions">' +
'<a href="' + EVENTS + '">Upcoming Events</a>' +
'<a class="sjcc-btn-gold" href="' + DONATE + '">Donate</a>' +
"</div>" +
"</div>" +
'<div class="sjcc-hero-tiles">' + tiles + "</div>";
var row = slider.closest(".hp-row") || slider;
if (!row.parentNode) return;
row.parentNode.insertBefore(hero, row);
slider.classList.add("sjcc-slider-replaced");
if (banner && seen[banner.aid || banner.href] && banner.el) {
banner.el.classList.add("sjcc-banner-replaced");
}
document.documentElement.classList.add("sjcc-ready");
bindVideo(hero);
}
function boot() {
try { init(); } catch (e) {}
if (!started) {
var tries = 0;
var t = setInterval(function () {
tries += 1;
try { init(); } catch (e) {}
if (started || tries >= 8) clearInterval(t);
}, 400);
}
}
ready(boot);
} catch (e) {}
})();
