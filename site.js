/* jsc-site v8.8.1 (Jan 1, 2027): Navigating Grief flyer URL pinned to commit. */
/* jsc-site v8.8.0 (Jan 1, 2027): Upcoming Programs adds Navigating Grief, Sun Jan 10 10 AM (/grief). */
/* jsc-site v8.7.9 (Dec 30, 2026): Chai Club goal bar simplified: amount, goal, bar with % on the fill; no Join Now or extra lines. */
/* jsc-site v8.7.8 (Dec 30, 2026): Chai Club page monthly goal progress bar ($3,816 of $10,000). */
/* jsc-site v8.7.7 (Dec 29, 2026): Pizza & Kabbalah skips Wed Dec 30 (no class); homepage shows Jan 6. */
/* jsc-site v8.7.6 (Dec 27, 2026): Chai Club Silver row adds Linda McGrath. */
/* jsc-site v8.7.5 (Dec 26, 2026): Chai Club Silver row adds Simon & Inna Raskin ($108/month). */
/* jsc-site v8.7.4 (Dec 23, 2026): Chai Club Bronze row adds Margarita Shugol ($18/month). */
/* jsc-site v8.7.1 (Dec 22, 2026): Year-End Appeal form (/yearend, form 7770749) phone fixes: card top no longer clipped, wide Other amount box, live Total above Donate, one Phone Number box. */
/* jsc-site v5.9.0: post-Chanukah homepage. Featured card = Schnur Family Hebrew School of the Arts (no expiry); upcoming = BLT, Next Genesis, Pizza & Kabbalah, JWC Perfume Making, Teen Shabbaton (each auto-hides after its date). */
(function () {
  try {
    var VIDEO = "https://cdn.jsdelivr.net/gh/rabbi-spec/jsc-site@4db4053245abbd0f571fcc6d8bb7f5ff8a4bd06a/hero/hero_v5.mp4";
    var POSTER = "https://cdn.jsdelivr.net/gh/rabbi-spec/jsc-site@4db4053245abbd0f571fcc6d8bb7f5ff8a4bd06a/hero/hero_v5_poster.jpg";
    var EVENTS = window.SJCC_EVENTS_URL || "/templates/events.asp";
    var EVENTS_SOURCE = "/templates/articlecco_cdo/aid/5689970/jewish/Events.htm";
    var EVENTS_FALLBACK = window.SJCC_EVENTS_FALLBACK || "/templates/articlecco_cdo/aid/7418209/jewish/Upcoming-Events.htm";
    var DONATE = "/4970020"; /* v5.4: ChabadOne built-in online donation form (was /4238509, the long Donate info page) */
    var TITLES = {
      "5685188": "Chanukah 2026",
      "5919486": "Hebrew School of the Arts",
      "4869140": "Shabbat Services",
      "4199187": "Pizza and Kabbalah"
    };
    var BROKEN_SHABBAT = /Hbay11768154/i;
    var started = false;

    /* Resolve image URLs from this script's location so one GitHub
       commit works with any jsDelivr SHA, @main, or a local preview. */
    var SCRIPT_ASSET_BASE = (function () {
      var src = "";
      try {
        if (document.currentScript && document.currentScript.src) src = document.currentScript.src;
      } catch (e) {}
      if (!src) {
        var scripts = document.getElementsByTagName("script");
        var i, s;
        for (i = scripts.length - 1; i >= 0; i--) {
          s = scripts[i].src || "";
          if (/\/site\.js(?:\?|$)/.test(s)) { src = s; break; }
        }
      }
      if (src) return src.replace(/\/site\.js(?:\?.*)?$/, "/images/");
      return "images/";
    })();

    function assetBase() {
      if (window.SJCC_ASSET_BASE) return window.SJCC_ASSET_BASE;
      return SCRIPT_ASSET_BASE;
    }

    function asset(name) {
      var base = assetBase();
      if (!base) return name;
      return base.replace(/\/?$/, "/") + name.replace(/^\//, "");
    }

    function eventsFeedUrl() {
      return window.SJCC_EVENTS_FEED || EVENTS_SOURCE;
    }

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

    function decodeEntities(s) {
      return String(s == null ? "" : s)
        .replace(/&amp;/gi, "&")
        .replace(/&quot;|&#34;|&#x22;/gi, "\"")
        .replace(/&#39;|&apos;|&#x27;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&nbsp;/gi, " ");
    }

    function textOf(el) {
      if (!el) return "";
      var t = el.textContent || "";
      t = decodeEntities(t);
      return t.replace(/\s+/g, " ").trim();
    }

    function cleanUrl(u) {
      if (!u) return "";
      var s = String(u).trim();
      s = s.replace(/&amp;/gi, "&");
      s = s.replace(/&quot;|&#34;|&#x22;/gi, "");
      s = s.replace(/^['"]+|['"]+$/g, "");
      s = s.replace(/[);]+$/g, "");
      return s.trim();
    }

    function bgUrl(el) {
      if (!el) return "";
      var style = (el.getAttribute("style") || "") + " " + (el.style && el.style.backgroundImage ? el.style.backgroundImage : "");
      var m = /url\((['"]?)([^"')]+)\1\)/.exec(style);
      if (m && m[2] && m[2].indexOf("spacer.gif") === -1) return cleanUrl(m[2]);
      try {
        if (window.getComputedStyle) {
          var bg = window.getComputedStyle(el).backgroundImage || "";
          m = /url\((['"]?)([^"')]+)\1\)/.exec(bg);
          if (m && m[2] && m[2].indexOf("spacer.gif") === -1) return cleanUrl(m[2]);
        }
      } catch (e) {}
      return "";
    }

    function imgOf(slide) {
      var img = slide.querySelector("img");
      if (img) {
        var src = cleanUrl(img.getAttribute("src") || "");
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
      /* Only the first homepage row is the hero. Never fall back to the
         Learning & Inspiration (or any later) slider. */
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
      var src = img && img.getAttribute("src") && img.getAttribute("src").indexOf("spacer.gif") === -1 ? cleanUrl(img.getAttribute("src")) : "";
      var cta = textOf(banner.querySelector("a.readMore")) || "More Info";
      return { el: banner, href: href, aid: aidOf(href), title: title, image: src, cta: cta, teaser: "" };
    }

    function shabbatServicesPhoto() {
      return asset("tile-shabbat-services.jpg");
    }

    function fixTileImage(item) {
      if (item.image) item.image = cleanUrl(item.image);
      var isShabbat = item.aid === "4869140" || /shabbat services/i.test(item.title || "");
      if (isShabbat && (!item.image || BROKEN_SHABBAT.test(item.image))) {
        item.image = shabbatServicesPhoto();
      }
      /* Never leave a blank box: Chanukah tile gets its own picture. */
      if (!item.image && (item.aid === "5685188" || /chanukah/i.test(item.title || ""))) {
        item.image = asset("tile-chanukah-2026.jpg");
      }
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
        fixTileImage(item);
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

    function el(tag, className, text) {
      var n = document.createElement(tag);
      if (className) n.className = className;
      if (text != null && text !== "") n.textContent = text;
      return n;
    }

    function programs() {
      return [
        {
          title: "Hebrew School",
          line: "Sundays, 10–12 · Ages 3–13",
          href: "/templates/section_cdo/aid/5919486/jewish/Hebrew-School-of-The-Arts.htm",
          cta: "Visit the school",
          photo: asset("program-hebrew-school.jpg"),
          alt: "Children at Seacoast Hebrew School of the Arts"
        },
        {
          title: "Jewish Women's Circle",
          line: "Thursdays, 6:00 PM · Monthly",
          href: "/templates/articlecco_cdo/aid/7419750/jewish/Jewish-Women-Circle.htm",
          cta: "See the circle",
          photo: asset("program-jwc.jpg"),
          alt: "Women together at a Jewish Women's Circle gathering"
        },
        {
          title: "C-Teens",
          line: "Jewish teens, grades 7–12",
          href: "/templates/articlecco_cdo/aid/7420009/jewish/C-Teens-of-The-Seacoast.htm",
          cta: "Join C-Teens",
          photo: asset("program-cteens.jpg"),
          alt: "Seacoast C-Teens at the New York City Shabbaton"
        },
        {
          title: "Shabbat",
          line: "Services, followed by Kiddush",
          href: "/templates/articlecco_cdo/aid/7419777/jewish/Shabbat-Services.htm",
          cta: "Shabbat times",
          photo: asset("program-shabbat.jpg"),
          alt: "A Shabbat table set with challah and wine"
        }
      ];
    }

    function buildPrograms() {
      if (document.querySelector(".sjcc-programs")) return null;
      var section = el("section", "sjcc-v2-section sjcc-programs");
      section.setAttribute("aria-label", "Programs");
      var header = el("div", "sjcc-v2-header");
      header.appendChild(el("span", "sjcc-v2-eyebrow", "Programs"));
      header.appendChild(el("h2", "", "A place for every age"));
      header.appendChild(el("p", "", "Explore Jewish life together, from Hebrew School to Shabbat."));
      section.appendChild(header);
      var grid = el("div", "sjcc-programs-grid");
      var list = programs();
      var i, card, img, body, item;
      for (i = 0; i < list.length; i++) {
        item = list[i];
        card = el("a", "sjcc-program-card");
        card.setAttribute("href", item.href);
        img = el("img", "sjcc-program-photo");
        img.setAttribute("src", item.photo);
        img.setAttribute("alt", item.alt);
        card.appendChild(img);
        body = el("div", "sjcc-program-body");
        body.appendChild(el("h3", "", item.title));
        body.appendChild(el("p", "", item.line));
        body.appendChild(el("span", "sjcc-action", item.cta));
        card.appendChild(body);
        grid.appendChild(card);
      }
      section.appendChild(grid);
      return section;
    }


    function imgOfNode(node) {
      if (!node) return "";
      var img = node.querySelector && node.querySelector("img[src]");
      if (img) {
        var src = cleanUrl(img.getAttribute("src") || img.src || "");
        if (src && !/spacer\.gif/i.test(src)) return src;
      }
      var el = node.querySelector && node.querySelector("[style*='background-image']");
      if (el) {
        var bg = bgUrl(el);
        if (bg) return bg;
      }
      return "";
    }

    /* Event card pictures. Order of preference:
       1) the event's own picture (from the source page, or the event's own
          page once it loads; see upgradeEventPhotos),
       2) a distinct illustration chosen by the event's name.
       Never a program photo (Hebrew School, Women's Circle, C-Teens,
       Shabbat), and no two cards share a picture. */
    var EVENT_ART = [
      [/car\s*menorah|menorah\s*parade|car\s*parade/, "event-car-menorah-parade.jpg"],
      [/riverwood|riverwods/, "flyer-riverwoods.jpg"],
      [/grand/, "event-grand-celebration.jpg"],
      [/\blit\b|candle\s*light|menorah\s*light/, "event-chanukah-lit.jpg"],
      [/pop[\s-]*up|\bshop\b|market|bazaar/, "event-popup-shop.jpg"],
      [/jewelry|jwc|women|ladies|circle/, "flyer-jewelry-meaning.jpg"],
      [/adult|singles|young professional/, "event-adult-party.jpg"],
      [/portsmouth|parade/, "event-portsmouth-parade.jpg"]
    ];
    var EVENT_ART_POOL = [
      "event-generic.jpg", "event-grand-celebration.jpg", "event-popup-shop.jpg",
      "event-portsmouth-parade.jpg", "flyer-riverwoods.jpg", "event-adult-party.jpg",
      "event-chanukah-lit.jpg", "flyer-jewelry-meaning.jpg", "event-car-menorah-parade.jpg"
    ];
    var PROGRAM_PHOTO = /program-(hebrew-school|jwc|cteens|shabbat)|tile-shabbat-services/i;

    function eventArt(ev, used) {
      var t = (((ev && ev.title) || "") + " " + ((ev && ev.href) || "")).toLowerCase();
      var i, name = "";
      for (i = 0; i < EVENT_ART.length; i++) {
        if (EVENT_ART[i][0].test(t)) { name = EVENT_ART[i][1]; break; }
      }
      if (!name || (used && used[name])) {
        for (i = 0; i < EVENT_ART_POOL.length; i++) {
          if (!used || !used[EVENT_ART_POOL[i]]) { name = EVENT_ART_POOL[i]; break; }
        }
      }
      if (!name) name = "event-generic.jpg";
      if (used) used[name] = true;
      return asset(name);
    }

    function eventPhoto(ev, used) {
      if (ev && ev.image && !PROGRAM_PHOTO.test(ev.image)) {
        ev.ownImage = true;
        if (used) used[ev.image] = true;
        return ev.image;
      }
      return eventArt(ev, used);
    }

    function eventPhotoAlt(ev) {
      var title = (ev && ev.title) || "Upcoming event";
      return title;
    }

    function formatEventDate(iso, time, fallback) {
      if (fallback) return fallback;
      if (!iso) return "";
      var parts = String(iso).split("-");
      if (parts.length < 3) return time || "";
      var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      var days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (isNaN(d.getTime())) return time || "";
      var label = days[d.getDay()] + ", " + months[d.getMonth()] + " " + d.getDate();
      if (time) label += " · " + time;
      return label;
    }

    function eventCta(raw) {
      var t = (raw || "").replace(/\s+/g, " ").trim();
      if (/rsvp/i.test(t)) return "RSVP";
      if (/register/i.test(t)) return "Register";
      if (/sign\s*up/i.test(t)) return "Sign Up";
      if (/click here|learn more|details|more/i.test(t)) return "Learn more";
      if (t && t.length <= 24) return t;
      return "Learn more";
    }

    function parseDateNear(text) {
      var t = decodeEntities(text || "").replace(/\s+/g, " ").trim();
      if (!t) return { iso: "", time: "", label: "" };
      var months = "January|February|March|April|May|June|July|August|September|October|November|December";
      var monAbbr = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec";
      var m = t.match(new RegExp("(?:(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\\s+)?(" + months + "|" + monAbbr + ")\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s*(202\\d))?", "i"));
      var iso = "", label = "", time = "";
      if (m) {
        var monMap = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
        var monName = m[2].toLowerCase().replace(/\.$/, "");
        var monNum = monMap[monName.slice(0, 3)] || monMap[monName];
        var year = m[4] ? Number(m[4]) : 2026;
        if (monNum) {
          iso = year + "-" + String(monNum).padStart(2, "0") + "-" + String(Number(m[3])).padStart(2, "0");
        }
      }
      var tm = t.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
      if (tm) {
        time = tm[1] + (tm[2] ? ":" + tm[2] : ":00") + " " + tm[3].toUpperCase();
        if (tm[2] === "00") time = tm[1] + ":00 " + tm[3].toUpperCase();
      }
      label = formatEventDate(iso, time, "");
      if (!label && m) {
        label = (m[1] ? m[1] + ", " : "") + m[2] + " " + Number(m[3]);
        if (time) label += " · " + time;
      }
      return { iso: iso, time: time, label: label };
    }


    /* Skip the events listing page itself, its heading, and other
       non-event links the calendar/article pages always include. */
    function isEventListingHref(href) {
      var h = String(href || "").toLowerCase();
      if (!h) return true;
      if (/templates\/events\.asp(\?|#|$|\/)/i.test(h)) return true;
      if (/\/centers\/events(\/|\?|$)/i.test(h)) return true;
      if (/upcoming-events(?:\.htm)?/i.test(h)) return true;
      if (/\/jewish\/events\.htm/i.test(h)) return true;
      if (/(?:aid\/|=)5689970\b/i.test(h)) return true;
      if (/(?:aid\/|=)7418209\b/i.test(h)) return true;
      return false;
    }

    function isNonEventTitle(title) {
      var s = String(title || "").replace(/\s+/g, " ").trim();
      if (!s) return true;
      if (/^(events|upcoming events|upcoming event|event calendar|events calendar|calendar of events|calendar|all events|see all events|event listings?)$/i.test(s)) return true;
      if (/^(home|sponsorship|privacy policy|contact us|about us|donate|subscribe|sign in|search|click here|learn more|read more|see all)$/i.test(s)) return true;
      if (/^chanukah fund$/i.test(s)) return true;
      if (/^«?\s*back to\b/i.test(s)) return true;
      return false;
    }

    function pushEvent(items, seen, ev) {
      if (!ev || !ev.title || !ev.href) return;
      ev.href = safeHref(ev.href);
      if (!ev.href) return;
      ev.title = String(ev.title).replace(/Riverwods/gi, "Riverwoods");
      var key = (ev.title + "|" + ev.href).toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      ev.cta = eventCta(ev.cta);
      if (!ev.dateLabel && (ev.iso || ev.time)) ev.dateLabel = formatEventDate(ev.iso, ev.time, ev.dateLabel);
      items.push(ev);
    }

    function parseEventsDoc(doc) {
      var items = [];
      var seen = {};
      var i, node, ev, href, title, line, cta, date;

      var feed = doc.querySelectorAll("article.sjcc-feed-event, [data-sjcc-event]");
      for (i = 0; i < feed.length; i++) {
        node = feed[i];
        href = node.getAttribute("data-href") || (node.querySelector("a[href]") && node.querySelector("a[href]").getAttribute("href"));
        title = node.getAttribute("data-title") || textOf(node.querySelector("h3, h2, .title")) || textOf(node);
        line = node.getAttribute("data-line") || textOf(node.querySelector("p, .teaser"));
        if (line && title && line.indexOf(title) !== -1) line = line.replace(title, "").trim();
        cta = node.getAttribute("data-cta") || textOf(node.querySelector(".cta, a.readMore, a"));
        if (isNonEventTitle(title) || isEventListingHref(href)) continue;
        ev = {
          href: href,
          title: title,
          line: line,
          cta: cta,
          iso: node.getAttribute("data-date") || "",
          time: node.getAttribute("data-time") || "",
          dateLabel: node.getAttribute("data-date-label") || "",
          image: node.getAttribute("data-image") || imgOfNode(node)
        };
        if (!ev.dateLabel) ev.dateLabel = formatEventDate(ev.iso, ev.time, "");
        pushEvent(items, seen, ev);
      }
      if (items.length) return items;

      var links = doc.querySelectorAll("a[href]");
      for (i = 0; i < links.length; i++) {
        node = links[i];
        href = safeHref(node.getAttribute("href"));
        if (!href) continue;
        if (isEventListingHref(href)) continue;
        if (/javascript:|tools\/|login|search|templates\/section/i.test(href) && !/aid\/\d{6,}/i.test(href)) continue;
        title = textOf(node);
        if (!title || title.length < 4 || title.length > 80) continue;
        if (isNonEventTitle(title)) continue;
        var aid = aidOf(href);
        var isEventish = /chanukah|parade|circle|kiddush|shabbat|teen|mommy|celebration|party|shop|menorah|jewelry|lit|riverwoods|workshop|class|popup|pop-up|sign\s*up/i.test(title + " " + href);
        /* A bare "event" in a heading or /events.asp path is not enough. */
        if (!aid && !isEventish) continue;
        if (aid && isEventListingHref(href)) continue;
        var parent = node.parentNode;
        var blob = textOf(parent) + " " + textOf(parent && parent.parentNode);
        date = parseDateNear(blob);
        ev = {
          href: href,
          title: title,
          line: "",
          cta: /register|rsvp/i.test(blob) ? "Register" : "Learn more",
          iso: date.iso,
          time: date.time,
          dateLabel: date.label,
          image: imgOfNode(node.parentNode || node)
        };
        /* Skip nav-like repeats of program pages without a date */
        if (!ev.dateLabel && !isEventish) continue;
        pushEvent(items, seen, ev);
      }
      return items;
    }

    function buildEventsSection(events) {
      if (document.querySelector(".sjcc-events")) return null;
      if (!events || !events.length) return null;
      var section = el("section", "sjcc-v2-section sjcc-events");
      section.setAttribute("aria-label", "Upcoming Events");
      var header = el("div", "sjcc-v2-header");
      header.appendChild(el("span", "sjcc-v2-eyebrow", "Coming up"));
      header.appendChild(el("h2", "", "Upcoming Events"));
      header.appendChild(el("p", "", "Join us for these upcoming programs at Seacoast Chabad Jewish Center."));
      section.appendChild(header);
      var grid = el("div", "sjcc-events-grid");
      var max = Math.min(events.length, 6);
      var i, card, ev;
      var cards = [];
      var used = {};
      for (i = 0; i < max; i++) {
        if (events[i] && events[i].image && !PROGRAM_PHOTO.test(events[i].image)) used[events[i].image] = true;
      }
      for (i = 0; i < max; i++) {
        ev = events[i];
        card = el("a", "sjcc-event-card");
        card.setAttribute("href", ev.href);
        var photo = el("img", "sjcc-event-photo");
        photo.setAttribute("src", eventPhoto(ev, used));
        photo.setAttribute("data-own", ev.ownImage ? "1" : "");
        photo.setAttribute("alt", eventPhotoAlt(ev));
        card.appendChild(photo);
        if (ev.dateLabel) {
          var timeEl = el("time", "sjcc-event-date", ev.dateLabel);
          if (ev.iso) timeEl.setAttribute("datetime", ev.iso);
          card.appendChild(timeEl);
        }
        card.appendChild(el("h3", "", ev.title));
        if (ev.line) card.appendChild(el("p", "", ev.line));
        else card.appendChild(el("p", "sjcc-empty-line", "\u00a0"));
        card.appendChild(el("span", "sjcc-action", ev.cta || "Learn more"));
        grid.appendChild(card);
        cards.push({ card: card, photo: photo, ev: ev });
      }
      section.appendChild(grid);
      section.sjccCards = cards;
      var more = el("p", "sjcc-events-more");
      var all = el("a", "", "See All Events");
      all.setAttribute("href", EVENTS);
      more.appendChild(all);
      section.appendChild(more);
      return section;
    }

    function insertAfterHero(node) {
      if (!node) return;
      var hero = document.querySelector(".sjcc-hero");
      if (hero && hero.parentNode) {
        if (hero.nextSibling) hero.parentNode.insertBefore(node, hero.nextSibling);
        else hero.parentNode.appendChild(node);
        return;
      }
      var table = document.querySelector(".hp-table");
      if (table && table.parentNode) table.parentNode.insertBefore(node, table);
    }

    function fetchEventsFrom(url) {
      if (!url || !window.fetch) {
        return Promise.resolve([]);
      }
      return window.fetch(url, { credentials: "same-origin" }).then(function (res) {
        if (!res.ok) return "";
        return res.text();
      }).then(function (html) {
        if (!html) return [];
        try {
          return parseEventsDoc(new DOMParser().parseFromString(html, "text/html")) || [];
        } catch (e) {
          return [];
        }
      }).catch(function () { return []; });
    }

    /* Try each event's own page for its flyer/thumbnail (og:image). Only
       used when it is a real, distinct picture; otherwise the illustration
       stays. Same-origin only, so Cloudflare/CORS never get in the way. */
    var GENERIC_PAGE_IMG = /yuoK11321144|spacer\.gif|\/images\/1\/|logo|icon_/i;

    function sameOrigin(href) {
      if (!href) return false;
      if (/^\//.test(href) && !/^\/\//.test(href)) return true;
      try { return new URL(href, window.location.href).origin === window.location.origin; } catch (e) { return false; }
    }

    function pageImage(html) {
      try {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var m = doc.querySelector('meta[property="og:image"], meta[name="twitter:image"]');
        var u = m ? cleanUrl(m.getAttribute("content") || "") : "";
        if (!u || GENERIC_PAGE_IMG.test(u)) return "";
        return new URL(u, window.location.href).href;
      } catch (e) { return ""; }
    }

    function upgradeEventPhotos(section) {
      if (!section || !section.sjccCards || !window.fetch || window.SJCC_EVENTS_FEED) return;
      var cards = section.sjccCards;
      Promise.all(cards.map(function (c) {
        if (c.ev.ownImage || !sameOrigin(c.ev.href)) return Promise.resolve("");
        return window.fetch(c.ev.href, { credentials: "same-origin" }).then(function (r) {
          return r.ok ? r.text() : "";
        }).then(pageImage).catch(function () { return ""; });
      })).then(function (urls) {
        var count = {}, i;
        for (i = 0; i < urls.length; i++) if (urls[i]) count[urls[i]] = (count[urls[i]] || 0) + 1;
        urls.forEach(function (u, idx) {
          if (!u || count[u] > 1) return; /* same picture on several pages = site default */
          var probe = new Image();
          probe.onload = function () {
            if (probe.naturalWidth < 300) return;
            cards[idx].photo.setAttribute("src", u);
            cards[idx].photo.setAttribute("data-own", "1");
          };
          probe.src = u;
        });
      });
    }

    function loadEventsThenInsert(beforeNode) {
      var insert = function (events) {
        var section = buildEventsSection(events);
        if (!section) return;
        upgradeEventPhotos(section);
        if (beforeNode && beforeNode.parentNode) {
          beforeNode.parentNode.insertBefore(section, beforeNode);
        } else {
          insertAfterHero(section);
        }
      };
      if (!window.fetch) {
        insert([]);
        return;
      }
      /* Local preview can point at a static feed. On the live site,
         scrape event cards from the Events article (aid 5689970),
         then fall back to the earlier Upcoming Events article
         (aid 7418209). Visible "Upcoming Events" / "See All Events"
         links go to EVENTS (/templates/events.asp), not these feeds. */
      var previewFeed = window.SJCC_EVENTS_FEED;
      if (previewFeed) {
        fetchEventsFrom(previewFeed).then(insert);
        return;
      }
      fetchEventsFrom(EVENTS_SOURCE).then(function (events) {
        if (events && events.length) return events;
        return fetchEventsFrom(EVENTS_FALLBACK);
      }).then(insert);
    }

    function enhanceSubscribe() {
      var form = document.querySelector(".hp_subscribe form, .widget-4.subscribe form");
      if (!form || form.getAttribute("data-sjcc-labeled")) return;
      var fields = [
        { id: "Fname", name: "fname", label: "First Name" },
        { id: "Lname", name: "lname", label: "Last Name" },
        { id: "Email", name: "email", label: "Email Address", extra: "sjcc-field-email" }
      ];
      var i, spec, input, label, wrap, labels;
      for (i = 0; i < fields.length; i++) {
        spec = fields[i];
        input = form.querySelector('input[name="' + spec.name + '"]') || form.querySelector("#" + spec.id);
        if (!input || !form.contains(input)) continue;
        if (input.parentNode && input.parentNode.classList && input.parentNode.classList.contains("sjcc-field")) continue;
        label = form.querySelector("label[for='" + spec.id + "']");
        if (!label) {
          labels = form.querySelectorAll("label");
          /* fall through — create if missing */
        }
        if (!label) {
          label = el("label", "", spec.label);
          label.setAttribute("for", spec.id);
        } else if (!textOf(label)) {
          label.textContent = spec.label;
        }
        wrap = el("div", "sjcc-field" + (spec.extra ? " " + spec.extra : ""));
        input.parentNode.insertBefore(wrap, label && label.parentNode === input.parentNode && label.nextSibling === input ? label : input);
        if (label.parentNode) wrap.appendChild(label);
        else wrap.appendChild(label);
        wrap.appendChild(input);
      }
      var submit = form.querySelector('#submit, input[type="submit"]');
      if (submit && !(submit.parentNode && submit.parentNode.classList && submit.parentNode.classList.contains("sjcc-field"))) {
        wrap = el("div", "sjcc-field sjcc-field-submit");
        submit.parentNode.insertBefore(wrap, submit);
        wrap.appendChild(submit);
      }
      form.setAttribute("data-sjcc-labeled", "1");
    }


    function hideLearning() {
      var nodes = document.querySelectorAll(".header-title, .widget_header h5, .widget_header h4");
      var i, node, row;
      for (i = 0; i < nodes.length; i++) {
        node = nodes[i];
        if (!/learning\s*&\s*inspiration/i.test(textOf(node))) continue;
        row = node.closest(".hp-row") || node.closest(".widget-4") || node.closest(".promo_slider");
        if (row) row.classList.add("sjcc-learning-hidden");
      }
    }

    function fixFacebookEmbed() {
      var box = document.querySelector(".widget-4.facebook_likebox .js-facebook-iframe") ||
        document.querySelector(".js-facebook-iframe");
      if (!box) return;
      var iframe = box.querySelector("iframe");
      var page = "https://www.facebook.com/JewishSeacoast";
      var width = Math.max(260, Math.min((box.offsetWidth || 340), 500));
      var src = "https://www.facebook.com/plugins/page.php?href=" + encodeURIComponent(page) +
        "&tabs=timeline&width=" + Math.floor(width) +
        "&height=500&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true";
      if (!iframe) {
        iframe = document.createElement("iframe");
        box.appendChild(iframe);
      }
      iframe.setAttribute("src", src);
      iframe.setAttribute("width", String(Math.floor(width)));
      iframe.setAttribute("height", "500");
      iframe.setAttribute("scrolling", "no");
      iframe.setAttribute("frameborder", "0");
      iframe.setAttribute("allowfullscreen", "true");
      iframe.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share");
      iframe.style.border = "none";
      iframe.style.overflow = "hidden";
      iframe.style.width = "100%";
      iframe.style.height = "500px";
      var host = "";
      try { host = (window.location && window.location.hostname) || ""; } catch (e) {}
      if (host === "127.0.0.1" || host === "localhost") {
        iframe.style.display = "none";
      }
      var content = box.closest(".widget_content") || box.parentNode;
      if (content && !content.querySelector(".sjcc-fb-fallback")) {
        var fallback = el("div", "sjcc-fb-fallback");
        fallback.appendChild(el("p", "", "Follow us on Facebook for photos, events, and updates."));
        var fa = el("a", "sjcc-fb-btn", "Follow on Facebook");
        fa.setAttribute("href", "https://www.facebook.com/JewishSeacoast");
        fa.setAttribute("target", "_blank");
        fa.setAttribute("rel", "noopener noreferrer");
        fallback.appendChild(fa);
        if (box.parentNode) box.parentNode.insertBefore(fallback, box);
      }
      iframe.addEventListener("load", function () {
        try {
          if (iframe.getAttribute("src") && /page\.php/.test(iframe.getAttribute("src"))) {
            iframe.classList.add("sjcc-fb-ready");
          }
        } catch (e) {}
      });
    }

    function addInstagram() {
      if (document.querySelector(".sjcc-instagram")) return;
      var fb = document.querySelector(".widget-4.facebook_likebox");
      if (!fb || !fb.parentNode) return;
      var handle = window.SJCC_INSTAGRAM_HANDLE || "jewishseacoast";
      var href = window.SJCC_INSTAGRAM_URL || ("https://www.instagram.com/" + String(handle).replace(/^@/, "") + "/");
      var card = el("div", "sjcc-instagram");
      card.appendChild(el("h5", "", "Instagram"));
      var p = el("p", "");
      p.appendChild(document.createTextNode("Follow us at "));
      var at = el("span", "sjcc-ig-handle", "@" + String(handle).replace(/^@/, ""));
      p.appendChild(at);
      p.appendChild(document.createTextNode(" for recent photos and updates."));
      card.appendChild(p);
      if (href && safeHref(href)) {
        var a = el("a", "sjcc-ig-btn", "Follow on Instagram");
        a.setAttribute("href", href);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
        card.appendChild(a);
      }
      if (fb.nextSibling) fb.parentNode.insertBefore(card, fb.nextSibling);
      else fb.parentNode.appendChild(card);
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
        fixTileImage(items[i]);
      }
      if (banner && !seen[banner.aid || banner.href]) {
        fixTileImage(banner);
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

      var programsSection = buildPrograms();
      if (programsSection) insertAfterHero(programsSection);
      loadEventsThenInsert(programsSection);
      enhanceSubscribe();
      hideLearning();
      fixFacebookEmbed();
      addInstagram();
    }



    function enhanceMobileMenu() {
      var drawer = document.getElementById("co_menu_container") ||
        document.querySelector("#co_menu_container, .co_menu_container");
      var wrapper = document.getElementById("co_menu_container_wrapper") ||
        document.querySelector(".site-nav-wrapper");
      if (!drawer && !wrapper) return;

      var closeBtn = document.querySelector("#co_menu_container > button.cs-mobile-menu-close, button.cs-mobile-menu-close.js-mobile-menu-close");
      if (closeBtn) {
        closeBtn.setAttribute("aria-label", "Close menu");
        closeBtn.setAttribute("title", "Close menu");
        if (!closeBtn.getAttribute("type")) closeBtn.setAttribute("type", "button");
      } else if (drawer && !document.querySelector(".sjcc-menu-close")) {
        closeBtn = el("button", "sjcc-menu-close");
        closeBtn.setAttribute("type", "button");
        closeBtn.setAttribute("aria-label", "Close menu");
        closeBtn.setAttribute("title", "Close menu");
        closeBtn.addEventListener("click", function (e) {
          e.preventDefault();
          var native = document.querySelector(".js-mobile-menu-close, .cs-mobile-menu-close-back, .js-mobile-menu-open");
          if (native) native.click();
          else document.body.classList.remove("menu-open");
        });
        drawer.insertBefore(closeBtn, drawer.firstChild);
      }

      if (!document.querySelector(".sjcc-menu-contact")) {
        var host = drawer || wrapper;
        var box = el("div", "sjcc-menu-contact");
        box.setAttribute("aria-label", "Contact");
        var addr = el("p", "sjcc-menu-address");
        addr.appendChild(document.createTextNode("2299 Woodbury Avenue Suite 5"));
        addr.appendChild(document.createElement("br"));
        addr.appendChild(document.createTextNode("Newington, NH 03801"));
        var phone = el("a", "sjcc-menu-phone", "603-584-4111");
        phone.setAttribute("href", "tel:6035844111");
        box.appendChild(addr);
        box.appendChild(phone);
        host.appendChild(box);
      }

      var openBtn = document.querySelector(".js-mobile-menu-open, .cs-mobile-menu-open");
      if (openBtn && !openBtn.getAttribute("data-sjcc-menu-enhanced")) {
        openBtn.setAttribute("data-sjcc-menu-enhanced", "1");
        openBtn.addEventListener("click", function () {
          setTimeout(function () {
            var btn = document.querySelector("#co_menu_container > button.cs-mobile-menu-close, button.cs-mobile-menu-close.js-mobile-menu-close, button.sjcc-menu-close");
            if (btn) {
              btn.setAttribute("aria-label", "Close menu");
              btn.setAttribute("title", "Close menu");
            }
          }, 0);
        });
      }
    }

    function pinHeader() {
      var header = document.querySelector("#header");
      if (!header) return;
      var spacer = document.getElementById("sjcc-header-spacer");
      if (!spacer) {
        spacer = document.createElement("div");
        spacer.id = "sjcc-header-spacer";
        if (header.parentNode) header.parentNode.insertBefore(spacer, header);
      }
      var size = function () {
        var r = header.getBoundingClientRect();
        var h = Math.max(header.offsetHeight || 0, header.scrollHeight || 0, r && r.height || 0, 48);
        spacer.style.height = h + "px";
        spacer.style.width = "100%";
      };
      header.style.setProperty("position", "fixed", "important");
      header.style.setProperty("top", "0", "important");
      header.style.setProperty("left", "0", "important");
      header.style.setProperty("right", "0", "important");
      header.style.setProperty("width", "100%", "important");
      header.style.setProperty("z-index", "10000", "important");
      header.style.setProperty("background", "#fff", "important");
      header.style.setProperty("box-shadow", "0 2px 12px rgba(18, 57, 54, 0.10)", "important");
      size();
      setTimeout(size, 200);
      setTimeout(size, 800);
      if (!header.getAttribute("data-sjcc-pinned")) {
        header.setAttribute("data-sjcc-pinned", "1");
        window.addEventListener("resize", size);
      }
    }

    function boot() {
      try { pinHeader(); } catch (e) {}
      try { enhanceMobileMenu(); } catch (e) {}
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

/* ===== v5.1 homepage layer ===== */
/* ============================================================
   v5.1 HOMEPAGE CONFIG (preview only). Everything Berel may change lives here.
   ============================================================ */
window.SJCC_CONFIG = {
  /* Page URLs for the two NEW ChabadOne pages. Fill in the short link (e.g. "/7700001") right after creating each page. */
  membershipTile: true, /* v5.7: true = Membership becomes its own tile in Find your place (pair with removing the "More" block on the Community page) */
  urls: { visitors: "/7655759", services: "/7655768", dedication: "/templates/articlecco_cdo/aid/7657251/jewish/Dedication-Opportunities.htm" },
  /* v5.9.0: featured card = the Schnur Family Hebrew School of the Arts (Berel's default whenever no holiday is on).
     No "until": the card does not expire. Image is the home slider Hebrew School banner (hosted on ChabadOne). */
  chanukah: {
    show: true,
    eyebrow: "Sundays \u00b7 10:00 AM\u201312:00 PM \u00b7 Ages 3\u201313",
    title: "The Schnur Family Hebrew School of the Arts",
    line: "Where Judaism comes alive! Registration is open for 2026\u20132027, and full scholarships are available.",
    cta: "Visit the Hebrew School",
    href: "/5919486",
    image: "https://w2.chabad.org/media/images/1378/VasK13788190.png",
    imageAlt: "The Schnur Family Hebrew School of the Arts"
  },
  /* Three quick "stickers" under the hero (replaces the About paragraph) */
  stickers: ["No labels", "No membership", "Come as you are"],
  aboutLink: { t: "About us", h: "/templates/articlecco_cdo/aid/4127210/jewish/About-Us.htm" },
  /* Find your place: 5 general tiles, in this order */
  find: [
    /* Community = the Community hub page (Hebrew School, women's circle, Chanukah, classes, forms and documents) */
    { k: "community", icon: "circle", t: "Community", s: "Programs for all ages", h: "/templates/articlecco_cdo/aid/4199141/jewish/Community.htm" },
    { k: "yjp", icon: "yjp", t: "YJP", s: "Young Jewish Professionals", h: "/templates/articlecco_cdo/aid/7419772/jewish/Young-Jewish-Professionals-YJP.htm" },
    { k: "unh", icon: "cap", t: "UNH Students", s: "Your home away from home", h: "/templates/articlecco_cdo/aid/4127212/jewish/UNH.htm" },
    { k: "visitors", icon: "suitcase", t: "Visitors", s: "Hotels, kosher food, Shabbat", h: "VISITORS" },
    { k: "cafe", icon: "cup", t: "Brooklyn Cafe", s: "Kosher café on site", h: "https://brooklyncafenh.com", ext: true },
    /* v5.7: How We Can Help moved to the end of the row, with a helping-hands icon */
    { k: "services", icon: "hands", t: "How We Can Help", s: "Bris, weddings, support", h: "SERVICES" },
    /* v5.7: Dedication Opportunities is its own tile (was inside How We Can Help) */
    { k: "dedication", icon: "tree", t: "Dedication Opportunities", s: "Tree of Life, Planned Giving", h: "DEDICATION" },
    /* v5.7 "More" change (separable): shown only when membershipTile is true below (or window.SJCC_MEMBERSHIP_TILE = true). Default OFF. */
    { k: "membership", icon: "member", t: "Membership", s: "Join our community", h: "/templates/articlecco_cdo/aid/4242538/jewish/Membership.htm", optional: "membership" }
  ],
  /* "Upcoming Classes" widget in the Shabbat & Holidays / Daily Thought row */
  /* v7.6 Dec 17 2026: Upcoming Classes box removed (its classes are in Upcoming Programs). Set classesOff:false to bring it back. */
  classesOff: true,
  classes: {
    title: "Upcoming Classes",
    items: [
      { t: "Pizza & Kabbalah", s: "Every Wednesday · 7:00 PM", h: "/templates/articlecco_cdo/aid/4199187/jewish/Pizza-Kabbalah.htm" },
      { t: "Rosh Chodesh Society", s: "Monthly classes for women", h: "/templates/articlecco_cdo/aid/7449138/jewish/A-New-Monthly-Series-of-Classes-from-the-Rosh-Chodesh-Society.htm" }
    ]
  },
  /* Upcoming Programs strip: one card per event, sorted by date (undated last), 3 at a time.
     The Chanukah Pop-up Shop is recurring, so it is NOT here (it lives inside the Chanukah card).
     iso = real date, only when confirmed. No iso -> shows dateLabel and sorts after dated events.
     hideChanukahInStrip:true would leave only non-Chanukah events here. */
  hideChanukahInStrip: false,
  events: [
    /* v5.9.0 post-Chanukah list. Each card hides itself after its iso date (end of that day). Images hosted on ChabadOne. */
    { title: "B.L.T. \u2013 Bagels, Lox & Tefillin", line: "Bagels, lox and a chance to put on tefillin. Every Sunday morning at the Jewish Center. Everyone is welcome!", weekly: { wd: 0, endHour: 11, skip: [] }, iso: "", dateLabel: "Every Sunday \u00b7 9:00 AM", href: "/templates/events.asp", image: "https://www.jewishseacoast.com/media/images/1396/LIDN13969204.jpg", cta: "Learn more" },
    { title: "Next Genesis \u2013 Class 3: Emergent Shame", line: "A monthly series of classes for women from the Rosh Chodesh Society.", iso: "2027-01-11", dateLabel: "Mon, Jan 11 \u00b7 7:00 PM", href: "/7449138", image: "https://www.jewishseacoast.com/media/images/1401/Cugj14010876.jpg", cta: "Register" },
    /* v7.4 Dec 16 2026 (Berel): Pizza & Kabbalah is weekly. iso/dateLabel are filled in by sortedEvents(): the next Wednesday 7:00 PM New York time, kept until 9:00 PM that Wednesday, then the following Wednesday. pizzaSkip = cancelled Wednesdays (YYYY-MM-DD) to skip over. */
    { title: "Pizza & Kabbalah", line: "Delicious pizza, meaningful conversations. Every Wednesday, live on Facebook.", pizzaWeekly: true, pizzaSkip: ["2026-12-16", "2026-12-23", "2026-12-30"], square: true, iso: "", dateLabel: "", href: "/templates/articlecco_cdo/aid/4199187/jewish/Pizza-Kabbalah.htm", image: "https://www.jewishseacoast.com/media/images/1367/VIOu13676032.jpeg", cta: "Learn more" },
    { title: "JWC \u2013 Perfume Making", line: "Craft your own signature scent with the Jewish Women\u2019s Circle. $36 per woman.", iso: "2027-01-07", dateLabel: "Thu, Jan 7 \u00b7 6:00 PM", href: "/JWC", image: "https://www.jewishseacoast.com/media/images/1401/Rvhv14010887.jpg", cta: "Register" },
    /* CHA-164 Jan 1 2027: Navigating Grief (Berel approved Jan 10 flyer). */
    { title: "Navigating Grief with Pamela Sollenberger", line: "Presented by Pamela Sollenberger, MS, GC-C, at The Brooklyn Caf\u00e9, Newington. Free.", iso: "2027-01-10", dateLabel: "Sun, Jan 10 \u00b7 10:00 AM", href: "/grief", image: "https://cdn.jsdelivr.net/gh/rabbi-spec/jsc-site@ef2235ee120cea6611a839ba75478cff942940f7/flyer-navigating-grief-jan10.jpg", cta: "Register" },
    /* CHA-99 Dec 16 2026: L’Chaim Social for Jewish Singles 45+ (Berel asked to add it to Upcoming Programs). Flyer = final approved v5. */
    { title: "L’Chaim Social for Jewish Singles 45+", line: "Fine wine, great conversation & new friends. Free open bar, kosher hors d’oeuvres & light bites. $18 per person.", iso: "2027-01-10", dateLabel: "Sun, Jan 10 · 6:00 PM", href: "/Social", image: "flyer-lchaim-social-45plus-v5.png", cta: "RSVP" },
    /* CHA-125 Dec 21 2026: Tu B'Shevat Family Farmhouse & Grandparents Day (standing rule + Social Media & Design ask-iftcoo). */
    { title: "Tu B\u2019Shevat Family Farmhouse & Grandparents Day", line: "Live Mini Petting Zoo, focaccia art, Roots to Fruits keepsake & Farmhouse Jam. Hebrew School students & adults free; non-HS kids $36.", iso: "2027-01-17", dateLabel: "Sun, Jan 17 \u00b7 10:00 AM", href: "/tubshevat", image: "flyer-tu-bshevat-farmhouse-2027-v2.png", cta: "Register" },
    { title: "NH Jewish Teen Winter Shabbaton", line: "A winter Shabbaton for teens in grades 7\u201311. Only $200.", iso: "2027-01-24", dateLabel: "Fri\u2013Sun, Jan 22\u201324 \u00b7 Vermont", href: "/shabbaton", image: "https://www.jewishseacoast.com/media/images/1396/cQip13963807.jpg", cta: "Register" },
    { title: "Young Jewish Professional Night Out at the Range", line: "SIG Sauer Experience Center, Epping – Ages 20–39 – $25 per person", iso: "2027-01-31", dateLabel: "Sun, Jan 31 · 6:00 PM", href: "/SIG", image: "https://www.jewishseacoast.com/media/images/1402/Cndc14025245.png", cta: "Register", yjp: true }
  ],
  allEventsHref: "/templates/events.asp",
  /* Real Google reviews only (verified on the Shamash mirror of the Google listing, Dec 1 2026). */
  reviews: [
    { q: "So grateful to have this wonderful Chabad in our area. Rabbi Berel and Rochel are absolutely amazing and devoted to our beautiful Jewish community. We love them!", n: "Anna Nash" },
    { q: "Wonderful programs and wonderful community, we were welcomed with open arms, everyone here is amazing and the events are so much fun for littles.", n: "Tammy" },
    { q: "A great place to meet new Jewish families and connect with Judaism. ... We were welcomed with open arms to a graffiti event for Jewish teenagers. ... I highly recommend coming and we will be back soon", n: "Liat" }
  ],
  reviewsHref: "https://www.google.com/maps/search/?api=1&query=Seacoast+Chabad+Jewish+Community+Center+2299+Woodbury+Ave+Newington+NH",
  social: {
    facebook: "https://www.facebook.com/JewishSeacoast",
    /* Confirmed by Social Media & Design (Dec 1 2026): @jewishseacoast. Do NOT use @newhampshirerabbi (Berel's personal account). */
    instagram: "https://www.instagram.com/jewishseacoast/"
  },
  /* Latest Photos (v5.3): a plain, hand-picked photo grid. No post text, captions, dates or social icons.
     TO SWAP PHOTOS LATER: upload new files to the photos/ folder of the GitHub repo and edit ONLY the list below.
     Each entry: f = file name in photos/, w and h = pixel size of that file, alt = short plain description.
     Order here = order in the lightbox. The grid arranges the tiles by itself. */
  photos: {
    show: true,
    uniform: true, /* v7.6: even grid, 4 across on desktop, 2 on phone, same crop for every tile */
    title: "Latest Photos",
    /* Fallback only. Normally the folder is found from this script's own address (same commit as site.js). */
    baseFallback: "https://cdn.jsdelivr.net/gh/rabbi-spec/jsc-site@COMMIT_SHA/photos/",
    items: [
      { f: "n01.jpg", w: 1200, h: 932, alt: "Little boy laughing in the ball pit at Hebrew School" },
      { f: "p03.jpg", w: 1200, h: 900, alt: "Hebrew School kids working together at their table" },
      { f: "p01.jpg", w: 1200, h: 900,  alt: "Women smiling with their clay bowls at Pottery and Purpose" },
      { f: "n03.jpg", w: 1024, h: 768, alt: "Hebrew School kids doing a hands-on science project" },
      { f: "p06.jpg", w: 1200, h: 900, alt: "Two women smiling with their clay bowls at Pottery and Purpose" },
      { f: "p02.jpg", w: 900,  h: 1200, alt: "Smiling Hebrew School boy playing with dominoes" },
      { f: "n05.jpg", w: 768, h: 1024, alt: "Hebrew School girl holding her balloon craft" },
      { f: "p04.jpg", w: 768,  h: 1024, alt: "Two women laughing on a camel in Israel" },
      { f: "p05.jpg", w: 900, h: 1200, alt: "Hebrew School girl holding her craft kit" },
      { f: "p07.jpg", w: 1200, h: 900,  alt: "Two Hebrew School girls smiling at their table" },
      { f: "p09.jpg", w: 1200, h: 900, alt: "Friends smiling at Pottery and Purpose" },
      { f: "p10.jpg", w: 900,  h: 1200, alt: "Hebrew School girl holding her Torah Is My Guide set" }
    ],
    facebookUrl: "https://www.facebook.com/JewishSeacoast/photos",
    facebookCta: "More photos on Facebook"
  }
};

/* v5.1 homepage layer (preview). Runs after site.js builds the hero. Reads config.js. */
(function () {
  "use strict";
  var C = window.SJCC_CONFIG || {};
  var URLS = C.urls || {};
  var VISITORS = window.SJCC_VISITORS_URL || URLS.visitors || "/visitors";
  var SERVICES = window.SJCC_SERVICES_URL || URLS.services || "/templates/articlecco_cdo/aid/4199141/jewish/Community.htm";
  var base = (function () {
    if (window.SJCC_ASSET_BASE) return window.SJCC_ASSET_BASE.replace(/\/?$/, "/");
    var src = "";
    try { if (document.currentScript && document.currentScript.src) src = document.currentScript.src; } catch (e) {}
    if (!/\/(site|v51)\.js(\?|$)/.test(src)) {
      var ss = document.getElementsByTagName("script");
      for (var i = ss.length - 1; i >= 0; i--) { if (/\/(site|v51)\.js(\?|$)/.test(ss[i].src || "")) { src = ss[i].src; break; } }
    }
    return src ? src.replace(/\/(site|v51)\.js(\?.*)?$/, "/images/") : "images/";
  })();
  function el(t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  var DEDICATION = window.SJCC_DEDICATION_URL || URLS.dedication || "/templates/articlecco_cdo/aid/4500735/jewish/Tree-of-Life.htm";
  function href(h) { return h === "VISITORS" ? VISITORS : (h === "SERVICES" ? SERVICES : (h === "DEDICATION" ? DEDICATION : h)); }
  function now() {
    var m = /[?&]mockdate=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    return m ? new Date(m[1] + "T12:00:00") : new Date();
  }

  var ICON = {
    suitcase: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="15" width="36" height="24" rx="5" fill="#C4893A"/><path d="M17 15v-3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" fill="none" stroke="#7A5116" stroke-width="3"/><rect x="6" y="25" width="36" height="3" fill="#A6712C"/><rect x="21" y="23" width="6" height="8" rx="1.5" fill="#F3E6C9"/></svg>',
    cap: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9 3 19l21 10 21-10z" fill="#2F5F9E"/><path d="M12 25v9c0 3 5.4 6 12 6s12-3 12-6v-9l-12 6z" fill="#23497A"/><path d="M42 20v11" stroke="#C4893A" stroke-width="2.5"/><circle cx="42" cy="33" r="2.6" fill="#C4893A"/></svg>',
    circle: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="12" r="6" fill="#107878"/><circle cx="10" cy="30" r="6" fill="#5FB3A8"/><circle cx="38" cy="30" r="6" fill="#0C5E5A"/><path d="M24 20v5M17 29h14" stroke="#107878" stroke-width="3" stroke-linecap="round"/><path d="M12 38c3-4 7-4 12-4s9 0 12 4" fill="none" stroke="#C4893A" stroke-width="3" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 40S7 29.5 7 18.5A8.5 8.5 0 0 1 24 14a8.5 8.5 0 0 1 17 4.5C41 29.5 24 40 24 40z" fill="#C9506F"/><path d="M24 14v10M19 19h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    hands: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 41l8-8" stroke="#C9506F" stroke-width="9"/><path d="M14 31l4-3" stroke="#C9506F" stroke-width="10"/><path d="M20 28.5h12" stroke="#C9506F" stroke-width="5.5"/><path d="M20 33h11" stroke="#C9506F" stroke-width="5"/><path d="M20 37.2h8" stroke="#C9506F" stroke-width="4.2"/><path d="M16 25l5-7" stroke="#C9506F" stroke-width="5"/><path d="M44 6l-9 9" stroke="#E58AA2" stroke-width="9"/><path d="M34 16l-5 5" stroke="#E58AA2" stroke-width="8"/><path d="M28 22l-4 2" stroke="#E58AA2" stroke-width="5"/></g></svg>',
    tree: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M22 44V30c0-3-2-5-5-7M26 44V28c0-3 2-5 5-8" fill="none" stroke="#6B4630" stroke-width="3.6" stroke-linecap="round"/><path d="M22 44h4" stroke="#6B4630" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="13" r="8" fill="#3C8A4B"/><circle cx="14" cy="21" r="7" fill="#5FB36C"/><circle cx="34" cy="21" r="7" fill="#5FB36C"/><circle cx="24" cy="22" r="6" fill="#3C8A4B"/><circle cx="19" cy="14" r="1.8" fill="#C4893A"/><circle cx="30" cy="16" r="1.8" fill="#C4893A"/><circle cx="24" cy="24" r="1.8" fill="#C4893A"/><circle cx="13" cy="22" r="1.8" fill="#C4893A"/><circle cx="35" cy="23" r="1.8" fill="#C4893A"/></svg>',
    member: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="10" width="38" height="28" rx="5" fill="#107878"/><circle cx="17" cy="21" r="5" fill="#E6F3F2"/><path d="M8.500 33c1-5 5-7 8.500-7s7.500 2 8.500 7z" fill="#E6F3F2"/><path d="M29 19h10M29 25h10M29 31h6" stroke="#E6F3F2" stroke-width="2.600" stroke-linecap="round"/></svg>',
    cup: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 18h26v11a10 10 0 0 1-10 10h-6A10 10 0 0 1 9 29z" fill="#6B4630"/><path d="M35 21h3a5 5 0 0 1 0 10h-3" fill="none" stroke="#6B4630" stroke-width="3"/><path d="M16 12c-2-3 2-4 0-7M24 12c-2-3 2-4 0-7M31 12c-2-3 2-4 0-7" fill="none" stroke="#C4893A" stroke-width="2.4" stroke-linecap="round"/><rect x="6" y="41" width="32" height="3" rx="1.5" fill="#C4893A"/></svg>',
    yjp: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 11h22a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H19l-7 6v-6H8a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4z" fill="#7B4FB0"/><path d="M18 22h22a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-3v6l-7-6H22a4 4 0 0 1-4-4z" fill="#B58DE0"/><circle cx="14" cy="20" r="1.8" fill="#fff"/><circle cx="21" cy="20" r="1.8" fill="#fff"/><circle cx="28" cy="20" r="1.8" fill="#fff"/></svg>',
    book: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12c-4-3-10-4-17-3v26c7-1 13 0 17 3z" fill="#3C8A4B"/><path d="M24 12c4-3 10-4 17-3v26c-7-1-13 0-17 3z" fill="#5FB36C"/><path d="M12 17c3-.4 6 0 8 1M12 23c3-.4 6 0 8 1M28 18c2-1 5-1.4 8-1M28 24c2-1 5-1.4 8-1" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-1 .4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.1-2.4-.1-2.5 0-4.1 1.5-4.1 4.2v2.6H7.6v3.3h2.8V22z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>'
  };

  /* v5.9.0: an image may be a full URL (hosted on ChabadOne) or a file name inside the repo's images/ folder. */
  function imgSrc(name) { name = String(name || ""); return /^(https?:)?\/\//i.test(name) ? name : base + name; }

  function chanukahCard() {
    var c = C.chanukah;
    if (!c || c.show === false) return null;
    if (c.until && now() > new Date(c.until + "T23:59:59")) return null;
    var a = el("a", "v51-chanukah");
    a.setAttribute("href", c.href);
    a.setAttribute("aria-label", c.title);
    a.innerHTML =
      '<img class="v51-chanukah-img" src="' + esc(imgSrc(c.image)) + '" alt="' + esc(c.imageAlt || "") + '">' +
      '<div class="v51-chanukah-body"><span class="v51-eyebrow">' + esc(c.eyebrow).replace(/ \u00b7 (Ages [^\u00b7]+)$/, ' \u00b7 <span class="v76-nw">$1</span>') + '</span>' +
      '<h2>' + esc(c.title) + '</h2><p>' + esc(c.line) + '</p>' +
      '<span class="v51-btn v51-btn-main">' + esc(c.cta) + '</span></div>';
    return a;
  }

  function about() {
    var s = el("section", "v51-stickers");
    s.setAttribute("aria-label", "Welcome");
    var h = '<div class="v51-sticker-row">';
    (C.stickers || []).forEach(function (t) { h += '<span class="v51-sticker">' + esc(t) + '</span>'; });
    h += '</div>';
    if (C.aboutLink) h += '<p class="v51-stickers-more"><a href="' + esc(C.aboutLink.h) + '">' + esc(C.aboutLink.t) + ' →</a></p>';
    s.innerHTML = h;
    return s;
  }

  function find() {
    var s = el("section", "v51-find");
    s.setAttribute("aria-label", "Find your place");
    var h = '<h2>Find your place</h2><div class="v51-find-grid">';
    (C.find || []).forEach(function (i) {
      if (i.optional === "membership" && !(window.SJCC_MEMBERSHIP_TILE || C.membershipTile)) return;
      h += '<a class="v51-find-tile v51-find-' + esc(i.k) + '" href="' + esc(href(i.h)) + '"' + (i.ext ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<span class="v51-find-icon">' + ICON[i.icon] + '</span>' +
        '<span class="v51-find-text"><strong>' + esc(i.t) + (i.ext ? ' <em aria-hidden="true">↗</em>' : '') + '</strong><small>' + esc(i.s) + '</small></span></a>';
    });
    s.innerHTML = h + '</div>';
    return s;
  }

  /* v7.4: Pizza & Kabbalah weekly date (next Wednesday 7 PM New York time; rolls to the next week after 9 PM Wednesday; skips pizzaSkip dates). */
  function pizzaNextWednesday(e) {
    var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var t = now(), y, mo, d, wd, hr;
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(t).forEach(function (x) { p[x.type] = x.value; });
      y = +p.year; mo = +p.month; d = +p.day; hr = +p.hour % 24;
      wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    } catch (err) { y = t.getFullYear(); mo = t.getMonth() + 1; d = t.getDate(); wd = t.getDay(); hr = t.getHours(); }
    var add = (3 - wd + 7) % 7;
    if (add === 0 && hr >= 21) add = 7; /* Wednesday after 9 PM: show next Wednesday */
    var skip = e.pizzaSkip || [], iso, dt;
    for (var k = 0; k < 60; k++) {
      dt = new Date(Date.UTC(y, mo - 1, d + add + 7 * k));
      iso = dt.toISOString().slice(0, 10);
      if (skip.indexOf(iso) < 0) break;
    }
    e.iso = iso;
    e.dateLabel = "Wed, " + MON[dt.getUTCMonth()] + " " + dt.getUTCDate() + " \u00b7 7:00 PM";
  }

  /* v7.6: weekly events (e.weekly = { wd: 0-6 weekday, endHour: hour it ends, skip: [YYYY-MM-DD] }). dateLabel stays as written (e.g. "Every Sunday · 9:00 AM"); iso = next date, for sorting. */
  function weeklyNext(e) {
    var w = e.weekly, t = now(), y, mo, d, wd, hr;
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(t).forEach(function (x) { p[x.type] = x.value; });
      y = +p.year; mo = +p.month; d = +p.day; hr = +p.hour % 24;
      wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    } catch (err) { y = t.getFullYear(); mo = t.getMonth() + 1; d = t.getDate(); wd = t.getDay(); hr = t.getHours(); }
    var add = (w.wd - wd + 7) % 7;
    if (add === 0 && hr >= (w.endHour || 23)) add = 7;
    var skip = w.skip || [], iso;
    for (var k = 0; k < 60; k++) { iso = new Date(Date.UTC(y, mo - 1, d + add + 7 * k)).toISOString().slice(0, 10); if (skip.indexOf(iso) < 0) break; }
    e.iso = iso;
  }

  function sortedEvents() {
    (C.events || []).forEach(function (e) { if (e.pizzaWeekly) pizzaNextWednesday(e); if (e.weekly) weeklyNext(e); });
    var t = now(); t.setHours(0, 0, 0, 0);
    var list = (C.events || []).map(function (e, i) { e._i = i; return e; }).filter(function (e) {
      if (C.hideChanukahInStrip && e.chanukah) return false;
      if (/pop[\s-]*up/i.test(e.title) && !e.iso) return false; /* undated pop-up = recurring: lives in the Chanukah card. v5.7: dated pop-up (iso) shows until it ends */
      if (e.iso && new Date(e.iso + "T23:59:59") < t) return false; /* already happened */
      return true;
    });
    var seen = {};
    list = list.filter(function (e) { var k = e.href; if (seen[k]) return false; seen[k] = 1; return true; });
    list.sort(function (a, b) {
      if (a.iso && b.iso) return a.iso < b.iso ? -1 : (a.iso > b.iso ? 1 : a._i - b._i);
      if (a.iso) return -1;
      if (b.iso) return 1;
      return a._i - b._i;
    });
    return list;
  }

  function upcoming() {
    var list = sortedEvents();
    if (!list.length) return null;
    var s = el("section", "v51-upcoming"); s.id = "upcoming";
    s.setAttribute("aria-label", "Upcoming Programs");
    var h = '<div class="v51-head"><span class="v51-eyebrow">Coming up</span><h2>Upcoming Programs</h2></div><div class="v51-cards">';
    list.forEach(function (e, i) {
      /* v7.6: every card shows (no "See more"); each flyer sits in the same portrait frame, a square flyer is centred on a blurred copy of itself */
      h += '<a class="v51-card v51-card-flyer v76-card' + (e.square ? ' v76-square' : '') + '" href="' + esc(e.href) + '">' +
        '<span class="v76-frame" style="background-image:url(\'' + esc(imgSrc(e.image)) + '\')"><img src="' + esc(imgSrc(e.image)) + '" alt="' + esc(e.title) + '"' + (i >= 3 ? ' loading="lazy"' : '') + '></span>' +
        '<div class="v51-card-body"><span class="v51-date">' + esc(e.dateLabel || "") + '</span>' +
        '<h3>' + esc(e.title) + '</h3><p>' + esc(e.line || "") + '</p>' +
        '<span class="v51-btn v51-btn-main v51-btn-sm">' + esc(e.cta || "Learn more") + '</span></div></a>';
    });
    h += '</div>';
    if (false) h += '<p class="v51-seemore"><button type="button" class="v51-btn v51-btn-ghost" aria-expanded="false">See more</button></p>';
    h += '<p class="v51-all"><a href="' + esc(C.allEventsHref || "/templates/events.asp") + '">Full calendar →</a></p>';
    s.innerHTML = h;
    var btn = s.querySelector(".v51-seemore button");
    if (btn) btn.addEventListener("click", function () {
      var hid = s.querySelectorAll(".v51-card[hidden]");
      for (var k = 0; k < hid.length && k < 3; k++) hid[k].removeAttribute("hidden");
      if (!s.querySelector(".v51-card[hidden]")) btn.parentNode.style.display = "none";
      btn.setAttribute("aria-expanded", "true");
    });
    return s;
  }

  function reviews() {
    var s = el("section", "v51-reviews");
    s.setAttribute("aria-label", "What people say");
    var h = '<div class="v51-head"><h2>Reviews</h2></div><div class="v51-rev-grid">';
    (C.reviews || []).slice(0, 3).forEach(function (r) {
      h += '<figure class="v51-rev"><div class="v51-stars" aria-label="5 stars">★★★★★</div><blockquote>“' + esc(r.q) + '”</blockquote><figcaption><strong>' + esc(r.n) + '</strong> · Google review</figcaption></figure>';
    });
    h += '</div><p class="v51-rev-more"><a href="' + esc(C.reviewsHref) + '" target="_blank" rel="noopener">See more reviews on Google ↗</a></p>';
    s.innerHTML = h;
    return s;
  }

  function classesWidget() {
    if (C.classesOff) return;
    var k = C.classes, row = document.querySelector(".hp_content_wrapper");
    if (!k || !row || row.querySelector(".v51-classes")) return;
    var d = el("div", "g320 v51-classes");
    var h = '<div class="v51-classes-box"><h5>' + esc(k.title) + '</h5><ul>';
    k.items.forEach(function (i) {
      h += '<li><div class="v51-class-text"><strong>' + esc(i.t) + '</strong><span>' + esc(i.s) + '</span></div><a class="v51-btn v51-btn-main v51-btn-sm" href="' + esc(i.h) + '">Join</a></li>';
    });
    d.innerHTML = h + '</ul></div>';
    row.insertBefore(d, row.firstChild);
  }

  /* ===== v5.3 Latest Photos: plain photo grid + lightbox ===== */
  function photosBase() {
    var p = C.photos || {};
    if (window.SJCC_PHOTOS_BASE) return window.SJCC_PHOTOS_BASE;
    if (SCRIPT_SRC) return SCRIPT_SRC.replace(/\/site\.js(?:\?.*)?$/, "/photos/");
    return p.baseFallback || "";
  }

  var SCRIPT_SRC = (function () {
    var src = "";
    try { if (document.currentScript && document.currentScript.src) src = document.currentScript.src; } catch (e) {}
    if (!src) {
      var ss = document.getElementsByTagName("script"), i;
      for (i = ss.length - 1; i >= 0; i--) { if (/\/site\.js(?:\?|$)/.test(ss[i].src || "")) { src = ss[i].src; break; } }
    }
    return /\/site\.js(?:\?|$)/.test(src) ? src : "";
  })();

  function photoUrl(base, f) { return base.replace(/\/?$/, "/") + f; }

  function openLightbox(items, base, start) {
    var idx = start, lb = el("div", "v53-lb");
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<button type="button" class="v53-lb-x" aria-label="Close">&times;</button>' +
      '<button type="button" class="v53-lb-nav v53-lb-prev" aria-label="Previous photo">&#8249;</button>' +
      '<img class="v53-lb-img" alt="">' +
      '<button type="button" class="v53-lb-nav v53-lb-next" aria-label="Next photo">&#8250;</button>';
    var img = lb.querySelector(".v53-lb-img");
    function show(i) {
      idx = (i + items.length) % items.length;
      img.src = photoUrl(base, items[idx].f); img.alt = items[idx].alt || "";
    }
    function close() {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("v53-lb-open");
      if (lb.parentNode) lb.parentNode.removeChild(lb);
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
    }
    var opener = document.activeElement, sx = null;
    lb.addEventListener("click", function (e) {
      var t = e.target;
      if (t.classList.contains("v53-lb-prev")) show(idx - 1);
      else if (t.classList.contains("v53-lb-next")) show(idx + 1);
      else if (t !== img) close();
    });
    lb.addEventListener("touchstart", function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("v53-lb-open");
    document.body.appendChild(lb);
    show(idx);
    lb.querySelector(".v53-lb-x").focus();
  }

  function photosSection() {
    var p = C.photos || {};
    var items = p.items || [], base = photosBase();
    if (p.show === false || !items.length || !base || /COMMIT_SHA/.test(base)) return null; /* nothing usable: keep ChabadOne's own widget */
    var s = el("section", "v51-photos v53-photos");
    s.setAttribute("aria-label", p.title);
    s.innerHTML = '<div class="v51-head"><h2>' + esc(p.title) + '</h2></div><div class="v53-grid"></div>' +
      '<p class="v53-more"><a href="' + esc(p.facebookUrl) + '" target="_blank" rel="noopener">' + esc(p.facebookCta) + '</a></p>';
    var grid = s.querySelector(".v53-grid"), lastKey = "", errors = 0;
    /* Tidy justified rows: every row is scaled to the full width, so the left and right edges line up. */
    function rowTarget(w) { return w < 560 ? 190 : (w < 860 ? 230 : 270); }
    function layout(force) {
      var W = Math.floor(grid.clientWidth || (window.innerWidth - 32)), gap = W < 560 ? 8 : 12, T = rowTarget(W);
      var key = W + "|" + gap;
      if (key === lastKey && !force) return;
      lastKey = key; grid.innerHTML = "";
      if (p.uniform) {
        grid.classList.add("v76-ugrid");
        items.forEach(function (it, k) {
          var a = el("a", "v53-tile v76-utile");
          a.href = photoUrl(base, it.f); a.setAttribute("role", "button");
          a.setAttribute("aria-label", "View photo " + (k + 1) + ": " + (it.alt || ""));
          var im = document.createElement("img");
          im.src = photoUrl(base, it.f); im.alt = it.alt || ""; im.loading = "lazy"; im.decoding = "async";
          if (it.h > it.w) im.style.objectPosition = "50% 22%"; /* portrait: keep faces in the crop */
          im.addEventListener("error", function () { if (++errors >= 3) revert(); });
          a.appendChild(im);
          a.addEventListener("click", function (e) { e.preventDefault(); openLightbox(items, base, k); });
          grid.appendChild(a);
        });
        return;
      }
      function rh(from, to) { var sum = 0, i; for (i = from; i < to; i++) sum += items[i].w / items[i].h; return (W - (to - from - 1) * gap) / sum; }
      /* Best row breaks: pick the split where every row ends up closest to the target height. */
      var n = items.length, best = [0], from = [0], i, j;
      for (j = 1; j <= n; j++) {
        best[j] = Infinity;
        for (i = Math.max(0, j - 5); i < j; i++) {
          var d = rh(i, j) - T, c = best[i] + d * d;
          if (c < best[j]) { best[j] = c; from[j] = i; }
        }
      }
      var rows = [];
      for (j = n; j > 0; j = from[j]) rows.unshift([from[j], j]);
      rows.forEach(function (r, ri) {
        var rowEl = el("div", "v53-row"), last = ri === rows.length - 1;
        var h = rh(r[0], r[1]);
        if (last && h > T * 1.35) rowEl.classList.add("v53-row-short");    /* a short last row keeps normal tile size, centred */
        for (var k = r[0]; k < r[1]; k++) (function (k) {
          var it = items[k], ratio = it.w / it.h;
          var a = el("a", "v53-tile");
          a.href = photoUrl(base, it.f); a.setAttribute("role", "button");
          a.setAttribute("aria-label", "View photo " + (k + 1) + ": " + (it.alt || ""));
          a.style.aspectRatio = it.w + " / " + it.h;
          if (rowEl.classList.contains("v53-row-short")) a.style.flex = "0 0 " + Math.round(ratio * T) + "px";
          else a.style.flex = ratio.toFixed(4) + " 1 0px";
          var im = document.createElement("img");
          im.src = photoUrl(base, it.f); im.alt = it.alt || ""; im.loading = "lazy"; im.decoding = "async";
          im.width = it.w; im.height = it.h;
          im.addEventListener("error", function () { if (++errors >= 3) revert(); });
          a.appendChild(im);
          a.addEventListener("click", function (e) { e.preventDefault(); openLightbox(items, base, k); });
          rowEl.appendChild(a);
        })(k);
        grid.appendChild(rowEl);
      });
    }
    var row = null;
    function revert() { /* images will not load: put the ChabadOne widget back */
      if (s.parentNode) s.parentNode.removeChild(s);
      if (row) row.classList.remove("v51-photos-replaced");
    }
    s._init = function (r) {
      row = r; layout(true);
      var t = null;
      window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { layout(false); }, 120); });
    };
    return s;
  }

  function replacePhotos() {
    var row = document.querySelector(".widget-4.latest_photos");
    row = row && (row.closest(".hp-row") || row);
    var sec = photosSection();
    if (!row || !sec) return;
    row.parentNode.insertBefore(sec, row);
    row.classList.add("v51-photos-replaced");
    sec._init(row);
  }

  /* ===== v5.5 one footer on every page =====
     Before v5.5, footerFollow() was only called from run(), and run() bails out unless the homepage hero exists,
     so inner pages never got "Follow us". The tiny Facebook icon was only hidden under html.v51-ready (homepage only). */
  function footerHost() {
    return document.querySelector("#footer .footer_inner_container") ||
           document.querySelector("#footer .footer_container") ||
           document.querySelector("#footer .wrapper") ||
           document.getElementById("footer");
  }
  function footerFollow() {
    var host = footerHost();
    if (!host || document.querySelector(".v51-follow")) return;
    var S = C.social || {};
    var d = el("div", "v51-follow");
    d.innerHTML = '<p class="v51-follow-label">Follow us</p><div class="v51-follow-icons">' +
      '<a class="v51-soc v51-soc-fb" href="' + esc(S.facebook) + '" target="_blank" rel="noopener" aria-label="Follow us on Facebook">' + ICON.fb + '</a>' +
      '<a class="v51-soc v51-soc-ig" href="' + esc(S.instagram) + '" target="_blank" rel="noopener" aria-label="Follow us on Instagram">' + ICON.ig + '</a></div>';
    host.insertBefore(d, host.firstChild);
  }

  /* Hide the stray "COMMUNITY / QUICK LINKS" strip ChabadOne stacks between the page content and the footer on inner pages.
     Structural match (no class names needed): a short leaf heading that is a top-menu section name or "Quick links",
     that comes AFTER the main content, is not in the header/footer/menus, and sits below the content (stacked). */
  function hideFooterStrip() {
    var footer = document.getElementById("footer");
    if (!footer || document.body.classList.contains("home")) return;
    var mainEl = document.querySelector("#BodyContainer .g960.main, .g960.main, #BodyContainer .main, #content .main");
    if (!mainEl) return;
    var names = { "quick links": 1, "community": 1, "about us": 1, "about": 1, "unh": 1, "brooklyn cafe": 1, "tourist info": 1, "services": 1 };
    var tm = document.querySelectorAll("a.parent"), i;
    for (i = 0; i < tm.length; i++) { var t0 = (tm[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase(); if (t0 && t0.length < 40) names[t0] = 1; }
    var mainBottom = mainEl.getBoundingClientRect().bottom + window.pageYOffset;
    var cands = document.querySelectorAll("#content h2, #content h3, #content h4, #content h5, #content h6, #content p, #content div, #content span, #content strong, #content b, #content a, #content li, body > div h2, body > div h3, body > div h4, body > div h5, body > div h6");
    for (i = 0; i < cands.length; i++) {
      var e = cands[i];
      if (e.children.length || e.closest(".v55-hide, #header, #footer, #header_container, .site-menu-general, .co_menu_container, #co_menu_container_wrapper, .mobile-menu-bottom-links, .v51-stack")) continue;
      var tx = (e.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!names[tx] || mainEl.contains(e)) continue;
      if (!(mainEl.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (e.getBoundingClientRect().top + window.pageYOffset < mainBottom - 4) continue; /* beside the content on desktop: leave it */
      var r = e;
      while (r.parentElement && r.parentElement !== document.body && !r.parentElement.contains(footer) && !r.parentElement.contains(mainEl) && r.parentElement.id !== "content") r = r.parentElement;
      if (r === footer || r.contains(footer) || r.contains(mainEl)) continue;
      r.classList.add("v55-hide");
    }
  }

  function footerInit() {
    if (!document.getElementById("footer")) return false;
    document.documentElement.classList.add("v55-footer");
    footerFollow();
    hideFooterStrip();
    return true;
  }
  (function footerLoop(n) {
    if (!footerInit() && n < 60) { setTimeout(function () { footerLoop(n + 1); }, 150); return; }
    var k = 0, iv = setInterval(function () { hideFooterStrip(); if (++k >= 16) clearInterval(iv); }, 500); /* late-rendered strip */
    window.addEventListener("load", hideFooterStrip);
    var rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(hideFooterStrip, 200); });
  })(0);

  /* ===== v5.4 simplify: no Daily Thought, Shabbat & Holidays box becomes one small button ===== */
  var DONATE_URL = "/4970020"; /* same built-in donation form as the hero button */
  var CANDLE_URL = "/calendar/candlelighting.htm"; /* ChabadOne candle-lighting times page */
  function simplifyBottom() {
    var dt = document.querySelector(".widget-4.daily_thought");
    if (dt) { var c1 = dt.closest(".rightColumn") || dt.closest(".g320") || dt; c1.classList.add("v54-hidden"); }
    var cl = document.querySelector(".widget-4.candlelighting");
    if (cl) { var c2 = cl.closest(".g320") || cl; c2.classList.add("v54-hidden"); }
    var links = document.querySelectorAll('a[href="/4238509"]'), i;
    for (i = 0; i < links.length; i++) links[i].setAttribute("href", DONATE_URL);
    if (document.querySelector(".v54-candle")) return;
    var wrap = el("div", "v54-candle");
    wrap.innerHTML = '<a class="v54-candle-btn" href="' + CANDLE_URL + '">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 2c1.9 2.3 3 3.9 3 5.4A3 3 0 0 1 12 10.5 3 3 0 0 1 9 7.4C9 5.9 10.1 4.3 12 2z" fill="#C4893A"/><rect x="10.4" y="11.6" width="3.2" height="9.4" rx="1" fill="currentColor"/></svg>' +
      '<span>Candle Lighting Times</span></a>';
    var host = document.getElementById("footer");
    if (host && host.parentNode) host.parentNode.insertBefore(wrap, host);
    else document.body.appendChild(wrap);
  }

  function run() {
    var hero = document.querySelector(".sjcc-hero");
    if (!hero || document.querySelector(".v51-stack")) return false;
    document.documentElement.classList.add("v51-ready");
    var stack = el("div", "v51-stack");
    [chanukahCard(), about(), find(), upcoming()].forEach(function (n) { if (n) stack.appendChild(n); });
    hero.parentNode.insertBefore(stack, hero.nextSibling);
    stack.appendChild(reviews());
    classesWidget();
    replacePhotos();
    simplifyBottom();
    var ue = hero.querySelector(".sjcc-hero-actions a");
    if (ue && document.getElementById("upcoming")) ue.setAttribute("href", "#upcoming"); /* hero button jumps to Upcoming Programs */
    else if (ue) ue.setAttribute("href", "/templates/events.asp"); /* v5.9.0: no upcoming cards left -> open the calendar instead of a missing #upcoming */
    return true;
  }
  var tries = 0;
  (function loop() { if (run() || ++tries > 60) return; setTimeout(loop, 150); })();
})();

/* ===== v5.8.3: Jewelry and Riverwoods full portrait flyers ===== */
/* ===== v5.8: header tagline + phone, YJP "next event" hook, anti-flash reveal ===== */
(function () {
  "use strict";
  var C = window.SJCC_CONFIG || {};
  var d = document.documentElement;
  var PHONE = "603-584-4111", TEL = "tel:6035844111";

  function now() {
    var m = /[?&]mockdate=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    return m ? new Date(m[1] + "T12:00:00") : new Date();
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function assetBase() {
    if (window.SJCC_ASSET_BASE) return window.SJCC_ASSET_BASE.replace(/\/?$/, "/");
    var ss = document.getElementsByTagName("script");
    for (var i = ss.length - 1; i >= 0; i--) {
      if (/\/site\.js(\?|$)/.test(ss[i].src || "")) return ss[i].src.replace(/\/site\.js(\?.*)?$/, "/images/");
    }
    return "images/";
  }

  /* 1. Header tagline: "Serving the Seacoast region and UNH – 603-584-4111" (phone is a tap-to-call link) */
  function fixTagline() {
    var subs = document.querySelectorAll(".site_subtitle");
    for (var i = 0; i < subs.length; i++) {
      var s = subs[i];
      if (s.getAttribute("data-jsc-tagline")) continue;
      s.setAttribute("data-jsc-tagline", "1");
      s.textContent = "Serving the Seacoast region and UNH \u2013 ";
      var a = document.createElement("a");
      a.className = "jsc-tagline-phone";
      a.setAttribute("href", TEL);
      a.textContent = PHONE;
      /* the tagline sits inside the site-title link, so keep the tap on the phone link */
      a.addEventListener("click", function (e) { e.stopPropagation(); });
      s.appendChild(a);
    }
  }

  /* 2. YJP page: fill <div id="sjcc-yjp-next"> with the next upcoming event tagged yjp:true in SJCC_CONFIG.events.
        Past events (by iso date) drop out on their own. */
  function nextYjpEvent() {
    var t = now(); t.setHours(0, 0, 0, 0);
    var list = (C.events || []).filter(function (e) {
      return e.yjp && e.iso && new Date(e.iso + "T23:59:59") >= t;
    });
    list.sort(function (a, b) { return a.iso < b.iso ? -1 : (a.iso > b.iso ? 1 : 0); });
    return list[0] || null;
  }
  function fillYjp() {
    var host = document.getElementById("sjcc-yjp-next");
    if (!host || host.getAttribute("data-jsc-filled")) return;
    host.setAttribute("data-jsc-filled", "1");
    var e = nextYjpEvent();
    var h = '<h2 class="sjcc-next-h">Next event</h2>';
    if (e) {
      h += '<a class="sjcc-next-card" href="' + esc(e.href) + '">' +
        (e.image ? '<img src="' + esc(/^(https?:)?\/\//i.test(e.image) ? e.image : assetBase() + e.image) + '" alt="' + esc(e.title) + ' flyer" loading="lazy">' : '') +
        '<span class="sjcc-next-body"><span class="sjcc-next-date">' + esc(e.dateLabel || "") + '</span>' +
        '<strong class="sjcc-next-title">' + esc(e.title) + '</strong>' +
        '<span class="sjcc-next-line">' + esc(e.line || "") + '</span>' +
        '<span class="v51-btn v51-btn-main v51-btn-sm">' + esc(e.cta || "Learn more") + '</span></span></a>';
    } else {
      h += '<p class="sjcc-next-none">The next get-together will be posted in our WhatsApp community.</p>';
    }
    host.innerHTML = h;
  }

  /* 3. Anti-flash: the header snippet adds html.jsc-loading (page hidden). Reveal once the restyle has run.
        The header snippet also has a 3-second failsafe, so the page can never stay blank. */
  function reveal() { d.classList.remove("jsc-loading"); }
  function isHome() {
    var b = document.body;
    return !!b && (b.classList.contains("home") || b.classList.contains("section_root") || b.classList.contains("homepage"));
  }

  function go() {
    try { fixTagline(); } catch (e) {}
    try { fillYjp(); } catch (e) {}
    if (!d.classList.contains("jsc-loading")) return;
    if (isHome()) {
      var n = 0;
      (function wait() {
        if (document.querySelector(".v51-stack") || ++n > 50) { setTimeout(reveal, 60); return; }
        setTimeout(wait, 50);
      })();
    } else {
      (window.requestAnimationFrame || setTimeout)(function () { setTimeout(reveal, 0); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
  else go();
  /* header menu / late-rendered header: one more pass */
  setTimeout(function () { try { fixTagline(); fillYjp(); } catch (e) {} }, 800);
})();


/* ===== v6.0 Chai Club monthly donors section (home page only, between Candle Lighting Times and the footer) =====
   Rule (Berel, Dec 16 2026): never repeat a name to fill a row. A row slides only when its names, shown once each,
   are wide enough that the looping copy never shows the same name twice on screen; otherwise each name is shown once, still, centered.
   PLACEHOLDER names (not real donors; remove or replace as real donors join): Platinum Steve & Leah Weinstock;
   Gold Eitan Hirsch, Dalia Rubinfeld; Silver David & Rena Kaplowitz, Ilana Sternberg. */
(function () {
  "use strict";
  try {
    var DONORS = {
      platinum: ["Steve & Leah Weinstock"],
      gold:     ["Akiva Silberstein", "Eitan Hirsch", "Dalia Rubinfeld"],
      silver:   ["Menachem & Mushky Goldberg", "David & Rena Kaplowitz", "Pamela & Stephen Giguere", "Ilana Sternberg", "Fred & Fortunna Carreiro", "Simon & Inna Raskin", "Linda McGrath"],
      bronze:   ["Lola Combs", "Kim Tremblay", "Yisroel Lerman", "Shmuel Tewel", "Helena & Richard England", "Margarita Shugol"]
    };
    var EMPTY = { platinum: "Be the first <b>Platinum</b> partner &mdash; your name could be here" };
    var LEVELS = [["platinum", "Platinum", "P"], ["gold", "Gold", "G"], ["silver", "Silver", "S"], ["bronze", "Bronze", "B"]];
    var JOIN_URL = "/chaiclub";

    /* v7.1 (Dec 16 2026, 9:38 PM) Berel: the monthly donor rows belong ONLY at the bottom of the real homepage (and on the
       /chaiclub form page, which has its own bottom band). Before, isHome() also matched section landing pages such as the
       Hebrew School (body.section_root) and the 404 page (body.home), so the rows showed above the footer there.
       Now: homepage = path "/" (or /index.htm, /default.htm) AND body.home, and never a "Page Not Found" page. */
    function isHome() {
      var b = document.body;
      if (!b || !b.classList.contains("home")) return false;
      var path = (location.pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
      if (!(path === "/" || path === "/index.htm" || path === "/default.htm" || path === "/default.asp" || path === "/index.asp")) return false;
      if (/page not found/i.test(document.title || "")) return false;
      return true;
    }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function ini(n) {
      var ws = n.replace(/\./g, "").split(/\s+/).filter(function (w) { return w && w !== "&"; });
      return (ws[0].charAt(0) + (ws.length > 1 ? ws[ws.length - 1].charAt(0) : "")).toUpperCase();
    }

    function build() {
      var wrap = document.createElement("div");
      wrap.className = "jsc-mdc";
      wrap.id = "chai-club";
      wrap.innerHTML =
        '<div class="mdc-spacer" aria-hidden="true"></div>' +
        '<section class="mdc" aria-labelledby="mdc-title"><div class="mdc-inner">' +
          '<div class="mdc-badge-wrap"><div class="mdc-badge"><div class="mdc-num">18</div>' +
          '<h2 id="mdc-title">Chai Club</h2><div class="mdc-sub">Monthly Donors</div></div></div>' +
          '<div class="mdc-lead"><h3>Thank you to our monthly partners</h3>' +
          '<p>Give monthly. Strengthen Jewish life on the Seacoast every day. Steady support helps us plan ahead for programs, holiday celebrations, and care for our community all year long.</p></div>' +
          '<div class="mdc-lanes"></div>' +
          '<div class="mdc-cta"><p class="mdc-q">Ready to join them?</p>' +
          '<a class="mdc-btn" href="' + JOIN_URL + '">Become a monthly donor ' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
          '<p class="mdc-fine">A monthly gift of any size makes a lasting difference.</p></div>' +
        '</div></section>';
      return wrap;
    }

    function lanes(host) {
      LEVELS.forEach(function (L, idx) {
        var key = L[0], names = (DONORS[key] || []).filter(function (n, i, a) { return n && a.indexOf(n) === i; }); /* no duplicates, ever */
        var lane = document.createElement("div"); lane.className = "mdc-lane mdc-" + key;
        var lvl = document.createElement("div"); lvl.className = "mdc-lvl";
        lvl.innerHTML = '<span class="mdc-medal" aria-hidden="true">' + L[2] + '</span><span class="mdc-name">' + L[1] + '</span>';
        lane.appendChild(lvl);
        if (!names.length) {
          var em = document.createElement("div"); em.className = "mdc-empty";
          em.innerHTML = '<span>' + (EMPTY[key] || "Your name could be here") + '</span>';
          lane.appendChild(em); host.appendChild(lane); return;
        }
        var track = document.createElement("div"); track.className = "mdc-track";
        var rail = document.createElement("div"); rail.className = "mdc-rail" + (idx % 2 === 0 ? " mdc-rev" : "");
        function chips(dup) {
          return names.map(function (n) {
            return '<span class="mdc-chip' + (dup ? ' mdc-dup' : '') + '"' + (dup ? ' aria-hidden="true"' : '') + '><span class="mdc-av">' + esc(ini(n)) + '</span>' + esc(n) + '</span>';
          }).join("");
        }
        track.appendChild(rail); lane.appendChild(track); host.appendChild(lane);
        function maxChip() { var m = 0; [].forEach.call(rail.querySelectorAll(".mdc-chip"), function (c) { m = Math.max(m, c.getBoundingClientRect().width); }); return m; }
        function layout() {
          rail.classList.remove("mdc-still"); track.classList.remove("mdc-still");
          rail.style.removeProperty("--dur");
          rail.innerHTML = chips(false);
          var one = rail.scrollWidth, view = track.clientWidth;
          /* v6.4 (Berel Dec 16, 1:12 PM + 5:03 PM): on phones, Gold/Silver/Bronze (2+ names) repeat their own names in order
             so the row is one line, fills the screen and keeps rotating. A level with one name (Platinum) never repeats and stays still.
             Desktop keeps the earlier behaviour. */
          if (names.length >= 2 && view > 0 && window.innerWidth <= 760) {
            var set64 = chips(true), g64 = 0;
            while (rail.scrollWidth < view + maxChip() + 24 && g64 < 20) { rail.insertAdjacentHTML("beforeend", set64); g64++; }
            var half64 = rail.innerHTML;
            rail.innerHTML = half64 + half64.replace(/class="mdc-chip"/g, 'aria-hidden="true" class="mdc-chip mdc-dup"');
            rail.style.setProperty("--dur", Math.max(30, Math.round(rail.scrollWidth / 2 / 28)) + "s");
          } else if (view > 0 && one >= view + maxChip() + 24) {
            rail.innerHTML = chips(false) + chips(true); /* one copy only, so the loop has no gap */
            rail.style.setProperty("--dur", Math.max(30, Math.round(rail.scrollWidth / 2 / 28)) + "s");
          } else {
            rail.classList.add("mdc-still"); track.classList.add("mdc-still");
          }
        }
        layout();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
        var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 150); });
      });
    }

    function place() {
      if (document.getElementById("chai-club")) return true;
      var candle = document.querySelector(".v54-candle");
      var footer = document.getElementById("footer");
      if (!candle && !footer) return false;
      var w = build();
      if (candle && candle.parentNode) candle.parentNode.insertBefore(w, candle.nextSibling);
      else footer.parentNode.insertBefore(w, footer);
      lanes(w.querySelector(".mdc-lanes"));
      return true;
    }

    function start() {
      if (!isHome()) return;
      var n = 0;
      (function wait() {
        /* prefer the Candle Lighting Times button (built by the v5.4 layer); fall back to just above the footer after ~9s */
        if (document.querySelector(".v54-candle") || ++n > 60) { place(); return; }
        setTimeout(wait, 150);
      })();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  } catch (e) {}
})();

/* ===== v6.1 Chai Club form (aid 7762056, short link /chaiclub) =====
   1) The form builder's "Payment Recurrence" field is an optional checkbox (value "Monthly").
      Chai Club is monthly-only, so on this form it is pre-checked and locked (still submitted, never disabled).
      Amount choices get a small "/mo · Level" tag (display only; values unchanged).
   2) Menu links to the old Chai Club form (aid 4249917) go to /chaiclub (the new form). The old form page itself is unchanged. */
(function () {
  "use strict";
  try {
    var NEW_AID = "7762056", OLD_AID = "4249917";
    /* v8.7: never on the Year-End Appeal form (7770749, /yearend or /7770749), even while that page
       still lists the Chai Club form (7762056) among its parent scope-aid metas. Checked by the page's own ID. */
    function isYearEndForm() {
      var YE = "7770749";
      try {
        var p = (location.pathname || "").toLowerCase().replace(/\/+$/, "");
        if (p === "/yearend" || p === "/" + YE || p.indexOf("/aid/" + YE + "/") > -1) return true;
        if (document.querySelector('form[name="form_' + YE + '"], input[name="formID"][value="' + YE + '"]')) return true;
        try { if (document.getElementById(YE) && document.getElementById(YE).tagName === "FORM") return true; } catch (e0) {}
        var c = document.querySelector('link[rel="canonical"]');
        if (c && (c.getAttribute("href") || "").indexOf("/aid/" + YE + "/") > -1) return true;
        var sc = document.querySelectorAll('meta[name="scope-aid"]');
        if (sc.length && String(sc[sc.length - 1].getAttribute("content") || "").trim() === YE) return true;
      } catch (e1) {}
      return false;
    }
    function onNewForm() {
      if (isYearEndForm()) return false;
      return location.pathname.indexOf("/aid/" + NEW_AID + "/") > -1 ||
        !!document.querySelector('meta[name="scope-aid"][content="' + NEW_AID + '"]');
    }
    function lockMonthly() {
      var boxes = document.querySelectorAll('input[type="checkbox"][name*="paymentrecurrence"]');
      [].forEach.call(boxes, function (cb) {
        cb.checked = true;
        if (cb.getAttribute("data-jsc-locked")) return;
        cb.setAttribute("data-jsc-locked", "1");
        cb.setAttribute("aria-readonly", "true");
        cb.addEventListener("click", function (e) { e.preventDefault(); cb.checked = true; });
        cb.addEventListener("change", function () { cb.checked = true; });
        var item = cb.closest ? cb.closest(".form-checkbox-item") : null;
        if (item) item.style.cursor = "default";
        var lab = document.querySelector('label[for="' + cb.id + '"]');
        if (lab) lab.textContent = "This is a monthly recurring gift (charged each month until you cancel).";
        var f = cb.form;
        if (f) f.addEventListener("submit", function () { cb.checked = true; }, true);
      });
      return boxes.length > 0;
    }
    var LVL = { "18": "Bronze", "36": "Bronze", "54": "Bronze", "72": "Bronze", "108": "Silver", "144": "Silver", "180": "Silver",
      "360": "Gold", "540": "Gold", "1008": "Gold", "1800": "Platinum", "3600": "Platinum" };
    function levelTags() {
      [].forEach.call(document.querySelectorAll('input[type="radio"][name$="monthlyContribution"]'), function (r) {
        var lv = LVL[r.value], lab = document.querySelector('label[for="' + r.id + '"]');
        if (!lv || !lab || lab.querySelector(".jsc-lvl")) return;
        var s = document.createElement("span"); s.className = "jsc-lvl";
        s.style.cssText = "margin-left:6px;font-size:.85em;opacity:.75";
        s.textContent = "/mo · " + lv;
        lab.appendChild(s);
      });
    }
    function relink() {
      var links = document.querySelectorAll('a[data-aid="' + OLD_AID + '"], a[href*="/aid/' + OLD_AID + '/"]');
      [].forEach.call(links, function (a) { a.setAttribute("href", "/chaiclub"); });
    }
    function start() {
      relink();
      if (!onNewForm()) return;
      var n = 0;
      (function wait() { lockMonthly(); levelTags(); if (++n < 40) setTimeout(wait, 250); })();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  } catch (e) {}
})();

/* ===== v6.2 Chai Club form design (aid 7762056, /chaiclub) =====
   Berel, Dec 16 2026: make the real form look like the design he liked (mockup v7).
   Display only: the real ChabadOne inputs stay in the form and are what submits. Amount cards click the real radios.
   The form's own text block (title, paragraph, "Our Chai Club partners" list) is hidden and replaced by the green header with moving rows,
   so the title shows once. Rows: Berel Dec 16 1:12 PM: a level with 2+ names repeats its own names in order to fill the row and keeps rotating;
   a level with one name (Platinum) never repeats and stays still. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    var DONORS = {
      platinum: ["Steve & Leah Weinstock"],
      gold:     ["Akiva Silberstein", "Eitan Hirsch", "Dalia Rubinfeld"],
      silver:   ["Menachem & Mushky Goldberg", "David & Rena Kaplowitz", "Pamela & Stephen Giguere", "Ilana Sternberg", "Fred & Fortunna Carreiro", "Simon & Inna Raskin", "Linda McGrath"],
      bronze:   ["Lola Combs", "Kim Tremblay", "Yisroel Lerman", "Shmuel Tewel", "Helena & Richard England", "Margarita Shugol"]
    };
    var LEVELS = [["platinum", "Platinum", "P"], ["gold", "Gold", "G"], ["silver", "Silver", "S"], ["bronze", "Bronze", "B"]];
    var TIERS = [
      ["bronze", "Bronze", "B", "$18 &ndash; $72 / month", ["18", "36", "54", "72"]],
      ["silver", "Silver", "S", "$108 &ndash; $180 / month", ["108", "144", "180"]],
      ["gold", "Gold", "G", "$360 &ndash; $1,008 / month", ["360", "540", "1008"]],
      ["platinum", "Platinum", "P", "$1,800+ / month", ["1800", "3600"]]
    ];
    function lvlOf(v) { v = String(v); for (var i = 0; i < TIERS.length; i++) if (TIERS[i][4].indexOf(v) > -1) return TIERS[i]; var n = parseFloat(v); if (!(n > 0)) return null; return n >= 1800 ? TIERS[3] : n >= 360 ? TIERS[2] : n >= 108 ? TIERS[1] : TIERS[0]; }
    function money(v) { var n = Math.round(parseFloat(v) * 100) / 100; if (!(n > 0)) return ""; return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 }); }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function ini(n) { var ws = n.replace(/\./g, "").split(/\s+/).filter(function (w) { return w && w !== "&"; }); return (ws[0].charAt(0) + (ws.length > 1 ? ws[ws.length - 1].charAt(0) : "")).toUpperCase(); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

    function getForm() { return document.querySelector('form#\\3' + AID.charAt(0) + ' ' + AID.slice(1) + ', form[name="form_' + AID + '"]'); }

    function hero() {
      var h = el("div", "jcc-stage");
      h.id = "jcc-stage";
      h.innerHTML = '<div class="jcc-in"><div class="jcc-hero">' +
        '<div class="jcc-eyebrow">Chai Club &middot; Monthly Donors</div>' +
        '<h1>Become a <em>Chai Club</em> Partner</h1>' +
        '<p>Give monthly. Strengthen Jewish life on the Seacoast every day. Steady support helps us plan ahead for programs, holiday celebrations, and care for our community all year long.</p>' +
        '<div class="jcc-pills"><span><i></i>Change or cancel anytime</span></div>' +
        '</div><div class="jcc-lanes" aria-label="Our monthly partners"></div>' +
        '<p class="jcc-join">Join them &mdash; your name could be moving here too.</p></div>';
      return h;
    }

    function lanes(host) {
      LEVELS.forEach(function (L, idx) {
        var key = L[0], names = (DONORS[key] || []).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
        if (!names.length) return;
        var lane = el("div", "jcc-lane jcc-" + key);
        lane.appendChild(el("div", "jcc-lvl", '<span class="jcc-medal" aria-hidden="true">' + L[2] + '</span><span class="jcc-lname">' + L[1] + '</span>'));
        var track = el("div", "jcc-track"), rail = el("div", "jcc-rail" + (idx % 2 === 0 ? " jcc-rev" : ""));
        function chips(dup) { return names.map(function (n) { return '<span class="jcc-chip' + (dup ? ' jcc-dup' : '') + '"' + (dup ? ' aria-hidden="true"' : '') + '><span class="jcc-av">' + esc(ini(n)) + '</span>' + esc(n) + '</span>'; }).join(""); }
        track.appendChild(rail); lane.appendChild(track); host.appendChild(lane);
        function maxChip() { var m = 0; [].forEach.call(rail.querySelectorAll(".jcc-chip"), function (c) { m = Math.max(m, c.getBoundingClientRect().width); }); return m; }
        function layout() {
          rail.classList.remove("jcc-still"); track.classList.remove("jcc-still"); rail.style.removeProperty("--dur");
          rail.innerHTML = chips(false);
          var view = track.clientWidth;
          if (names.length < 2 || view <= 0) { rail.classList.add("jcc-still"); track.classList.add("jcc-still"); return; }
          var set = chips(true), g = 0;
          while (rail.scrollWidth < view + maxChip() + 24 && g < 20) { rail.insertAdjacentHTML("beforeend", set); g++; }
          var half = rail.innerHTML;
          rail.innerHTML = half + half.replace(/class="jcc-chip"/g, 'aria-hidden="true" class="jcc-chip jcc-dup"');
          rail.style.setProperty("--dur", Math.max(30, Math.round(rail.scrollWidth / 2 / 28)) + "s");
        }
        layout();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
        var rt, lw = window.innerWidth; window.addEventListener("resize", function () { if (window.innerWidth === lw) return; lw = window.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 150); });
      });
    }

    function step(n, title, hint) {
      var li = el("li", "form-line jcc-step-li");
      li.innerHTML = '<div class="jcc-step"><span class="jcc-n">' + n + '</span><h2>' + title + '</h2>' + (hint ? '<span class="jcc-hint">' + hint + '</span>' : '') + '</div>';
      return li;
    }

    function amounts(form) {
      var li = form.querySelector("#id_8"); if (!li || li.querySelector(".jcc-levels")) return;
      var radios = [].slice.call(li.querySelectorAll('input[type="radio"][name="q8_monthlyContribution"]'));
      var byVal = {}; radios.forEach(function (r) { if (r.value) byVal[r.value] = r; });
      var other = li.querySelector("#other_8"), otherIn = li.querySelector("#input_8");
      var box = el("div", "jcc-levels");
      TIERS.forEach(function (T) {
        var card = el("div", "jcc-level jcc-t-" + T[0]);
        card.innerHTML = (T[0] === "platinum" ? '<span class="jcc-toptag">Top tier</span>' : '') +
          '<div class="jcc-lab"><span class="jcc-medal">' + T[2] + '</span><span><span class="jcc-tname">' + T[1] + '</span><span class="jcc-tsub">' + T[3] + '</span></span></div>';
        var amts = el("div", "jcc-amts");
        T[4].forEach(function (v) {
          var r = byVal[v]; if (!r) return;
          var b = el("button", "jcc-amt", money(v) + '<span class="jcc-per">/mo</span>');
          b.type = "button"; b.setAttribute("data-v", v); b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", function () { r.click(); if (!r.checked) { r.checked = true; } try { r.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {} sync(); });
          amts.appendChild(b);
        });
        card.appendChild(amts); box.appendChild(card);
      });
      var wrap = li.querySelector(".form-multiple-column") || li.querySelector("#cid_8");
      wrap.parentNode.insertBefore(box, wrap);
      li.classList.add("jcc-amount-li");
      if (other) {
        var item = other.closest(".form-radio-item"); if (item) item.classList.add("jcc-other-item");
        var row = el("div", "jcc-other", '<div class="jcc-ol">Other amount<small>Any monthly amount</small></div>');
        var inp = el("div", "jcc-inp", '<span>$</span>');
        if (item) { row.appendChild(inp); inp.appendChild(item); }
        box.parentNode.insertBefore(row, box.nextSibling);
        row.addEventListener("click", function (e) { if (e.target === otherIn && !otherIn.disabled) return; if (!other.checked) other.click(); if (!other.checked) other.checked = true; otherIn.disabled = false; setTimeout(function () { otherIn.focus(); }, 0); sync(); });
        if (otherIn) ["input", "change", "keyup"].forEach(function (t) { otherIn.addEventListener(t, sync); });
      }
      radios.forEach(function (r) { r.addEventListener("change", sync); });
      function sync() {
        var cur = radios.filter(function (r) { return r.checked; })[0];
        [].forEach.call(box.querySelectorAll(".jcc-amt"), function (b) { var on = !!cur && cur.value === b.getAttribute("data-v"); b.classList.toggle("jcc-sel", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
        var rowEl = li.querySelector(".jcc-other"); if (rowEl) rowEl.classList.toggle("jcc-sel", !!cur && cur === other);
        var v = cur ? (cur === other ? (otherIn ? otherIn.value : "") : cur.value) : "";
        var s = document.getElementById("jcc-summary"); if (!s) return;
        var T = lvlOf(v), m = money(v);
        s.querySelector(".jcc-v").innerHTML = m ? m + '<small>/ month</small>' : '<small>Choose an amount</small>';
        var c = s.querySelector(".jcc-lvlchip"); c.className = "jcc-lvlchip" + (T ? " jcc-t-" + T[0] : ""); c.innerHTML = T ? '<i></i>' + T[1] : "";
      }
      window.jccSync = sync;
    }

    function payment(form) {
      var li = form.querySelector("#id_7"); if (!li) return;
      li.classList.add("jcc-pay-li");
      [].forEach.call(li.querySelectorAll(".form-payment-methods .form-radio-item"), function (it) {
        var r = it.querySelector("input"); it.classList.add("jcc-opt");
        if (r && r.value === "creditCard" && !it.querySelector(".jcc-ic")) it.insertAdjacentHTML("beforeend", '<span class="jcc-ic"><b>VISA</b><b>MC</b><b>AMEX</b><b>DISC</b></span>');
        if (r) r.addEventListener("change", markPay);
        it.addEventListener("click", function (e) { if (r && e.target !== r && e.target.tagName !== "LABEL") r.click(); setTimeout(markPay, 0); });
      });
      function markPay() { [].forEach.call(li.querySelectorAll(".jcc-opt"), function (it) { var r = it.querySelector("input"); it.classList.toggle("jcc-on", !!(r && r.checked)); }); }
      markPay(); setInterval(markPay, 800);
    }

    function build() {
      var form = getForm(); if (!form) return false;
      if (document.getElementById("jcc-stage")) return true;
      var d = document.documentElement; d.classList.add("jsc-cc");
      /* green header goes above the page content, full width */
      var anchor = document.querySelector(".body_wrapper.no-hero-image") || document.querySelector("#co_content_container.local_content") || form.closest("article");
      var st = hero();
      anchor.parentNode.insertBefore(st, anchor);
      lanes(st.querySelector(".jcc-lanes"));
      /* pull the green header up under the site's fixed header (the hidden page title leaves an empty gap) */
      function snug() {
        st.style.marginTop = "0px";
        var hb = 0, all = document.querySelectorAll("body *"), vw = window.innerWidth;
        for (var i = 0; i < all.length; i++) { var cs = getComputedStyle(all[i]); if (cs.position !== "fixed" && cs.position !== "sticky") continue; var r = all[i].getBoundingClientRect(); if (r.top <= 1 && r.width > vw * 0.8 && r.height < 260 && r.bottom > hb) hb = r.bottom; }
        var top = st.getBoundingClientRect().top + (window.scrollY || 0) - (window.scrollY ? 0 : 0);
        var gap = st.getBoundingClientRect().top - hb;
        if (!window.scrollY && gap > 0 && gap < 400) st.style.marginTop = (-gap) + "px";
        /* white card overlaps the bottom of the green header, like the design */
        var cd = document.querySelector(".jcc-card");
        if (cd) { cd.style.setProperty("margin-top", "0px", "important"); var want = st.getBoundingClientRect().bottom - (vw <= 760 ? 52 : 66); var d = cd.getBoundingClientRect().top - want; if (d > 0 && d < 600) cd.style.setProperty("margin-top", (-d) + "px", "important"); }
      }
      form.classList.add("jcc-form");
      var cont0 = form.closest("#formContainer") || form.parentNode; cont0.classList.add("jcc-card");
      snug(); setTimeout(snug, 600); setTimeout(snug, 2000);
      var sw = window.innerWidth; window.addEventListener("resize", function () { if (window.innerWidth !== sw) { sw = window.innerWidth; if (!window.scrollY) snug(); } });
      form.classList.add("jcc-form");
      var cont = form.closest("#formContainer") || form.parentNode; cont.classList.add("jcc-card");
      /* hide the form's own intro text (duplicate title + "Our Chai Club partners" list) */
      var intro = form.querySelector("#id_12"); if (intro) intro.classList.add("jcc-hide");
      var ul = form.querySelector("ul.form-section");
      var a = form.querySelector("#id_8"), dt = form.querySelector("#id_3"), pay = form.querySelector("#id_7"), sub = form.querySelector("#id_2");
      if (ul && a) ul.insertBefore(step(1, "Choose your monthly gift", "All amounts are per month"), a);
      if (ul && dt) ul.insertBefore(step(2, "Your details"), dt);
      if (ul && pay) ul.insertBefore(step(3, "Payment", "Secure payment"), pay);
      var mn = form.querySelector("#id_20"), mc = form.querySelector("#id_21");
      if (mn) mn.classList.add("jcc-monthly"); if (mc) mc.classList.add("jcc-monthly-cb");
      [["#id_3", "jcc-f-name"], ["#id_4", "jcc-f-email"], ["#id_15", "jcc-f-optin"], ["#id_13", "jcc-f-honor"], ["#id_10", "jcc-f-addr"], ["#id_6", "jcc-f-phone"]].forEach(function (p) { var e = form.querySelector(p[0]); if (e) e.classList.add("jcc-field", p[1]); });
      amounts(form); payment(form);
      if (ul && sub && !document.getElementById("jcc-summary")) {
        var s = el("li", "form-line jcc-sum-li", '<div id="jcc-summary" class="jcc-summary"><div><div class="jcc-k">Your monthly gift</div><div class="jcc-v"></div></div><span class="jcc-lvlchip"></span></div>');
        ul.insertBefore(s, sub);
        sub.classList.add("jcc-submit-li");
        var btn = sub.querySelector("button"); if (btn) btn.innerHTML = 'Join the Chai Club <span aria-hidden="true">&rarr;</span>';
        sub.insertAdjacentHTML("beforeend", '<p class="jcc-fine">Charged monthly until you cancel. Questions? Call <a href="tel:6035844111">603-584-4111</a> or email <a href="mailto:office@jewishseacoast.com">office@jewishseacoast.com</a>.</p>');
      }
      if (window.jccSync) window.jccSync();
      return true;
    }
    function start() {
      var n = 0;
      (function wait() { if (build() || ++n > 40) return; setTimeout(wait, 150); })();
    }
    if (location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]')) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    }
  } catch (e) {}
})();

/* ===== v6.3 Chai Club form page: donor rows moved to the bottom (aid 7762056, /chaiclub) =====
   Berel, Dec 16 2026 2:36 PM: on the form page, the Platinum/Gold/Silver/Bronze name rows go to the very bottom, after the form,
   before the site footer (people already saw the names on the homepage). The green header keeps the title, paragraph and pills.
   2:38 PM: remove "Join them - your name could be moving here too."
   Fourth Gold placeholder name added on the form page only: Talia Rosenberg. The homepage section has its own DONORS list and is unchanged.
   Runs after the v6.2 block has built the page. Rotation rules unchanged: Platinum (one name) still, never repeated;
   Gold/Silver/Bronze repeat their own names in order and keep rotating. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    var DONORS = {
      platinum: ["Steve & Leah Weinstock"],
      gold:     ["Akiva Silberstein", "Eitan Hirsch", "Dalia Rubinfeld", "Talia Rosenberg"],
      silver:   ["Menachem & Mushky Goldberg", "David & Rena Kaplowitz", "Pamela & Stephen Giguere", "Ilana Sternberg", "Fred & Fortunna Carreiro", "Simon & Inna Raskin", "Linda McGrath"],
      bronze:   ["Lola Combs", "Kim Tremblay", "Yisroel Lerman", "Shmuel Tewel", "Helena & Richard England", "Margarita Shugol"]
    };
    var LEVELS = [["platinum", "Platinum", "P"], ["gold", "Gold", "G"], ["silver", "Silver", "S"], ["bronze", "Bronze", "B"]];
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function ini(n) { var ws = n.replace(/\./g, "").split(/\s+/).filter(function (w) { return w && w !== "&"; }); return (ws[0].charAt(0) + (ws.length > 1 ? ws[ws.length - 1].charAt(0) : "")).toUpperCase(); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

    function lanes(host) {
      LEVELS.forEach(function (L, idx) {
        var key = L[0], names = (DONORS[key] || []).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
        if (!names.length) return;
        var lane = el("div", "jcc-lane jcc-" + key);
        lane.appendChild(el("div", "jcc-lvl", '<span class="jcc-medal" aria-hidden="true">' + L[2] + '</span><span class="jcc-lname">' + L[1] + '</span>'));
        var track = el("div", "jcc-track"), rail = el("div", "jcc-rail" + (idx % 2 === 0 ? " jcc-rev" : ""));
        function chips(dup) { return names.map(function (n) { return '<span class="jcc-chip' + (dup ? ' jcc-dup' : '') + '"' + (dup ? ' aria-hidden="true"' : '') + '><span class="jcc-av">' + esc(ini(n)) + '</span>' + esc(n) + '</span>'; }).join(""); }
        track.appendChild(rail); lane.appendChild(track); host.appendChild(lane);
        function maxChip() { var m = 0; [].forEach.call(rail.querySelectorAll(".jcc-chip"), function (c) { m = Math.max(m, c.getBoundingClientRect().width); }); return m; }
        function layout() {
          rail.classList.remove("jcc-still"); track.classList.remove("jcc-still"); rail.style.removeProperty("--dur");
          rail.innerHTML = chips(false);
          var view = track.clientWidth;
          if (names.length < 2 || view <= 0) { rail.classList.add("jcc-still"); track.classList.add("jcc-still"); return; }
          var set = chips(true), g = 0;
          while (rail.scrollWidth < view + maxChip() + 24 && g < 20) { rail.insertAdjacentHTML("beforeend", set); g++; }
          var half = rail.innerHTML;
          rail.innerHTML = half + half.replace(/class="jcc-chip"/g, 'aria-hidden="true" class="jcc-chip jcc-dup"');
          rail.style.setProperty("--dur", Math.max(30, Math.round(rail.scrollWidth / 2 / 28)) + "s");
        }
        layout();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
        var rt, lw = window.innerWidth; window.addEventListener("resize", function () { if (window.innerWidth === lw) return; lw = window.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 150); });
      });
    }

    function move() {
      var st = document.getElementById("jcc-stage");
      if (!st || document.getElementById("jcc-thanks")) return !!st;
      var foot = document.getElementById("footer");
      if (!foot || !foot.parentNode) return false;
      /* header: drop the name rows and the "Join them" line */
      var topLanes = st.querySelector(".jcc-lanes"); if (topLanes) topLanes.parentNode.removeChild(topLanes);
      [].forEach.call(st.querySelectorAll(".jcc-join"), function (j) { j.parentNode.removeChild(j); });
      st.classList.add("jcc-stage-short");
      /* bottom band */
      var band = el("div", "jcc-stage jcc-thanks");
      band.id = "jcc-thanks";
      band.innerHTML = '<div class="jcc-in"><div class="jcc-eyebrow">Chai Club &middot; Monthly Donors</div>' +
        '<h2 class="jcc-thanks-title">Thank you to our <em>monthly partners</em></h2>' +
        '<div class="jcc-lanes" aria-label="Our monthly partners"></div></div>';
      foot.parentNode.insertBefore(band, foot);
      lanes(band.querySelector(".jcc-lanes"));
      return true;
    }
    function start() {
      var n = 0;
      (function wait() { if (move() || ++n > 60) return; setTimeout(wait, 150); })();
    }
    if (location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]')) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    }
  } catch (e) {}
})();

/* ===== v6.3b Chai Club form: "Other amount" number box clickable directly (aid 7762056) =====
   Berel, Dec 16 2026 2:40 PM: clicking straight into the small Other amount number box did nothing, because ChabadOne keeps that
   input disabled until the Other option is picked, and a disabled input swallows the click. Fix: while disabled, the input ignores
   pointer events, so the click/tap lands on the Other amount row, whose existing handler selects Other, enables the input and
   focuses it. Once enabled, the input behaves normally. Display/interaction only; the real input and radio are unchanged. */
(function () {
  "use strict";
  try {
    var css = document.createElement("style");
    css.id = "jcc-other-direct";
    css.textContent = "html.jsc-cc .jcc-inp input.form-radio-other-input:disabled{pointer-events:none!important}" +
      "html.jsc-cc .jcc-inp input.form-radio-other-input,html.jsc-cc .jcc-inp input.form-radio-other-input:disabled{cursor:text!important;opacity:1!important;-webkit-text-fill-color:var(--ji)}" +
      "html.jsc-cc .jcc-other .jcc-inp,html.jsc-cc .jcc-other .jcc-inp>span{cursor:text}";
    (document.head || document.documentElement).appendChild(css);
  } catch (e) {}
})();

/* ===== v6.3c Chai Club form: Berel 2:42-2:45 PM cleanups (aid 7762056) =====
   - "All amounts are per month" hint removed.
   - Platinum shine sweep applied to Bronze, Silver and Gold cards too (CSS v63.css).
   - Monthly note text (#id_20) hidden.
   - Confirm Email hidden; its value is kept equal to the E-mail so ChabadOne's match check passes.
   - Phone: the two boxes (Area Code + Phone Number) shown as one box; the typed number is split back into the two real inputs.
   - "In Honor/memory of" box made shorter.
   The recurring checkbox (#id_21) is left as is: ChabadOne has no 6/12-month limit on the form (see report). */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    if (!(location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]') || document.querySelector('form.jcc-form'))) return;
    function fire(elm, type) { var ev; try { ev = new Event(type, { bubbles: true }); } catch (e) { ev = document.createEvent("HTMLEvents"); ev.initEvent(type, true, false); } elm.dispatchEvent(ev); }
    function setVal(elm, v) { if (!elm || elm.value === v) return; elm.value = v; fire(elm, "input"); fire(elm, "change"); if (window.jQuery) { try { jQuery(elm).trigger("change"); } catch (e) {} } }

    function email() {
      var e = document.getElementById("input_4"), c = document.getElementById("input_4_confirm");
      if (!e || !c || c.getAttribute("data-jcc-sync")) return;
      c.setAttribute("data-jcc-sync", "1");
      var li = c.closest("li.form-line"); if (li) li.classList.add("jcc-email-one");
      c.setAttribute("tabindex", "-1"); c.setAttribute("aria-hidden", "true");
      var sync = function () { setVal(c, e.value); };
      ["input", "change", "blur", "keyup", "paste"].forEach(function (t) { e.addEventListener(t, function () { setTimeout(sync, 0); }); });
      var f = e.form; if (f) f.addEventListener("submit", sync, true);
      sync();
    }

    function phone() {
      var a = document.getElementById("input_6_area"), n = document.getElementById("input_6_phone");
      if (!a || !n || document.getElementById("jcc_phone_one")) return;
      var one = document.createElement("input");
      one.type = "tel"; one.id = "jcc_phone_one"; one.className = "form-textbox jcc-phone-one"; one.autocomplete = "tel";
      one.setAttribute("aria-label", "Phone Number"); one.placeholder = "Phone number";
      var wrap = a.closest(".dir_ltr") || a.parentNode.parentNode;
      wrap.parentNode.insertBefore(one, wrap);
      wrap.classList.add("jcc-phone-split");
      var lab = document.querySelector('#label_6 label'); if (lab) lab.setAttribute("for", "jcc_phone_one");
      function split() {
        var raw = one.value.trim(), d = raw.replace(/\D/g, "");
        if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
        if (d.length >= 10) { setVal(a, d.slice(0, 3)); setVal(n, d.slice(3)); }
        else if (d.length > 0 && raw.charAt(0) === "+") { setVal(a, d.slice(0, 3)); setVal(n, d.slice(3)); }
        else { setVal(a, ""); setVal(n, d); } /* too short: let ChabadOne's required check on Area Code ask for the full number */
      }
      function join() { var v = (a.value || "") + (n.value || ""); if (one.value.replace(/\D/g, "") !== v) one.value = v; }
      ["input", "change", "blur"].forEach(function (t) { one.addEventListener(t, split); });
      var f = one.form || a.form; if (f) f.addEventListener("submit", split, true);
      /* if ChabadOne flags the hidden parts, show it on the single box */
      if (window.MutationObserver) new MutationObserver(function () {
        var bad = /form-validation-error|errored/.test(a.className + " " + n.className) || !!wrap.parentNode.querySelector(".form-error-message, .form-validation-error");
        one.classList.toggle("jcc-invalid", bad && !(a.value && n.value));
      }).observe(wrap.parentNode, { attributes: true, childList: true, subtree: true });
      join();
    }

    function tidy() {
      [].forEach.call(document.querySelectorAll(".jcc-step .jcc-hint"), function (h) { if (/per month/i.test(h.textContent)) h.parentNode.removeChild(h); });
      var note = document.getElementById("id_20"); if (note) note.classList.add("jcc-hide");
      var hon = document.getElementById("input_13"); if (hon) { hon.rows = 2; hon.classList.add("jcc-honor-short"); }
      email(); phone();
      return !!document.getElementById("jcc-stage");
    }
    var k = 0; (function wait() { tidy(); if (++k < 60) setTimeout(wait, 200); })();
  } catch (e) {}
})();


/* ===== v6.4 Chai Club preview (Berel, Dec 16 2026 5:03-5:13 PM) — PUBLISHED Dec 16 2026 =====
   Form 7762056:
   - Phone: the white ChabadOne title band (.master-content-wrapper, background #fbfbfb, bottom border) painted over the top of the
     white form card on iPhone Safari, hiding the card's top edge, step 1 and the tops of the Bronze/Silver cards. Made transparent
     and sent behind the card on this form only.
   - The monthly recurring checkbox (#id_21) is hidden visually only; it stays checked and is still submitted (v6.1 lock unchanged).
   - Visual order: amount -> In Honor/memory of -> Your details (Full Name, E-mail, Phone, Address) -> Payment -> summary -> news opt-in -> Join.
     Done with flex order on the existing <li> elements; DOM order and field names are unchanged, so the same fields are saved.
   Homepage + form bottom rows: initials circles removed from name pills (CSS). Homepage phone Gold rotation: see v6.0 layout above. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    if (!(location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]') || document.querySelector('form.jcc-form'))) return;
    function order() {
      var form = document.querySelector('form[name="form_' + AID + '"]') || document.getElementById(AID);
      if (!form) return false;
      var ul = form.querySelector("ul.form-section"); if (!ul) return false;
      ul.classList.add("jcc64-order");
      var steps = [].filter.call(ul.children, function (li) { return li.classList.contains("jcc-step-li"); });
      function set(el, n) { if (el) el.style.order = String(n); }
      set(document.getElementById("id_12"), 0);
      set(steps[0], 1);
      set(document.getElementById("id_8"), 2);
      set(document.getElementById("id_20"), 3);
      set(document.getElementById("id_21"), 3);
      set(document.getElementById("id_13"), 4);   /* In Honor/memory of */
      set(steps[1], 5);                               /* 2 Your details */
      set(document.getElementById("id_3"), 6);    /* Full Name */
      set(document.getElementById("id_4"), 7);    /* E-mail */
      set(document.getElementById("id_6"), 9);    /* Phone */
      set(document.getElementById("id_10"), 10);  /* Address */
      set(steps[2], 11);                              /* 3 Payment */
      set(document.getElementById("id_7"), 12);
      var sum = ul.querySelector(".jcc-sum-li"); set(sum, 13);
      set(document.getElementById("id_15"), 14);  /* news opt-in: v6.4 Berel 5:58 PM, at the bottom just above Join */
      set(document.getElementById("id_2"), 15);   /* Join the Chai Club */
      [].forEach.call(ul.children, function (li) { if (!li.style.order) li.style.order = "16"; });
      /* keep monthly recurrence checked (never disabled) */
      var cb = document.getElementById("input_21"); if (cb && !cb.checked) cb.checked = true;
      return true;
    }
    var k = 0; (function wait() { order(); if (++k < 60) setTimeout(wait, 200); })();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", order);
  } catch (e) {}
})();

/* ===== v6.5 preview (Dec 16 2026) — form 7762056 phone: keep the form card top at or below the inner top edge of
   #co_body_container (top + padding-top). On iPhone the part of the card pulled above that edge is not painted.
   Phones only (<= 760px). Runs after snug() and again on scroll/resize/load. Desktop unchanged. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    if (!(location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]') || document.querySelector('form.jcc-form'))) return;
    function fix() {
      if (window.innerWidth > 760) return;
      var cd = document.querySelector(".jcc-card"), cb = document.getElementById("co_body_container");
      if (!cd || !cb) return;
      var edge = cb.getBoundingClientRect().top + (parseFloat(getComputedStyle(cb).paddingTop) || 0);
      var top = cd.getBoundingClientRect().top;
      if (top < edge - 0.5) {
        var mt = parseFloat(cd.style.marginTop) || parseFloat(getComputedStyle(cd).marginTop) || 0;
        cd.style.setProperty("margin-top", Math.round(mt + (edge - top)) + "px", "important");
      }
    }
    [0, 300, 700, 1200, 2100, 3000].forEach(function (t) { setTimeout(fix, t); });
    window.addEventListener("load", fix);
    window.addEventListener("resize", function () { setTimeout(fix, 50); });
    window.addEventListener("scroll", fix, { passive: true });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix);
  } catch (e) {}
})();

/* ===== v6.7 (Dec 16 2026, 7:57 PM) — Berel: Chai Club form green header keeps only the "Change or cancel anytime" pill
   ("Monthly gift" and "Platinum · Gold · Silver · Bronze" removed, desktop and phone); placeholder Platinum donor
   "Ari & Leah Weinstock" renamed "Steve & Leah Weinstock" (homepage section and form bottom rows). */


/* ===== v6.8 (Dec 16 2026, 8:20 PM) — CHA-94 Chai Club links (Berel approved 8:33 PM) =====
   (1) Main built-in Donate form (/4970020, donate_cdo): clickable "Become a Chai Club Partner" banner at the top of the
       form, linking to /chaiclub. The form's own One-time / Monthly toggle is left untouched.
   (2) Homepage "Find your place": the Membership tile's spot becomes "Chai Club / Monthly Partners" -> /chaiclub.
       Dedication Opportunities is untouched. Nothing is deleted or hidden in ChabadOne. */
(function () {
  "use strict";
  try {
    var CC = "/chaiclub";
    function isDonate() {
      return location.pathname.indexOf("/donate_cdo/aid/4970020") > -1 || !!document.getElementById("js-donate-form") && /\/4970020/.test(location.pathname);
    }
    function banner() {
      if (!isDonate() || document.querySelector(".jsc-cc-donate-banner")) return;
      var form = document.getElementById("js-donate-form");
      if (!form) return;
      var a = document.createElement("a");
      a.className = "jsc-cc-donate-banner";
      a.href = CC;
      a.setAttribute("aria-label", "Become a Monthly Chai Club Partner");
      a.innerHTML = '<span class="jsc-cc-db-icon" aria-hidden="true"><b>\u05d7</b><b>\u05d9</b></span>' +
        '<span class="jsc-cc-db-text"><strong>Become a Monthly Chai Club Partner</strong><small>Change or cancel anytime</small></span>' +
        '<span class="jsc-cc-db-cta">Join <span aria-hidden="true">\u2192</span></span>';
      form.insertBefore(a, form.firstChild);
    }
    function homeTile() {
      var t = document.querySelector(".v51-find .v51-find-tile.v51-find-membership");
      if (!t || t.getAttribute("data-jsc-chaiclub")) return;
      t.setAttribute("data-jsc-chaiclub", "1");
      t.setAttribute("href", CC);
      t.classList.add("v51-find-chaiclub");
      var ic = t.querySelector(".v51-find-icon");
      if (ic) ic.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#123936"/><circle cx="24" cy="24" r="19" fill="none" stroke="#d4a744" stroke-width="2.2"/><text x="24" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#ecc978">18</text></svg>';
      var st = t.querySelector(".v51-find-text strong"), sm = t.querySelector(".v51-find-text small");
      if (st) st.textContent = "Chai Club";
      if (sm) sm.textContent = "Monthly Partners";
    }
    function run() { try { banner(); } catch (e) {} try { homeTile(); } catch (e) {} }
    [0, 300, 800, 1500, 2500, 4000].forEach(function (t) { setTimeout(run, t); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
    window.addEventListener("load", run);
  } catch (e) {}
})();

/* ===== v6.9 (Dec 16 2026, 9:17 PM) — Berel: Chai Club form (7762056) green header gets a button under the "Change or cancel anytime" pill:
   "View our current monthly partners ↓". Tapping it smooth-scrolls down to the donor rows band at the bottom (#jcc-thanks).
   Donor rows themselves are not moved or changed. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    if (!(location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]') || document.querySelector("form.jcc-form"))) return;
    function add() {
      if (document.getElementById("jcc-view-partners")) return;
      var pills = document.querySelector("#jcc-stage .jcc-pills");
      if (!pills) return;
      var b = document.createElement("button");
      b.type = "button";
      b.id = "jcc-view-partners";
      b.className = "jcc-view-partners";
      b.innerHTML = '<span>View our current monthly partners</span><span class="jcc-vp-arrow" aria-hidden="true">\u2193</span>';
      b.addEventListener("click", function (e) {
        e.preventDefault();
        var t = document.getElementById("jcc-thanks");
        if (!t) return;
        try { t.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (x) { t.scrollIntoView(true); }
      });
      var w = document.createElement("div");
      w.className = "jcc-view-partners-wrap";
      w.appendChild(b);
      pills.parentNode.insertBefore(w, pills.nextSibling);
    }
    [0, 300, 800, 1500, 2500, 4000].forEach(function (t) { setTimeout(add, t); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
    window.addEventListener("load", add);
  } catch (e) {}
})();


/* ===== v7.2 (Dec 16 2026) — CHA-98 phone menu: nested expand/collapse chevrons =====
   Phone drawer (<=1024px): ChabadOne's own chevron opens the level-2 list (made visible in site.css).
   Level-2 items that have level-3 pages (Hebrew School of The Arts, JWC, YJP, ...) get their own chevron button.
   Tapping the item name follows its link; tapping the chevron shows that item's level-3 list inline under it. */
(function () {
  "use strict";
  var MQ = "(max-width: 1024px)";
  function isPhone() { return window.matchMedia ? window.matchMedia(MQ).matches : window.innerWidth <= 1024; }
  function setup() {
    var mc = document.getElementById("co_menu_container");
    if (!mc) return;
    var items = mc.querySelectorAll("a.item[id^='menu_item']");
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      if (a.getAttribute("data-jsc-sub")) continue;
      var kid = document.getElementById(a.id.replace("menu_item", "menu_child"));
      if (!kid || kid.classList.contains("empty")) continue;
      var links = [].filter.call(kid.querySelectorAll("a"), function (l) { return (l.getAttribute("href") || "").trim() && (l.textContent || "").trim(); });
      if (!links.length) continue;
      a.setAttribute("data-jsc-sub", kid.id);
      kid.setAttribute("data-jsc-owner", a.id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jsc-sub-toggle";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Show " + (a.textContent || "").trim() + " pages");
      a.appendChild(btn);
    }
  }
  function toggle(btn) {
    var a = btn.parentElement;
    var kid = document.getElementById(a.getAttribute("data-jsc-sub"));
    if (!kid) return;
    var open = !kid.classList.contains("jsc-sub-open");
    if (open && a.nextSibling !== kid) a.parentNode.insertBefore(kid, a.nextSibling);
    kid.classList.toggle("jsc-sub-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    var btn = t && t.closest ? t.closest("button.jsc-sub-toggle") : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    toggle(btn);
  }, true);
  function boot() { try { setup(); } catch (x) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.addEventListener("load", boot);
  setTimeout(boot, 1500);
})();


/* ===== v7.6 Dec 17 2026 (Berel approved "Do all of them", 12:52 AM): homepage tidy-up + "Billing address same as above" on every card form =====
   (1) Homepage: Muli text inside our sections becomes DM Sans; Candle Lighting Times moves into the footer next to the address;
       ChabadOne's subscribe pop-up waits 8 seconds or 40% scroll.
   (2) Forms: the header pilot covers forms 7036008 and 7762056 (with Google address suggestions). Every OTHER ChabadOne form with a
       card billing address gets the same "Billing address same as above" checkbox here (copy only, no suggestions). */
(function () {
  "use strict";
  try {
    function isHome() { return !!document.querySelector(".sjcc-hero") || location.pathname === "/" || /^\/(default\.asp)?$/i.test(location.pathname); }

    /* --- subscribe pop-up: wait 8 s or 40% scroll (pages where ChabadOne would show it anyway) --- */
    (function () {
      var orig = window.handleSubscribePopup;
      if (typeof orig !== "function" || orig._v76) return;
      var fired = false;
      var later = function () {
        if (fired) return; fired = true;
        window.removeEventListener("scroll", onScroll);
        try { orig(); } catch (e) {}
      };
      function onScroll() {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (h > 0 && window.scrollY / h >= 0.4) later();
      }
      var wrapped = function () { setTimeout(later, 8000); window.addEventListener("scroll", onScroll, { passive: true }); };
      wrapped._v76 = true;
      window.handleSubscribePopup = wrapped;
    })();

    function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }

    /* --- Muli -> DM Sans inside our homepage sections (headings keep DM Serif Display) --- */
    function fixFonts() {
      var roots = document.querySelectorAll(".v51-stack, .v51-reviews, .v51-photos, .v54-candle, #chai-club, .hp_subscribe, .v51-follow");
      for (var r = 0; r < roots.length; r++) {
        var els = roots[r].querySelectorAll("*");
        for (var i = 0; i < els.length; i++) {
          var e = els[i];
          if (/^(H1|H2|H3|H4|H5|SVG|PATH|IMG)$/i.test(e.tagName)) continue;
          var ff = getComputedStyle(e).fontFamily || "";
          if (/^\s*"?muli/i.test(ff)) e.style.fontFamily = '"DM Sans", "Helvetica Neue", Arial, sans-serif';
        }
      }
    }

    /* --- Candle Lighting Times: into the footer, next to the address (after Chai Club has used it as its anchor) --- */
    function moveCandle() {
      var c = document.querySelector(".v54-candle"), host = document.querySelector("#footer .footer3");
      if (!c || !host || host.contains(c)) return !!(c && host && host.contains(c));
      if (isHome() && !document.getElementById("chai-club")) return false;
      c.classList.add("v76-candle-foot");
      host.appendChild(c);
      return true;
    }

    ready(function () {
      if (isHome()) {
        var n = 0;
        (function tick() {
          fixFonts();
          var done = moveCandle();
          if (++n < 40 && !(done && n > 12)) setTimeout(tick, 400);
        })();
      }
    });

    /* --- "Billing address same as above" on every other card form --- */
    ready(function () {
      return; /* v8.0: replaced by the universal billing same-as-above block at the end of this file */
      var fid = document.querySelector('input[name="formID"]');
      if (!fid || ["7036008", "7762056"].indexOf(String(fid.value)) >= 0) return;
      /* v7.7: a checkbox already saved in the form (e.g. New Student 5142290) is wired up instead of skipped. */
      var existing = document.getElementById("jsc_billing_same");
      var form = fid.form || document;
      var bill = {
        line1: form.querySelector('input[autocomplete="billing address-line1"]'),
        city: form.querySelector('input[autocomplete="billing address-level2"]'),
        state: form.querySelector('input[autocomplete="billing address-level1"]'),
        postal: form.querySelector('input[autocomplete="billing postal-code"]'),
        country: form.querySelector('select[autocomplete="billing country-name"]')
      };
      if (!bill.line1) return;
      var lines = [].slice.call(form.querySelectorAll('input[autocomplete="address-line1"]'));
      if (!lines.length) return;
      /* v7.7: prefer the home "Address" over work or doctor's addresses (New Student lists work addresses first). */
      function addrLabel(inp) { var l = inp.closest("li.form-line") || inp.closest("li"); var lb = l && l.querySelector("label"); return lb ? lb.textContent.replace(/\*/g, "").trim() : ""; }
      var pickLine = lines[0];
      for (var q = 0; q < lines.length; q++) { if (/^(home )?address\b/i.test(addrLabel(lines[q]))) { pickLine = lines[q]; break; } }
      var li = pickLine.closest("li.form-line") || pickLine.closest("li") || form;
      var contact = {
        line1: pickLine,
        line2: li.querySelector('input[autocomplete="address-line2"]'),
        city: li.querySelector('input[autocomplete="address-level2"]'),
        state: li.querySelector('input[autocomplete="address-level1"]'),
        postal: li.querySelector('input[autocomplete="postal-code"]'),
        country: li.querySelector('select[autocomplete="country-name"]')
      };
      function fire(el, type) { var ev; try { ev = new Event(type, { bubbles: true }); } catch (e) { ev = document.createEvent("HTMLEvents"); ev.initEvent(type, true, false); } el.dispatchEvent(ev); }
      function setVal(el, v) { if (!el || el.value === v) return; el.value = v; fire(el, "input"); fire(el, "change"); if (window.jQuery) { try { jQuery(el).trigger("change"); } catch (e) {} } }
      var css = document.createElement("style");
      css.textContent = ".jsc-same-wrap{display:block;margin:2px 0 8px;font-size:14px;line-height:1.4}.jsc-same-wrap input{margin:0 6px 0 0;vertical-align:middle;width:16px;height:16px}.jsc-same-wrap label{display:inline;cursor:pointer;font-weight:normal}";
      document.head.appendChild(css);
      var headRow = null, rows = form.querySelectorAll("tr.billing_address");
      for (var i = 0; i < rows.length; i++) { if (rows[i].querySelector("th")) { headRow = rows[i]; break; } }
      var cb;
      if (existing) { cb = existing; cb.classList.remove("validate[required]"); }
      else {
      var wrap = document.createElement("span"); wrap.className = "jsc-same-wrap";
      cb = document.createElement("input"); cb.type = "checkbox"; cb.id = "jsc_billing_same";
      var lab = document.createElement("label"); lab.htmlFor = "jsc_billing_same"; lab.textContent = "Billing address same as above";
      wrap.appendChild(cb); wrap.appendChild(lab);
      if (headRow) { wrap.style.marginTop = "6px"; (headRow.querySelector("th") || headRow).appendChild(wrap); }
      else bill.line1.parentNode.insertBefore(wrap, bill.line1);
      }
      var keys = ["line1", "city", "state", "postal", "country"], syncing = false;
      function cv(k) {
        if (k === "line1") { var v = contact.line1.value.trim(), v2 = contact.line2 ? contact.line2.value.trim() : ""; return v2 ? v + ", " + v2 : v; }
        return contact[k] ? contact[k].value : "";
      }
      function copyAll() { keys.forEach(function (k) { if (bill[k]) setVal(bill[k], cv(k)); }); }
      function clearAll() { keys.forEach(function (k) { if (bill[k]) setVal(bill[k], ""); }); }
      cb.addEventListener("change", function () { syncing = true; if (cb.checked) copyAll(); else clearAll(); syncing = false; });
      ["line1", "line2", "city", "state", "postal", "country"].forEach(function (k) {
        var el = contact[k]; if (!el) return;
        ["input", "change"].forEach(function (t) { el.addEventListener(t, function () { if (cb.checked && !syncing) { syncing = true; copyAll(); syncing = false; } }); });
      });
      keys.forEach(function (k) {
        var el = bill[k]; if (!el) return;
        ["input", "change"].forEach(function (t) { el.addEventListener(t, function (e) { if (cb.checked && !syncing && e.isTrusted) cb.checked = false; }); });
      });
    });
  } catch (e) {}
})();


/* ===== v7.7 Dec 17 2026: Hebrew School forms, tuition follows "Number of children being registered" =====
   Returning Students 5142293 (children q37, tuition q12) and New Student 5142290 (children q70, tuition q66).
   The three "One time payment (N Children)" radios keep their prices; only the one matching the chosen number of
   children is shown, labeled "One-time payment". If a one-time option is selected and the number changes, the
   matching one-time option is selected so the total stays correct. Monthly and scholarship options are unchanged. */
(function () {
  "use strict";
  var MAP = { "5142293": { kids: "37", pay: "12" }, "5142290": { kids: "70", pay: "66" } };
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    try {
      var fid = document.querySelector('input[name="formID"]');
      var cfg = fid && MAP[String(fid.value)];
      if (!cfg) return;
      var dd = document.getElementById("input_" + cfg.kids);
      var radios = [0, 1, 2].map(function (i) { return document.getElementById("input_" + cfg.pay + "_" + i); });
      if (!dd || radios.indexOf(null) >= 0) return;
      function count() { var m = String(dd.value || "").match(/\d/); var n = m ? parseInt(m[0], 10) : 1; return Math.min(Math.max(n, 1), 3); }
      function item(r) { return r.closest(".form-radio-item") || r.parentElement; }
      function sync() {
        var n = count();
        radios.forEach(function (r, i) {
          var it = item(r), show = (i === n - 1);
          it.style.display = show ? "" : "none";
          var nx = it.nextElementSibling; if (nx && nx.classList.contains("clearfix")) nx.style.display = show ? "" : "none";
          var sp = it.querySelector("label span") || it.querySelector("label");
          if (sp && sp.textContent !== "One-time payment") sp.textContent = "One-time payment";
        });
        var sel = radios.filter(function (r) { return r.checked; })[0];
        if (sel && sel !== radios[n - 1]) {
          radios[n - 1].click();
        }
      }
      dd.addEventListener("change", sync);
      if (window.jQuery) { try { jQuery(dd).on("change", sync); } catch (e) {} }
      sync();
      setTimeout(sync, 800);
    } catch (e) {}
  });
})();

/* ===== v7.8 Dec 17 2026: Google Ads conversion events (AW-18640029659). Berel approved Dec 17. =====
   The global site tag is in the ChabadOne Custom Header Code. This block only reports conversions:
   - Form conversions fire on the thank-you page: a valid submit (the form's own validation did not cancel it)
     stores the conversion for this tab; the next page fires it only if that form is no longer shown.
     If the form comes back (for example after an error), nothing is sent.
   - Newsletter sign-up (header Subscribe box and homepage "Join our mailing list") is sent by AJAX, so it
     fires when the "Thank you for subscribing." message appears. The Subscribe page fires on valid submit.
   - tel: / mailto: clicks and Google Maps / Apple Maps / directions link clicks fire right away (beacon).
   Nothing here cancels, delays or changes any submit or click. */
(function () {
  "use strict";
  try {
    var AW = "AW-18640029659";
    var L = {
      hs: "ojR8CJPqqc4dENuPobhF",
      event: "LutLCJbqqc4dENuPobhF",
      contact: "WQeWCJnqqc4dENuPobhF",
      newsletter: "hs1TCJzqqc4dENuPobhF",
      donate: "f49yCJ_qqc4dENuPobhF",
      call: "khIgCKLqqc4dENuPobhF",
      directions: "g617CKXqqc4dENuPobhF"
    };
    /* v8.4.4 Dec 21 2026: removed 5142290, 5142293, 7420066, 7762056 (now tracked on ChabadOne thank-you pages directly). */
    var FORMS = {
      "7744083": "event", "7739495": "event", "4764058": "event", "7420261": "event", "7449138": "event",
      "7625464": "event", "6956217": "event", "7417973": "event", "7417970": "event",
      "5685219": "event", "5685213": "event", "6195991": "event",
      "7420045": "contact", "7420054": "contact", "7420078": "contact", "7420087": "contact", "7420026": "contact", "7419823": "contact"
    };
    var KEY = "jscAdsPending";
    var MAX_AGE = 2 * 60 * 60 * 1000;

    function send(label) {
      try {
        if (typeof window.gtag !== "function") {
          window.dataLayer = window.dataLayer || [];
          window.gtag = function () { window.dataLayer.push(arguments); };
        }
        window.gtag("event", "conversion", { send_to: AW + "/" + label, transport_type: "beacon" });
      } catch (e) {}
    }
    function ss(action, value) {
      try {
        if (action === "get") return window.sessionStorage.getItem(KEY);
        if (action === "set") window.sessionStorage.setItem(KEY, value);
        if (action === "del") window.sessionStorage.removeItem(KEY);
      } catch (e) {}
      return null;
    }
    /* Identify a tracked form. Returns {kind, key} or null. key says how to recognise the same form on the next page. */
    function identify(form) {
      if (!form || !form.tagName || form.tagName !== "FORM") return null;
      if (form.id === "js-donate-form") return { kind: "donate", key: "donate" };
      if ((form.getAttribute("name") || "") === "feedback") return { kind: "contact", key: "feedback" };
      if ((form.getAttribute("name") || "") === "subscribe" && /\/tools\/subscribe/i.test(location.pathname)) return { kind: "newsletter", key: "subscribe" };
      var fid = form.querySelector('input[name="formID"]');
      fid = fid ? String(fid.value) : "";
      if (fid && FORMS[fid]) return { kind: FORMS[fid], key: "uf:" + fid };
      return null;
    }
    function present(key) {
      if (key === "donate") return !!document.getElementById("js-donate-form");
      if (key === "feedback") return !!document.querySelector('form[name="feedback"]');
      if (key === "subscribe") return !!document.querySelector('form[name="subscribe"]');
      if (key.indexOf("uf:") === 0) {
        var id = key.slice(3);
        var f = document.querySelector('input[name="formID"][value="' + id + '"]');
        return !!(f && f.form && f.form.querySelector(".form-submit-button, button[type=submit], input[type=submit]"));
      }
      return false;
    }

    /* 1. Thank-you check for a conversion stored by the previous page. */
    function checkPending() {
      var raw = ss("get");
      if (!raw) return;
      ss("del");
      var p;
      try { p = JSON.parse(raw); } catch (e) { return; }
      if (!p || !p.label || !p.key || !p.t || Date.now() - p.t > MAX_AGE) return;
      if (present(p.key)) return; /* the form is shown again: not a completed submission */
      send(p.label);
    }

    /* 2. Valid submits. Bubble phase on document: a form whose validation cancelled the submit
          (Event.stop / return false) either never reaches here or has defaultPrevented set. */
    document.addEventListener("submit", function (e) {
      try {
        var form = e.target;
        var info = identify(form);
        if (!info) return;
        if (e.defaultPrevented) return;
        if (form.getAttribute("target") === "hidden_submit") return; /* userform background save, not a submission */
        if (info.kind === "newsletter" && info.key === "subscribe") { send(L.newsletter); return; }
        ss("set", JSON.stringify({ label: L[info.kind], key: info.key, t: Date.now() }));
      } catch (err) {}
    }, false);

    /* 3. Newsletter AJAX boxes: fire when the thank-you message shows. */
    var newsSent = [];
    function watchNewsletter() {
      if (!window.MutationObserver) return;
      var boxes = [].slice.call(document.querySelectorAll('[id$="ResponseContainer"], #response'));
      boxes.forEach(function (box) {
        if (box.getAttribute("data-jsc-ads")) return;
        box.setAttribute("data-jsc-ads", "1");
        var check = function () {
          if (/thank you for subscribing/i.test(box.textContent || "") && newsSent.indexOf(box) < 0) {
            newsSent.push(box);
            send(L.newsletter);
          }
        };
        new MutationObserver(check).observe(box, { childList: true, subtree: true, characterData: true, attributes: true });
      });
    }

    /* 4. Tap to call / email, and directions links. */
    document.addEventListener("click", function (e) {
      try {
        var t = e.target;
        var a = t && t.closest ? t.closest("a[href]") : null;
        if (!a) return;
        var href = (a.getAttribute("href") || "").trim();
        if (/^(tel|mailto):/i.test(href)) { send(L.call); return; }
        if (/^(https?:)?\/\/([^\/]*\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.apple\.com)\b/i.test(href) ||
            /^(geo:|maps:)/i.test(href) || /[?&](daddr|destination)=/i.test(href)) {
          send(L.directions);
        }
      } catch (err) {}
    }, true);

    function start() { checkPending(); watchNewsletter(); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  } catch (e) {}
})();


/* ===== v8.0 Dec 17 2026: standardized professional form design on every ChabadOne registration/payment form,
   universal "Billing address same as above", type-ahead address suggestions (Photon), Hebrew School monthly tuition note.
   Berel, Dec 17 2026 (t825u): same Chai Club-style look on every form, "same as above" on every billing section, and address
   suggestions while typing. Visual/UX only: no form fields, conditions, names, CRM sync or payment processing are changed. ===== */
(function () {
  "use strict";
  var PILOT_FORMS = ["7036008", "7762056"]; /* header pilot v1.1 already adds the checkbox on these two */
  var HS_NOTE = "Monthly tuition payments will be set up by our office after registration.";
  var HS_NOTE_FORMS = { "5142293": "12", "5142290": "66" };

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  function fire(el, type) { var ev; try { ev = new Event(type, { bubbles: true }); } catch (e) { ev = document.createEvent("HTMLEvents"); ev.initEvent(type, true, false); } el.dispatchEvent(ev); }
  function setVal(el, v) { if (!el) return; v = v == null ? "" : String(v); if (el.value === v) return; el.value = v; fire(el, "input"); fire(el, "change"); if (window.jQuery) { try { jQuery(el).trigger("change"); } catch (e) {} } }
  function userforms() { return [].slice.call(document.querySelectorAll("form.userform-form")); }

  /* ---------------- (1) design ---------------- */
  function decorate() {
    try {
      var forms = userforms();
      if (!forms.length) return;
      if (document.documentElement.classList.contains("jsc-cc")) return; /* Chai Club keeps its own approved design */
      document.documentElement.classList.add("jsc-fs");
      forms.forEach(function (form) {
        [].forEach.call(form.querySelectorAll("li.form-line"), function (li) {
          var inp = li.querySelector(".form-input,.form-input-wide"); if (!inp) return;
          if (inp.querySelector('input[id^="first_"]') && inp.querySelector('input[id^="last_"]')) li.classList.add("jsc-fs-name");
          if (inp.querySelector('[id$="_area"]') && inp.querySelector('[id$="_phone"]')) li.classList.add("jsc-fs-phone");
          if (inp.querySelector('[id$="_full"].mask-phone-number')) li.classList.add("jsc-fs-phone1");
          if (inp.querySelector('select[id$="_month"]') && inp.querySelector('select[id$="_day"]')) li.classList.add("jsc-fs-bday");
          if (inp.querySelector('input[autocomplete="cc-number"], input.paymentMethod')) li.classList.add("jsc-fs-payment");
          if (li.querySelector("#total_amount")) li.classList.add("jsc-fs-total");
          var rs = [].slice.call(inp.querySelectorAll(".form-radio-item"));
          if (rs.length >= 2 && rs.length <= 4 && rs.every(function (r) { return (r.textContent || "").trim().length <= 22; }) && !li.classList.contains("jsc-fs-payment")) li.classList.add("jsc-fs-inline");
        });
        /* tuition question: radio cards */
        [].forEach.call(form.querySelectorAll("li.form-line"), function (li) {
          var lab = li.querySelector(".form-label-left label, .form-label-top label");
          if (lab && /tuition|payment option/i.test(lab.textContent || "") && li.querySelector(".form-radio-item")) { li.classList.add("jsc-fs-pay"); li.classList.remove("jsc-fs-inline"); }
        });
      });
      var mark = function () { [].forEach.call(document.querySelectorAll("form.userform-form .form-radio-item"), function (it) { var r = it.querySelector("input"); it.classList.toggle("jsc-fs-on", !!(r && r.checked)); }); };
      mark();
      if (!document.documentElement.getAttribute("data-jsc-fs-mark")) { document.documentElement.setAttribute("data-jsc-fs-mark", "1"); document.addEventListener("change", mark); }

      /* Hebrew School monthly tuition note (approved in CHA-105) */
      var fid = document.querySelector('input[name="formID"]');
      var q = fid && HS_NOTE_FORMS[String(fid.value)];
      if (q && !document.getElementById("hs_monthly_note")) {
        var radios = [].slice.call(document.querySelectorAll('[name="q' + q + '_input' + q + '"]'));
        var monthly = null;
        radios.forEach(function (r) { if (/^\s*monthly/i.test(r.value || "")) monthly = r; });
        if (monthly) {
          var it = monthly.closest(".form-radio-item") || monthly.parentElement;
          var n = document.createElement("div"); n.id = "hs_monthly_note"; n.className = "jsc-fs-monthly-note hs-monthly-note"; n.textContent = HS_NOTE;
          var nx = it.nextElementSibling; (nx && nx.classList.contains("clearfix") ? nx : it).after(n);
        }
      }
    } catch (e) {}
  }

  /* ---------------- (2) Billing address same as above ---------------- */
  function labelOf(inp) {
    var li = inp.closest("li.form-line") || inp.closest("li");
    var lb = li && li.querySelector(".form-label-left label, .form-label-top label, .form-label-right label, label");
    return lb ? lb.textContent.replace(/\*/g, "").replace(/\s+/g, " ").trim() : "";
  }
  var SKIP_ADDR = /\b(work|doctor|emergency|business|office|school|employer|billing|shipping|mailing)\b/i;
  function blockOf(line1) {
    var li = line1.closest("li.form-line") || line1.closest("li") || document;
    return {
      line1: line1,
      line2: li.querySelector('input[autocomplete="address-line2"]'),
      city: li.querySelector('input[autocomplete="address-level2"], select[autocomplete="address-level2"]'),
      state: li.querySelector('input[autocomplete="address-level1"], select[autocomplete="address-level1"]'),
      postal: li.querySelector('input[autocomplete="postal-code"]'),
      country: li.querySelector('select[autocomplete="country-name"], input[autocomplete="country-name"]')
    };
  }
  function pickContact(form, billLine) {
    var lines = [].slice.call(form.querySelectorAll('input[autocomplete="address-line1"]')).filter(function (i) { return !/billing/i.test(i.getAttribute("autocomplete") || ""); });
    if (!lines.length) return null;
    var before = lines.filter(function (i) { return !billLine || (i.compareDocumentPosition(billLine) & Node.DOCUMENT_POSITION_FOLLOWING); });
    var pool = before.length ? before : lines;
    var ok = pool.filter(function (i) { return !SKIP_ADDR.test(labelOf(i)); });
    if (!ok.length) return null;
    var pref = null;
    ok.forEach(function (i) { if (!pref && /^(home |street |your )?address\b/i.test(labelOf(i))) pref = i; });
    if (!pref) ok.forEach(function (i) { if (!pref && /\b(home|street) address\b/i.test(labelOf(i))) pref = i; });
    return blockOf(pref || ok[ok.length - 1]);
  }
  function billingOf(form) {
    var line1 = form.querySelector('input[autocomplete="billing address-line1"]');
    if (!line1) return null;
    var tbl = line1.closest("table") || form;
    return {
      line1: line1,
      city: tbl.querySelector('input[autocomplete="billing address-level2"]') || form.querySelector('input[autocomplete="billing address-level2"]'),
      state: tbl.querySelector('input[autocomplete="billing address-level1"], select[autocomplete="billing address-level1"]') || form.querySelector('input[autocomplete="billing address-level1"]'),
      postal: tbl.querySelector('input[autocomplete="billing postal-code"]') || form.querySelector('input[autocomplete="billing postal-code"]'),
      country: tbl.querySelector('select[autocomplete="billing country-name"]') || form.querySelector('select[autocomplete="billing country-name"]')
    };
  }
  var billings = []; /* {cb, contact, copyAll} for autocomplete sync */
  function setupBilling(form) {
    try {
      var fidEl = form.querySelector('input[name="formID"]');
      var fid = fidEl ? String(fidEl.value) : "";
      var bill = billingOf(form);
      if (!bill) return;
      var contact = pickContact(form, bill.line1);
      if (!contact) return;
      var all = [].slice.call(form.querySelectorAll("#jsc_billing_same"));
      var cb = all[0] || null;
      for (var d = 1; d < all.length; d++) { var w = all[d].closest(".jsc-same-wrap") || all[d]; w.parentNode.removeChild(w); }
      if (!cb) {
        if (PILOT_FORMS.indexOf(fid) >= 0 && !document.getElementById("jsc_billing_same")) {
          /* pilot runs on DOMContentLoaded too; if it did not add one, fall through and add ours */
        }
        var wrap = document.createElement("span"); wrap.className = "jsc-same-wrap";
        cb = document.createElement("input"); cb.type = "checkbox"; cb.id = "jsc_billing_same";
        var lab = document.createElement("label"); lab.htmlFor = "jsc_billing_same"; lab.textContent = "Billing address same as above";
        wrap.appendChild(cb); wrap.appendChild(lab);
        var headRow = null, rows = form.querySelectorAll("tr.billing_address");
        for (var i = 0; i < rows.length; i++) { if (rows[i].querySelector("th")) { headRow = rows[i]; break; } }
        if (headRow) { wrap.style.marginTop = "6px"; (headRow.querySelector("th") || headRow).appendChild(wrap); }
        else bill.line1.parentNode.insertBefore(wrap, bill.line1);
      }
      cb.classList.remove("validate[required]");
      /* Dec 21 2026 fix: the checkbox has no name, so once ChabadOne marks the Payment question required
         (e.g. Teen Shabbaton after "Number of Teens" is chosen) it adds validate[required] to this checkbox and
         its required-checkbox check can never pass. no-validation makes ChabadOne's requireField skip it. */
      cb.classList.add("no-validation");
      if (!cb.getAttribute("data-jsc-noval")) {
        cb.setAttribute("data-jsc-noval", "1");
        try {
          new MutationObserver(function () {
            if (/validate\[/.test(cb.className)) { cb.className = cb.className.replace(/\s*validate\[[^\]]*\]/g, "").replace(/\s*form-validation-error/g, ""); cb.errored = false; }
          }).observe(cb, { attributes: true, attributeFilter: ["class"] });
        } catch (e) {}
      }
      if (cb.getAttribute("data-jsc-v80")) return;
      cb.setAttribute("data-jsc-v80", "1");
      var pilot = PILOT_FORMS.indexOf(fid) >= 0;
      var keys = ["line1", "city", "state", "postal", "country"], syncing = false;
      function cv(k) {
        if (k === "line1") { var v = contact.line1.value.trim(), v2 = contact.line2 ? contact.line2.value.trim() : ""; return v2 ? v + ", " + v2 : v; }
        var el = contact[k]; if (!el) return "";
        if (el.tagName === "SELECT") { var o = el.options[el.selectedIndex]; return o ? (o.value || "") : ""; }
        return el.value;
      }
      function copyAll() { keys.forEach(function (k) { if (bill[k]) { var v = cv(k); if (bill[k].tagName === "SELECT") setCountrySel(bill[k], v); else setVal(bill[k], v); } }); }
      function clearAll() { keys.forEach(function (k) { if (bill[k]) setVal(bill[k], bill[k].tagName === "SELECT" ? bill[k].options[0] ? bill[k].options[0].value : "" : ""); }); }
      billings.push({ cb: cb, contact: contact, copyAll: copyAll });
      /* Pilot forms (7036008, 7762056): the header pilot adds its own checkbox next to the one saved in the form and
         wires only its own. v8.0 removes the duplicate above and wires the remaining checkbox itself. To avoid two
         handlers fighting (pilot clears on untick), the checkbox is swapped for a clean clone, which drops old listeners. */
      if (pilot) { var clone = cb.cloneNode(true); cb.parentNode.replaceChild(clone, cb); cb = clone; billings[billings.length - 1].cb = cb; }
      cb.addEventListener("change", function () { syncing = true; if (cb.checked) copyAll(); else clearAll(); syncing = false; });
      ["line1", "line2", "city", "state", "postal", "country"].forEach(function (k) {
        var el = contact[k]; if (!el) return;
        ["input", "change"].forEach(function (t) { el.addEventListener(t, function () { if (cb.checked && !syncing) { syncing = true; copyAll(); syncing = false; } }); });
      });
      keys.forEach(function (k) {
        var el = bill[k]; if (!el) return;
        ["input", "change"].forEach(function (t) { el.addEventListener(t, function (e) { if (cb.checked && !syncing && e.isTrusted) cb.checked = false; }); });
      });
    } catch (e) {}
  }
  function setCountrySel(sel, name) {
    if (!sel || !name) return;
    var opts = sel.options, n = String(name).toLowerCase(), alias = { "usa": "united states", "us": "united states", "united states of america": "united states" };
    n = alias[n] || n;
    for (var i = 0; i < opts.length; i++) { if (opts[i].value.toLowerCase() === n || opts[i].text.toLowerCase() === n) { setVal(sel, opts[i].value); return; } }
    if (n === "united states") { for (var j = 0; j < opts.length; j++) { var v = opts[j].value.toLowerCase(), tx = opts[j].text.toLowerCase(); if (v === "us" || v === "usa" || tx === "usa" || tx === "us") { setVal(sel, opts[j].value); return; } } }
  }

  /* ---------------- (3) type-ahead address suggestions (Photon / OpenStreetMap) ---------------- */
  var PHOTON = "https://photon.komoot.io/api/";
  var NH = { lat: 43.13, lon: -70.92 };
  var STATES = { "alabama":"AL","alaska":"AK","arizona":"AZ","arkansas":"AR","california":"CA","colorado":"CO","connecticut":"CT","delaware":"DE","district of columbia":"DC","florida":"FL","georgia":"GA","hawaii":"HI","idaho":"ID","illinois":"IL","indiana":"IN","iowa":"IA","kansas":"KS","kentucky":"KY","louisiana":"LA","maine":"ME","maryland":"MD","massachusetts":"MA","michigan":"MI","minnesota":"MN","mississippi":"MS","missouri":"MO","montana":"MT","nebraska":"NE","nevada":"NV","new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY","north carolina":"NC","north dakota":"ND","ohio":"OH","oklahoma":"OK","oregon":"OR","pennsylvania":"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD","tennessee":"TN","texas":"TX","utah":"UT","vermont":"VT","virginia":"VA","washington":"WA","west virginia":"WV","wisconsin":"WI","wyoming":"WY","puerto rico":"PR" };
  var list = null, active = null, activeItems = [], activeIdx = -1, seq = 0;
  function getList() {
    if (list) return list;
    list = document.createElement("ul"); list.className = "jsc-ac-list"; list.id = "jsc_ac_list"; list.hidden = true;
    list.setAttribute("role", "listbox");
    document.body.appendChild(list);
    document.addEventListener("mousedown", function (e) { if (list && !list.hidden && e.target !== active && !list.contains(e.target)) hide(); });
    window.addEventListener("resize", function () { if (active && list && !list.hidden) place(active); });
    window.addEventListener("scroll", function () { if (active && list && !list.hidden) place(active); }, true);
    return list;
  }
  function place(input) {
    var r = input.getBoundingClientRect();
    list.style.left = (r.left + window.pageXOffset) + "px";
    list.style.top = (r.bottom + window.pageYOffset) + "px";
    list.style.width = Math.max(r.width, 240) + "px";
  }
  function hide() { if (list) list.hidden = true; activeIdx = -1; if (active) active.setAttribute("aria-expanded", "false"); }
  function streetOf(p) {
    var st = p.street || ((p.osm_key === "highway" || p.type === "street") ? p.name : "");
    if (p.housenumber && st) return p.housenumber + " " + st;
    return st || "";
  }
  function cityOf(p) { return p.city || p.town || p.village || p.district || p.county || ""; }
  function stateOf(p) { var s = p.state || ""; if ((p.countrycode || "") === "US") { var ab = STATES[s.toLowerCase()]; if (ab) return ab; } return s; }
  function normalize(features) {
    var seen = {}, out = [];
    (features || []).forEach(function (f) {
      var p = f.properties || {};
      if (p.countrycode && p.countrycode !== "US") return;
      var street = streetOf(p); if (!street) return;
      var o = { street: street, city: cityOf(p), state: stateOf(p), postal: p.postcode || "", country: p.country || "United States", cc: p.countrycode || "US", name: p.name && p.name !== street ? p.name : "" };
      var key = [o.street, o.city, o.state, o.postal].join("|").toLowerCase();
      if (seen[key]) return; seen[key] = 1; out.push(o);
    });
    out.sort(function (a, b) { return (b.state === "NH") - (a.state === "NH"); });
    return out.slice(0, 6);
  }
  function render(input, items, onPick) {
    var l = getList(); active = input; activeItems = items; activeIdx = -1;
    l.innerHTML = "";
    if (!items.length) { hide(); return; }
    items.forEach(function (o, idx) {
      var li = document.createElement("li"); li.className = "jsc-ac-item"; li.setAttribute("role", "option"); li.id = "jsc_ac_opt_" + idx;
      var m = document.createElement("span"); m.className = "jsc-ac-main"; m.textContent = o.street;
      var s = document.createElement("span"); s.className = "jsc-ac-sub"; s.textContent = [o.city, o.state].filter(Boolean).join(", ") + (o.postal ? " " + o.postal : "");
      li.appendChild(m); li.appendChild(s);
      li.addEventListener("mousedown", function (e) { e.preventDefault(); onPick(o); });
      li.addEventListener("touchend", function (e) { e.preventDefault(); onPick(o); });
      l.appendChild(li);
    });
    var note = document.createElement("li"); note.className = "jsc-ac-note"; note.textContent = "Address suggestions"; note.setAttribute("aria-hidden", "true"); l.appendChild(note);
    place(input); l.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  function highlight(i) {
    var els = list.querySelectorAll(".jsc-ac-item");
    for (var k = 0; k < els.length; k++) els[k].classList.toggle("jsc-ac-active", k === i);
    activeIdx = i;
    if (active) active.setAttribute("aria-activedescendant", i >= 0 ? "jsc_ac_opt_" + i : "");
  }
  function lookup(q, cb) {
    var my = ++seq;
    var url = PHOTON + "?q=" + encodeURIComponent(q) + "&limit=10&lang=en&lat=" + NH.lat + "&lon=" + NH.lon;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 4000) : null;
    fetch(url, ctrl ? { signal: ctrl.signal, credentials: "omit" } : { credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error("photon " + r.status);
      return r.json();
    }).then(function (d) {
      if (timer) clearTimeout(timer);
      if (my !== seq) return;
      cb(normalize(d && d.features));
    }).catch(function () { if (timer) clearTimeout(timer); if (my === seq) hide(); });
  }
  function attachAC(input, target) {
    if (!input || input.getAttribute("data-jsc-ac")) return;
    input.setAttribute("data-jsc-ac", "1");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    var t = null, picked = false;
    function choose(o) {
      picked = true;
      setVal(target.line1, o.street);
      if (target.city && o.city) setVal(target.city, o.city);
      if (target.state && o.state) setVal(target.state, o.state);
      if (target.postal) setVal(target.postal, o.postal || "");
      if (target.country && o.country) { if (target.country.tagName === "SELECT") setCountrySel(target.country, o.cc === "US" ? "United States" : o.country); else setVal(target.country, o.country); }
      billings.forEach(function (b) { if (b.cb.checked && (b.contact.line1 === target.line1)) b.copyAll(); });
      hide();
    }
    input.addEventListener("input", function (e) {
      if (e && e.isTrusted === false) return;
      clearTimeout(t);
      var q = input.value.trim();
      if (q.length < 3) { hide(); return; }
      t = setTimeout(function () { lookup(q, function (items) { if (document.activeElement === input) render(input, items, choose); }); }, 280);
    });
    input.addEventListener("keydown", function (e) {
      if (!list || list.hidden || active !== input) return;
      var n = activeItems.length;
      if (e.key === "ArrowDown") { e.preventDefault(); highlight((activeIdx + 1) % n); }
      else if (e.key === "ArrowUp") { e.preventDefault(); highlight((activeIdx - 1 + n) % n); }
      else if (e.key === "Enter") { if (activeIdx >= 0) { e.preventDefault(); e.stopPropagation(); choose(activeItems[activeIdx]); } else hide(); }
      else if (e.key === "Escape") { hide(); }
      else if (e.key === "Tab") { hide(); }
    });
    input.addEventListener("blur", function () { setTimeout(function () { if (active === input) hide(); }, 150); });
  }
  function setupAC() {
    try {
      userforms().forEach(function (form) {
        [].forEach.call(form.querySelectorAll('input[autocomplete$="address-line1"], input[data-jsc-ac]'), function (line1) {
          var ac = line1.getAttribute("autocomplete") || "";
          if (/billing/i.test(ac)) {
            var tbl = line1.closest("table") || form;
            attachAC(line1, { line1: line1,
              city: tbl.querySelector('input[autocomplete="billing address-level2"]'),
              state: tbl.querySelector('input[autocomplete="billing address-level1"]'),
              postal: tbl.querySelector('input[autocomplete="billing postal-code"]'),
              country: tbl.querySelector('select[autocomplete="billing country-name"]') });
          } else {
            attachAC(line1, blockOf(line1));
          }
        });
      });
      var dform = document.getElementById("js-donate-form");
      if (dform) {
        var a = dform.querySelector("#address, input[name=x_address]");
        if (a) attachAC(a, { line1: a, city: dform.querySelector("#city"), state: dform.querySelector("#state"), postal: dform.querySelector("#zip"), country: dform.querySelector("#country") });
      }
    } catch (e) {}
  }

  function boot() {
    decorate();
    userforms().forEach(setupBilling);
    setupAC();
  }
  ready(boot);
  window.addEventListener("load", boot);
  setTimeout(boot, 1500);
  setTimeout(boot, 3500);
})();

/* ===== v7.9 proposal (Dec 18 2026) — CHA-113 Chai Club form page (aid 7762056), all screen sizes:
   the green banner was pulled up under the site header with a negative margin-top (snug). On some iPhones the
   pulled-up strip is not painted, which cut off the top of the banner ("Chai Club · Monthly Donors").
   Instead, close the same gap by reducing #content's top margin and keep the banner's own margin-top at 0,
   so nothing is pulled above its normal place. Desktop gets the same treatment and looks the same. Form fields, CRM sync and payment untouched. */
(function () {
  "use strict";
  try {
    var AID = "7762056";
    if (!(location.pathname.indexOf("/aid/" + AID + "/") > -1 || document.querySelector('form[name="form_' + AID + '"]') || /\/chaiclub\/?$/i.test(location.pathname))) return;

    function headerBottom() {
      var hb = 0, all = document.querySelectorAll("body *"), vw = window.innerWidth;
      for (var i = 0; i < all.length; i++) { var cs = getComputedStyle(all[i]); if (cs.position !== "fixed" && cs.position !== "sticky") continue; var r = all[i].getBoundingClientRect(); if (r.top <= 1 && r.width > vw * 0.8 && r.height < 260 && r.bottom > hb) hb = r.bottom; }
      return hb;
    }
    function fix() {
      var st = document.getElementById("jcc-stage"), c = document.getElementById("content");
      if (!st || !c) return;
      var sy = window.scrollY || window.pageYOffset || 0;
      var mt = parseFloat(getComputedStyle(st).marginTop) || 0;
      if (mt !== 0) st.style.marginTop = "0px";
      if (sy > 0) return; /* measure only at the top of the page */
      var hb = headerBottom();
      var delta = st.getBoundingClientRect().top - hb; /* >0: gap under header, <0: banner tucked under header */
      if (Math.abs(delta) > 0.5 && Math.abs(delta) < 400) {
        var cm = parseFloat(getComputedStyle(c).marginTop) || 0;
        c.style.setProperty("margin-top", (Math.round((cm - delta) * 100) / 100) + "px", "important");
      }
    }
    /* the header script can resize its spacer a moment after a rotation/resize; re-check a few times */
    function later() { [60, 300, 700, 1200, 2000].forEach(function (t) { setTimeout(fix, t); }); }
    [0, 250, 650, 1100, 2100, 2600, 3200].forEach(function (t) { setTimeout(fix, t); });
    window.addEventListener("load", fix);
    window.addEventListener("resize", later);
    window.addEventListener("orientationchange", later);
    try { var sp = document.getElementById("sjcc-header-spacer"); if (sp && window.MutationObserver) new MutationObserver(function () { setTimeout(fix, 30); }).observe(sp, { attributes: true, attributeFilter: ["style"] }); } catch (e2) {}
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix);
  } catch (e) {}
})();


/* ---- v8.2 (Dec 18, 2026): Jewish Women's Circle form (4764058) - past events 1-4 shown gray, "Already happened", unclickable. Approved by Berel. ---- */
(function () {
  "use strict";
  try {
    var f = document.querySelector('form.userform-form input[name="formID"]');
    var isJWC = (f && String(f.value) === "4764058") || /aid\/4764058\//.test(location.pathname);
    if (!isJWC) return;
    if (document.getElementById("jwc-past-css")) return;
    var st = document.createElement("style"); st.id = "jwc-past-css";
    st.textContent = '\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past, html.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor{\n  background:#e9ebe9 !important; cursor:not-allowed !important;\n  \n  box-sizing:border-box !important;\n}\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past{\n  border-radius:12px 12px 0 0 !important; margin:10px 0 0 !important; padding-top:12px !important; padding-bottom:6px !important; margin-left:-14px !important; margin-right:-14px !important; padding-left:14px !important; padding-right:14px !important;\n}\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor{\n  border-radius:0 0 12px 12px !important; margin:0 0 18px !important; padding-top:2px !important; padding-bottom:12px !important; margin-left:-14px !important; margin-right:-14px !important; padding-left:14px !important; padding-right:14px !important;\n}\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past .form-label-left label,\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor .form-label-left label,\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past .form-sub-label,\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor .form-radio-item label,\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor .form-radio-item label span{ color:#8b918e !important; }\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past select.form-dropdown{\n  background-color:#dfe2df !important; border-color:#cfd3cf !important; color:#8b918e !important; cursor:not-allowed !important; pointer-events:none !important; opacity:1 !important;\n}\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor .form-radio-item,\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor .form-radio-item label{\n  background:#e3e5e3 !important; border-color:#d2d6d2 !important; cursor:not-allowed !important; pointer-events:none !important;\n}\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past-sponsor input.form-radio{ pointer-events:none !important; cursor:not-allowed !important; }\nhtml.jsc-fs body form.userform-form li.form-line.jwc-past .jwc-past-badge{\n  display:inline-block; margin-left:8px; padding:2px 9px; border-radius:999px; background:#cfd3cf; color:#565c59 !important;\n  font-size:12px; font-weight:600; line-height:1.5; letter-spacing:.2px; vertical-align:middle; white-space:nowrap;\n}\n';
    (document.head || document.documentElement).appendChild(st);

  var EVENTS=["56", "35", "57", "58"], SPONSORS=["32", "42", "45", "48"];
  function lock(li){
    li.querySelectorAll('select, input').forEach(function(el){
      if (el.tagName==='SELECT'){ el.selectedIndex=0; el.value=''; }
      else if (el.type==='radio'||el.type==='checkbox'){ el.checked=false; }
      el.disabled=true; el.setAttribute('aria-disabled','true'); el.tabIndex=-1;
    });
  }
  function block(e){ var li=e.target.closest && e.target.closest('li.jwc-past, li.jwc-past-sponsor'); if(li){ e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); } }
  ['mousedown','click','touchstart','keydown','change','input','focus'].forEach(function(t){ document.addEventListener(t, block, true); });
  function apply(){
    EVENTS.forEach(function(q){
      var li=document.getElementById('id_'+q); if(!li||li.classList.contains('jwc-past')) return;
      li.classList.add('jwc-past'); li.setAttribute('aria-disabled','true');
      var lab=li.querySelector('.form-label-left > label'); 
      if(lab && !lab.querySelector('.jwc-past-badge')){ var b=document.createElement('span'); b.className='jwc-past-badge'; b.textContent='Already happened'; lab.appendChild(b); }
      lock(li);
    });
    SPONSORS.forEach(function(q){
      var li=document.getElementById('id_'+q); if(!li||li.classList.contains('jwc-past-sponsor')) return;
      li.classList.add('jwc-past-sponsor'); li.setAttribute('aria-disabled','true');
      lock(li);
    });
  }
  function recalc(){ try{ if(window.jQuery){ jQuery('.form-dropdown, .form-radio').first().trigger('change'); } }catch(e){} }
  function start(){ apply(); setTimeout(apply,1500); setTimeout(apply,4000); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start); else start();

  } catch (e) {}
})();

/* === v8.5 About Us Section Redesign === */
/* About Us redesign: Contact Us styling hook (standalone IIFE, appended to site.js).
   Path regex fixed from "\/\/tools" (never matched location.pathname) to "(^|\/)tools".
   Adds the class "aur-contact" to <body> on the built-in Contact Us page (/tools/feedback.asp)
   so the scoped rules in about-redesign.css apply.
   It does NOT touch the form, its inputs, validation, reCAPTCHA, submit handling or the map. */
(function () {
  function markContact() {
    try {
      var path = (location.pathname || "").toLowerCase();
      var isContact = /(^|\/)tools\/feedback(_cdo)?(\.asp|\.aspx|\/|$)/.test(path) || !!document.querySelector('form[name="feedback"]');
      if (isContact && document.body) document.body.classList.add("aur-contact");
    } catch (e) {}
  }
  if (document.body) markContact();
  else document.addEventListener("DOMContentLoaded", markContact);
})();

/* v8.5 FAQ accordion fallback. The FAQ (4133024) uses native <details>/<summary>, which work in
   every current browser, and without support the answers simply stay visible. Only if a browser
   reports no <details> support at all, this opens every question so no answer can be hidden. */
(function () {
  function faqFallback() {
    try {
      if ("open" in document.createElement("details")) return;
      var qs = document.querySelectorAll(".aur-faq details.aur-q");
      for (var i = 0; i < qs.length; i++) qs[i].setAttribute("open", "");
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", faqFallback);
  else faqFallback();
})();

/* === v8.6 Invisible SEO Enhancements === */
/* === v8.6 Behind-the-scenes SEO enhancements (Berel approved Dec 21 2026: audit items 1, 2, 3) ===
   Invisible only: nothing here changes what visitors see.
   1) Fallback <title> / <meta name="description"> by page AID. The title is only replaced when the
      current one is the generic ChabadOne default ("<Page> - Seacoast Chabad Jewish Center") or is
      doubled ("X - X - ..."); a title already customised in ChabadOne is kept. A description is only
      added when the page has none. og:title / twitter tags are not touched.
   2) Invisible JSON-LD: FAQPage on the FAQ (built from the live <details>/<summary> Q&As),
      EducationalOrganization on the Schnur Family Hebrew School (5919486), ContactPage on Contact Us,
      and a BreadcrumbList with full https URLs (ChabadOne's own, which uses relative @ids, is replaced
      in place so there is never a second, conflicting breadcrumb).
   3) alt text for the site logo, the homepage hero tiles and images that have no alt attribute;
      http:// links to jewishseacoast.com (and the Contact map links) upgraded to https://;
      a visually hidden <h1> on the homepage when it has none; on Chai Club (7762056) the duplicate
      <h1> is demoted to <h2 role="heading" aria-level="2"> (the hidden ChabadOne page title when the
      visible hero heading is present, so the styled hero <h1> keeps its look).
   Never touches: robots/noindex tags, canonical links, or the item-4 pages (old Hebrew School 5561554,
   Tourist Info 4195167, old Chai Club 4249917, the Donate pages, past Chanukah pages).
   Standalone IIFE, ES5 syntax, safe to append to site.js. */
(function () {
  "use strict";
  if (window.__jscSeoV86) return;
  window.__jscSeoV86 = true;

  var ORIGIN = "https://www.jewishseacoast.com";
  var BRAND = "Seacoast Chabad Jewish Center";
  var SYNAGOGUE_ID = ORIGIN + "/#synagogue";
  var MARK = "data-jsc-seo";

  /* Pages excluded by audit item 4: left exactly as they are. */
  var EXCLUDED = {
    "5561554": 1, "4195167": 1, "4249917": 1,
    "4970020": 1, "4238509": 1, "4249853": 1, "5142296": 1,
    "5685219": 1, "6195991": 1, "6166855": 1, "5685213": 1, "7616073": 1, "7637105": 1,
    "5685188": 1, "7591341": 1
  };

  /* Fallback titles / descriptions (same text as chabadone-page-meta.json). */
  var META = {
    "4199141": { title: "Jewish Community Programs \u2013 Seacoast NH | Seacoast Chabad",
      description: "Programs and activities for all ages at Seacoast Chabad Jewish Center in Newington, NH: Hebrew School, Jewish Women's Circle, YJP, C-Teens, Mommy & Me and more." },
    "7419777": { title: "Shabbat Services in Seacoast NH | Seacoast Chabad Jewish Center",
      description: "Join warm, welcoming Shabbat services every Saturday at 10:30 AM, followed by Kiddush, at Seacoast Chabad Jewish Center in Newington, NH. Everyone is welcome." },
    "5587445": { title: "Shabbat & Prayer Times \u2013 Newington, NH Seacoast | Seacoast Chabad",
      description: "Shabbat morning service at 10:30 AM, followed by Kiddush, at Seacoast Chabad Jewish Center, 2299 Woodbury Ave, Newington, NH. Call 603-584-4111 about Kiddush." },
    "4869140": { title: "Sponsor a Shabbat Kiddush \u2013 Seacoast NH | Seacoast Chabad",
      description: "Sponsor a Shabbat Kiddush at Seacoast Chabad Jewish Center in Newington, NH, in honor or in memory of a loved one or special occasion, at the level you choose." },
    "5919486": { title: "Hebrew School in Seacoast NH | Schnur Family Hebrew School",
      description: "Schnur Family Hebrew School of the Arts: Sunday Hebrew school for ages 3\u201313, 10 AM\u201312 PM, in Newington, NH, serving Seacoast families. Register for 2026\u20132027." },
    "5142215": { title: "About the Hebrew School \u2013 Schnur Family Hebrew School of the Arts",
      description: "Meet the Schnur Family Hebrew School of the Arts in Newington, NH, and read a welcome from Rochy Slavaticki, Hebrew School of the Arts Director." },
    "7419772": { title: "Young Jewish Professionals (YJP) \u2013 Seacoast NH | Seacoast Chabad",
      description: "Young Jewish Professionals (YJP) of the Seacoast: social, cultural and holiday events for Jewish adults in their 20s and 30s across Seacoast New Hampshire." },
    "7419750": { title: "Jewish Women's Circle \u2013 Seacoast NH | Seacoast Chabad",
      description: "The Jewish Women's Circle meets monthly on Thursdays at 6 PM for Jewish learning and hands-on art projects at Seacoast Chabad Jewish Center in Newington, NH." },
    "4764058": { title: "JWC Events & Registration \u2013 Jewish Women's Circle, Seacoast NH",
      description: "Register for upcoming Jewish Women's Circle events at Seacoast Chabad Jewish Center in Newington, NH: monthly Thursday evening gatherings with learning and art." },
    "4195324": { title: "Jewish Holiday Celebrations \u2013 Seacoast NH | Seacoast Chabad",
      description: "Celebrate Jewish holidays with Seacoast Chabad in Newington, NH: High Holiday services, Sukkah parties, Chanukah menorah lighting, Purim and the Passover Seder." },
    "7655759": { title: "Visiting the Seacoast NH? Kosher Food & Shabbat | Seacoast Chabad",
      description: "Visiting New Hampshire's Seacoast? Find kosher food, Shabbat services, nearby lodging and answers for visitors at Seacoast Chabad Jewish Center in Newington." },
    "contact": { title: "Contact Us \u2013 Seacoast Chabad Jewish Center, Newington NH",
      description: "Contact Seacoast Chabad Jewish Center, 2299 Woodbury Avenue Suite 5, Newington, NH 03801. Call 603-584-4111 or send us a message and we will be glad to help." },
    "4127210": { title: "About Us \u2013 Jewish Community in Seacoast NH | Seacoast Chabad",
      description: "Seacoast Chabad Jewish Center is a home for Jewish celebration and education for the Seacoast NH community and local students. A place for all Jews, no labels." },
    "4133024": { title: "FAQ \u2013 Chabad & Jewish Life in Seacoast NH | Seacoast Chabad",
      description: "Answers to common questions about Chabad and Jewish life in Seacoast New Hampshire, including how many Jewish people live on the Seacoast. Everyone is welcome." },
    "7420016": { title: "Jewish Life Services \u2013 Seacoast NH | Seacoast Chabad",
      description: "Services from Seacoast Chabad Jewish Center in Newington, NH: bris, weddings, funeral and mourning support, hospital visits, welcome baby, kosher certification." },
    "4133013": { title: "Rabbi Berel & Rochy Slavaticki \u2013 Seacoast Chabad NH",
      description: "Meet Rabbi Berel and Rochy Slavaticki, who moved to New Hampshire in March 2018 to establish the Seacoast Chabad Jewish Center in Newington, NH." },
    "4133020": { title: "About Chabad-Lubavitch | Seacoast Chabad Jewish Center",
      description: "Learn about Chabad-Lubavitch: its philosophy, the Chabad movement and its organization, and how Chabad serves every Jew with love, wherever he or she may be." },
    "4127212": { title: "Chabad at UNH \u2013 Jewish Student Life in Durham, NH",
      description: "Welcome to Chabad at the University of New Hampshire! A warm, non-judgmental home for Jewish students, with programs and Friday night Shabbat dinners." },
    "7762056": { title: "Chai Club \u2013 Monthly Giving | Seacoast Chabad Jewish Center",
      description: "Become a Chai Club monthly partner and strengthen Jewish life on the Seacoast every day. Monthly gifts support programs, holidays and care for our community." },
    "7420024": { title: "New to the Seacoast Jewish Community? | Seacoast Chabad NH",
      description: "New to the Seacoast of New Hampshire? Seacoast Chabad Jewish Center would love to welcome you with a special welcome gift and help you connect with Jewish life." },
    "7418209": { title: "Upcoming Jewish Events \u2013 Seacoast NH | Seacoast Chabad",
      description: "See upcoming events at Seacoast Chabad Jewish Center in Newington, NH: classes, Shabbat and holiday programs, young professional events and family activities." }
  };

  var SHORT_PATHS = { "/chaiclub": "7762056", "/jwc": "4764058" };

  function qsa(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

  function canonical() {
    var l = document.querySelector('link[rel="canonical"]');
    return l ? (l.getAttribute("href") || "") : "";
  }

  function isContact() {
    var p = (location.pathname || "").toLowerCase();
    return /(^|\/)tools\/feedback(_cdo)?(\.asp|\.aspx|\/|$)/.test(p) || !!document.querySelector('form[name="feedback"]');
  }

  function isHome() {
    var b = document.body;
    if (!b || !b.classList.contains("home")) return false;
    var p = (location.pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
    if (!(p === "/" || p === "/index.htm" || p === "/default.htm" || p === "/default.asp" || p === "/index.asp")) return false;
    return !/page not found/i.test(document.title || "");
  }

  /* The page's own AID: canonical first, then the path, then the last scope-aid (ancestors come first). */
  function pageAid() {
    if (isContact()) return "contact";
    var m = /\/aid\/(\d+)/i.exec(canonical());
    if (m) return m[1];
    var path = location.pathname || "";
    m = /\/aid\/(\d+)/i.exec(path) || /^\/(\d{5,})\/?$/.exec(path);
    if (m) return m[1];
    var sp = SHORT_PATHS[path.toLowerCase().replace(/\/+$/, "")];
    if (sp) return sp;
    m = /[?&]aid=(\d+)/i.exec(location.search || "");
    if (m) return m[1];
    var sc = qsa('meta[name="scope-aid"]');
    if (sc.length) return sc[sc.length - 1].getAttribute("content") || "";
    return "";
  }

  function pageUrl(aid) {
    var c = canonical();
    if (/^https?:\/\/(www\.)?jewishseacoast\.com\//i.test(c)) return absolutize(c);
    if (aid === "contact") return ORIGIN + "/tools/feedback.asp";
    return ORIGIN + (location.pathname || "/");
  }

  function absolutize(u) {
    u = String(u || "").trim();
    if (!u) return u;
    if (/^https?:\/\//i.test(u)) return u.replace(/^http:\/\//i, "https://").replace(/^https:\/\/jewishseacoast\.com/i, ORIGIN);
    if (/^\/\//.test(u)) return "https:" + u;
    if (u.charAt(0) === "/") return ORIGIN + u;
    return ORIGIN + "/" + u;
  }

  function addJsonLd(kind, data) {
    if (document.querySelector('script[' + MARK + '="' + kind + '"]')) return;
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.setAttribute(MARK, kind);
    s.text = JSON.stringify(data);
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------- 1) title / meta description fallback ---------- */
  function isDoubled(t) {
    var parts = t.split(" - ").map(clean);
    for (var i = 1; i < parts.length; i++) {
      if (parts[i] && parts[i].toLowerCase() === parts[i - 1].toLowerCase()) return true;
    }
    return false;
  }

  function applyMeta(aid) {
    var m = META[aid];
    if (!m) return;
    var t = clean(document.title);
    var suffix = " - " + BRAND;
    var generic = t.length > suffix.length && t.slice(-suffix.length) === suffix;
    if (m.title && t !== m.title && (isDoubled(t) || generic || !t)) document.title = m.title;

    if (!m.description) return;
    var d = document.querySelector('meta[name="description"]');
    if (d && clean(d.getAttribute("content"))) return;
    if (!d) {
      d = document.createElement("meta");
      d.setAttribute("name", "description");
      (document.head || document.documentElement).appendChild(d);
    }
    d.setAttribute("content", m.description);
  }

  /* ---------- 2) JSON-LD ---------- */
  function faqPage(aid) {
    var out = [], seen = {};
    qsa("details").forEach(function (det) {
      var sum = det.querySelector("summary");
      if (!sum) return;
      var qEl = sum.querySelector(".aur-qt");
      var q;
      if (qEl) q = clean(qEl.textContent);
      else {
        var c = sum.cloneNode(true);
        qsa('.aur-num,[aria-hidden="true"]', c).forEach(function (n) { n.parentNode.removeChild(n); });
        q = clean(c.textContent).replace(/^\d+\s*[.):]?\s*/, "");
      }
      var aEl = det.querySelector(".aur-a");
      var parts = [];
      if (aEl) parts.push(clean(aEl.textContent));
      else [].forEach.call(det.children, function (ch) { if (ch !== sum) parts.push(clean(ch.textContent)); });
      var a = clean(parts.join(" "));
      if (!q || !a || seen[q]) return;
      seen[q] = 1;
      out.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
    });
    if (out.length < 2) return;
    addJsonLd("faq", { "@context": "https://schema.org", "@type": "FAQPage", url: pageUrl(aid), mainEntity: out });
  }

  function hebrewSchool(aid) {
    var url = pageUrl(aid).split("#")[0];
    addJsonLd("hebrewschool", {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "@id": url + "#hebrewschool",
      name: "Schnur Family Hebrew School of the Arts",
      alternateName: "The Schnur Family Hebrew School of the Arts",
      url: url,
      description: "Sunday Hebrew school for ages 3\u201313, 10:00 AM\u201312:00 PM, at Seacoast Chabad Jewish Center in Newington, NH, serving families across Seacoast New Hampshire.",
      parentOrganization: { "@id": SYNAGOGUE_ID },
      telephone: "+1-603-584-4111",
      address: { "@type": "PostalAddress", streetAddress: "2299 Woodbury Avenue Suite 5", addressLocality: "Newington", addressRegion: "NH", postalCode: "03801", addressCountry: "US" },
      areaServed: { "@type": "Place", name: "Seacoast New Hampshire" }
    });
  }

  function contactPage() {
    addJsonLd("contact", {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "@id": ORIGIN + "/tools/feedback.asp#contact",
      name: "Contact Us",
      url: ORIGIN + "/tools/feedback.asp",
      about: { "@id": SYNAGOGUE_ID },
      mainEntity: {
        "@type": "Organization",
        "@id": SYNAGOGUE_ID,
        name: BRAND,
        telephone: "+1-603-584-4111",
        email: "office@jewishseacoast.com",
        address: { "@type": "PostalAddress", streetAddress: "2299 Woodbury Avenue Suite 5", addressLocality: "Newington", addressRegion: "NH", postalCode: "03801", addressCountry: "US" }
      }
    });
  }

  function crumbUrl(u, isLast, aid) {
    var abs = absolutize(u);
    var m = /\/article\.asp\?aid=(\d+)/i.exec(abs);
    if (m) {
      var c = canonical();
      if (isLast && aid && m[1] === String(aid) && /\/aid\//.test(c)) return absolutize(c);
      return ORIGIN + "/" + m[1];
    }
    return abs;
  }

  function breadcrumbs(aid) {
    var existing = null, data = null;
    qsa('script[type="application/ld+json"]').forEach(function (s) {
      if (existing || s.getAttribute(MARK)) return;
      try {
        var j = JSON.parse(s.textContent || "");
        if (j && j["@type"] === "BreadcrumbList" && j.itemListElement && j.itemListElement.length) { existing = s; data = j; }
      } catch (e) {}
    });

    var list = [];
    if (data) {
      var els = data.itemListElement;
      els.forEach(function (li, i) {
        var it = li.item;
        var url = typeof it === "string" ? it : (it && (it["@id"] || it.url)) || li.url || "";
        var name = clean(li.name || (it && typeof it === "object" && it.name) || "");
        if (!url || !name) return;
        list.push({ "@type": "ListItem", position: list.length + 1, name: name, item: crumbUrl(url, i === els.length - 1, aid) });
      });
    } else {
      qsa(".breadcrumbs a").forEach(function (a) {
        var name = clean(a.textContent), href = a.getAttribute("href");
        if (name && href) list.push({ "@type": "ListItem", position: list.length + 1, name: name, item: crumbUrl(href, false, aid) });
      });
      var h1 = document.querySelector("h1.article-header__title, h1");
      var self = h1 ? clean(h1.textContent) : "";
      if (list.length && self) list.push({ "@type": "ListItem", position: list.length + 1, name: self, item: pageUrl(aid) });
    }
    if (list.length < 2) return;
    if (list[0].item !== ORIGIN + "/" && !/^home$/i.test(list[0].name)) {
      list.unshift({ "@type": "ListItem", position: 1, name: "Home", item: ORIGIN + "/" });
      list.forEach(function (li, i) { li.position = i + 1; });
    }
    var out = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list };
    if (existing) {
      existing.text = JSON.stringify(out);
      existing.setAttribute(MARK, "breadcrumb");
    } else {
      addJsonLd("breadcrumb", out);
    }
  }

  /* ---------- 3) alt text, https links, headings ---------- */
  function needsAlt(img) {
    return !img.hasAttribute("alt") || !clean(img.getAttribute("alt"));
  }
  function decorative(img) {
    var src = img.getAttribute("src") || "";
    return /spacer\.gif|counter\.php|\/icons?\/|\.gif(\?|$)/i.test(src) || img.getAttribute("aria-hidden") === "true" ||
      (img.getAttribute("width") === "1" && img.getAttribute("height") === "1");
  }
  function labelFor(img) {
    var a = img.closest ? img.closest("a") : null;
    if (a) {
      var t = clean(a.getAttribute("aria-label") || a.getAttribute("title") || a.textContent);
      if (t) return t;
    }
    var item = img.closest ? img.closest(".item") : null;
    var tt = item && item.querySelector(".title");
    if (tt && clean(tt.textContent)) return clean(tt.textContent);
    return "";
  }

  function fixAlt() {
    qsa(".site-logo-wrapper img, #header_branding img").forEach(function (img) {
      if ((/yuoK11321144/.test(img.getAttribute("src") || "") || (img.closest && img.closest(".site-logo-wrapper"))) && needsAlt(img)) {
        img.setAttribute("alt", BRAND);
      }
    });
    qsa("img.sjcc-tile-img").forEach(function (img) {
      if (!needsAlt(img)) return;
      var tile = img.closest ? img.closest(".sjcc-tile, a") : null;
      var h = tile && tile.querySelector(".sjcc-tile-title, h3, h2");
      var t = h ? clean(h.textContent) : labelFor(img);
      if (t) img.setAttribute("alt", t);
    });
    qsa("img:not([alt])").forEach(function (img) {
      if (decorative(img)) return;
      if (img.closest && img.closest(".v53-lb, .sjcc-lightbox")) return;
      var t = labelFor(img);
      if (!t && img.closest && img.closest("article, #ContentBody, .js-content")) {
        var h1 = document.querySelector("h1.article-header__title, h1");
        if (h1) t = clean(h1.textContent);
      }
      if (t) img.setAttribute("alt", t);
    });
    /* JWC pages: the one content image with an empty alt (audit 2.5). */
    qsa('img[src*="hJno13746980"]').forEach(function (img) {
      if (needsAlt(img)) img.setAttribute("alt", "Jewish Women's Circle");
    });
  }

  function fixLinks() {
    qsa("a[href]").forEach(function (a) {
      var h = a.getAttribute("href") || "";
      if (/^http:\/\/(www\.)?jewishseacoast\.com(?=[\/:?#]|$)/i.test(h)) {
        a.setAttribute("href", h.replace(/^http:\/\/(www\.)?jewishseacoast\.com/i, ORIGIN));
      } else if (/^http:\/\/maps\.google\./i.test(h)) {
        a.setAttribute("href", h.replace(/^http:\/\//i, "https://"));
      }
    });
  }

  function homeH1() {
    if (!isHome() || document.querySelector("h1")) return;
    var h = document.createElement("h1");
    h.className = "jsc-seo-sr-only";
    h.setAttribute(MARK, "h1");
    h.appendChild(document.createTextNode(BRAND + " \u2014 Jewish Life in Seacoast New Hampshire"));
    h.style.cssText = "position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important;";
    var main = document.querySelector("#content, main") || document.body;
    main.insertBefore(h, main.firstChild);
  }

  function chaiHeadings(aid) {
    if (aid !== "7762056" && !/\/chaiclub\/?$/i.test(location.pathname || "")) return;
    var hs = qsa("h1");
    if (hs.length < 2) return;
    var hero = document.querySelector(".jcc-stage h1, .jcc-hero h1");
    hs.forEach(function (h) {
      if (hero && h === hero) return;   /* keep the visible, styled hero heading as the H1 */
      if (!hero && h === hs[0]) return; /* no hero: keep the first H1 */
      var n = document.createElement("h2");
      [].forEach.call(h.attributes, function (at) { n.setAttribute(at.name, at.value); });
      while (h.firstChild) n.appendChild(h.firstChild);
      n.setAttribute("role", "heading");
      n.setAttribute("aria-level", "2");
      h.parentNode.replaceChild(n, h);
    });
  }

  function run() {
    try {
      var aid = pageAid();
      if (EXCLUDED[aid]) return;
      if (/page not found/i.test(document.title || "")) return;
      try { applyMeta(aid); } catch (e) {}
      try {
        if (aid === "4133024" || /\/faq\.htm$/i.test(location.pathname || "") || document.querySelector(".aur-faqpage")) faqPage(aid);
        if (aid === "5919486") hebrewSchool(aid);
        if (aid === "contact") contactPage();
        if (!isHome() && aid !== "contact") breadcrumbs(aid);
      } catch (e) {}
      try { fixAlt(); } catch (e) {}
      try { fixLinks(); } catch (e) {}
      try { homeH1(); } catch (e) {}
      try { chaiHeadings(aid); } catch (e) {}
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  window.addEventListener("load", run);
  /* site.js builds the homepage hero tiles and the Chai Club hero after load; re-run a few times. */
  setTimeout(run, 800);
  setTimeout(run, 2500);
  setTimeout(run, 5000);
})();


/* =====================================================================
   Year-End Appeal bar — Dec 22, 2026 revision: links to /yearend; names list empty.
   Self-contained add-on: can be appended to the end of site.js
   (load year-end-bar.css too). No dependencies.
   - Slim bar fixed at the very top of every page, above the site header,
     which is pushed down by the bar's height (no overlap).
   - Whole bar is one link to the year-end giving page.
   - Thank-you spot shows one name at a time from YEAR_END_THANKS.
   - Removes itself after Dec 31, 2026, 11:59 PM New York time.
   ===================================================================== */
(function () {
  "use strict";
  if (window.__jscYearEndBar) return;
  window.__jscYearEndBar = true;

  /* ===== Settings ===== */
  var PAGE_URL = "/yearend";           // where the bar goes: the year-end giving form (short link)
  var BAR_HEIGHT = 68;                 // px, desktop, including the gold bottom line
  var BAR_HEIGHT_SMALL = 60;           // px, screens up to 1000px wide
  var END_AT = Date.UTC(2027, 0, 1, 5, 0, 0); // Jan 1, 2027 00:00 New York (EST, UTC-5)
  var NAME_EVERY = 4000;               // ms each thank-you name stays
  var ALT_EVERY = 4500;                // ms each turn when line and thank-you alternate (phone)

  /* ===== Thank-you names =====
     One simple list. Add a name here after a gift, only if the giver agreed
     to be listed. Leave it empty ([]) to hide the thank-you part.
     Empty on the site. Preview images add placeholders through window.JSC_YEAR_END_NAMES. */
  var YEAR_END_THANKS = [
    /* empty until real donors agree to be listed */
  ];
  if (Array.isArray(window.JSC_YEAR_END_NAMES)) YEAR_END_THANKS = window.JSC_YEAR_END_NAMES;

  var d = document, root = d.documentElement;
  var bar = null, timer = null, altTimer = null, idx = 0, ro = null;

  function ended() { return Date.now() >= END_AT; }

  function header() { return d.querySelector("#header"); }
  function spacer() { return d.getElementById("sjcc-header-spacer"); }

  function setBarHeight() { root.style.setProperty("--jsc-yeb-h", (window.innerWidth <= 1000 ? BAR_HEIGHT_SMALL : BAR_HEIGHT) + "px"); }

  function barH() { return bar ? Math.round(bar.getBoundingClientRect().height) || BAR_HEIGHT : 0; }

  /* The bar sits inside the fixed #header as its first child, so the header grows by
     the bar height and site.js keeps sizing #sjcc-header-spacer to the whole header.
     Make sure the spacer matches (site.js re-measures on resize; this covers the rest). */
  function layout() {
    if (!bar) return;
    var hd = header(), sp = spacer();
    if (sp && hd) {
      var hh = Math.max(hd.offsetHeight || 0, hd.scrollHeight || 0, hd.getBoundingClientRect().height || 0, 48);
      var want = hh + "px";
      if (sp.style.height !== want) sp.style.height = want;
    }
  }

  function remove() {
    if (timer) clearInterval(timer);
    if (altTimer) clearInterval(altTimer);
    if (ro) try { ro.disconnect(); } catch (e) {}
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
    root.classList.remove("jsc-yeb-on");
    var hd = header();
    var sp = spacer();
    if (sp && hd) sp.style.height = Math.max(hd.offsetHeight || 0, 48) + "px";
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 1.8l2.35 6.05 6.45.3-5.05 4.05 1.75 6.2L12 14.9l-5.5 3.5 1.75-6.2L3.2 8.15l6.45-.3z"/></svg>';

  function build() {
    var a = d.createElement("a");
    a.id = "jsc-yeb";
    a.href = PAGE_URL;
    a.setAttribute("aria-label", "Year-End Appeal: support Jewish life on the Seacoast. Donate");
    var names = YEAR_END_THANKS.filter(function (n) { return String(n || "").trim(); });
    a.innerHTML =
      '<span class="jsc-yeb-in">' +
        '<span class="jsc-yeb-msg">' +
          '<span class="jsc-yeb-star">' + STAR + '</span>' +
          '<span class="jsc-yeb-title">Year-End Appeal</span>' +
          '<span class="jsc-yeb-dot" aria-hidden="true">&#10022;</span>' +
          '<span class="jsc-yeb-text jsc-yeb-text-long">Support Jewish life on the Seacoast</span>' +
        '</span>' +
        '<span class="jsc-yeb-thanks"' + (names.length ? '' : ' hidden') + '>' +
          '<span class="jsc-yeb-ty">Thank you,</span>' +
          '<span class="jsc-yeb-roll"><span class="jsc-yeb-name jsc-yeb-cur">' + (names.length ? esc(names[0]) : '') + '</span></span>' +
        '</span>' +
        '<span class="jsc-yeb-btn" aria-hidden="true">Donate</span>' +
      '</span>';
    if (!names.length) a.classList.add("jsc-yeb-nonames");
    /* On phones the Donate button sits on the right; on desktop it sits between the line and the thank-you.
       Order is handled here so the markup stays simple. */
    return { el: a, names: names };
  }

  function placeButton() {
    if (!bar) return;
    var btn = bar.querySelector(".jsc-yeb-btn"), ty = bar.querySelector(".jsc-yeb-thanks"), inn = bar.querySelector(".jsc-yeb-in");
    if (window.innerWidth <= 1000) { if (btn !== inn.lastElementChild) inn.appendChild(btn); }
    else if (ty && btn.nextElementSibling !== ty && !bar.classList.contains("jsc-yeb-nonames")) inn.insertBefore(btn, ty);
    else if (bar.classList.contains("jsc-yeb-nonames") && btn !== inn.lastElementChild) inn.appendChild(btn);
  }

  /* Phone: if the appeal line and the thank-you can't both fit, take turns. */
  function fit() {
    if (!bar) return;
    placeButton();
    var phone = window.innerWidth <= 1000;
    var wasAlt = bar.classList.contains("jsc-yeb-alt");
    bar.classList.remove("jsc-yeb-alt", "jsc-yeb-show-msg", "jsc-yeb-show-ty");
    if (altTimer) { clearInterval(altTimer); altTimer = null; }
    if (!phone || bar.classList.contains("jsc-yeb-nonames")) return;
    var inn = bar.querySelector(".jsc-yeb-in"), msg = bar.querySelector(".jsc-yeb-msg"), ty = bar.querySelector(".jsc-yeb-thanks"), btn = bar.querySelector(".jsc-yeb-btn");
    var cs = getComputedStyle(inn);
    var gap = parseFloat(cs.columnGap || cs.gap) || 0;
    var need = msg.scrollWidth + ty.scrollWidth + btn.offsetWidth + gap * 2;
    if (need > inn.clientWidth + 1) {
      bar.classList.add("jsc-yeb-alt", "jsc-yeb-show-msg");
      var showMsg = true;
      altTimer = setInterval(function () {
        if (!bar) return;
        if (d.hidden) return;
        showMsg = !showMsg;
        bar.classList.toggle("jsc-yeb-show-msg", showMsg);
        bar.classList.toggle("jsc-yeb-show-ty", !showMsg);
      }, ALT_EVERY);
    }
  }

  function roll(names) {
    if (!bar || names.length < 2) return;
    var rollEl = bar.querySelector(".jsc-yeb-roll");
    var cur = rollEl.querySelector(".jsc-yeb-cur");
    idx = (idx + 1) % names.length;
    var nx = d.createElement("span");
    nx.className = "jsc-yeb-name jsc-yeb-next";
    nx.textContent = names[idx];
    rollEl.appendChild(nx);
    void rollEl.offsetHeight;
    rollEl.classList.add("jsc-yeb-move");
    setTimeout(function () {
      rollEl.classList.remove("jsc-yeb-move");
      if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
      nx.className = "jsc-yeb-name jsc-yeb-cur";
    }, 750);
  }

  function start() {
    if (ended()) return;
    if (d.getElementById("jsc-yeb")) return;
    var b = build();
    bar = b.el;
    root.classList.add("jsc-yeb-on");
        setBarHeight();
    var hd0 = header();
    if (hd0) hd0.insertBefore(bar, hd0.firstChild); else { bar.classList.add("jsc-yeb-fixed"); d.body.insertBefore(bar, d.body.firstChild); }
    layout();
    fit();

    if (b.names.length > 1) timer = setInterval(function () { if (!d.hidden) roll(b.names); }, NAME_EVERY);

    var relayout = function () { setBarHeight(); layout(); fit(); };
    window.addEventListener("resize", relayout);
    window.addEventListener("orientationchange", function () { setTimeout(relayout, 150); });
    window.addEventListener("load", relayout);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(relayout);
    [100, 300, 800, 1500, 2500, 3500].forEach(function (t) { setTimeout(layout, t); });

    /* site.js pinHeader() rewrites the spacer height on resize; put the bar's share back. */
    try {
      if (window.MutationObserver) {
        ro = new MutationObserver(function () { layout(); });
        var sp = spacer(); if (sp) ro.observe(sp, { attributes: true, attributeFilter: ["style"] });
        var hd = header(); if (hd) ro.observe(hd, { attributes: true, attributeFilter: ["style"] });
        if (!sp || !hd) { var tries = 0, w = setInterval(function () { tries++; var s2 = spacer(), h2 = header(); if (s2) ro.observe(s2, { attributes: true, attributeFilter: ["style"] }); if (h2) ro.observe(h2, { attributes: true, attributeFilter: ["style"] }); layout(); if ((s2 && h2) || tries > 20) clearInterval(w); }, 250); }
      }
    } catch (e) {}

    /* Hide when the appeal ends, even if the page stays open. */
    var left = END_AT - Date.now();
    if (left < 2147483647) setTimeout(remove, Math.max(0, left));
    d.addEventListener("visibilitychange", function () { if (!d.hidden && ended()) remove(); });
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();


/* =====================================================================
   Year-End Appeal page heading + two choices (Dec 22, 2026).
   Adds the green "Year-End Appeal" heading and the two choices
   ("Give a one-time gift" / "Become a Chai Club partner") above the
   ChabadOne year-end form, in the Chai Club form design (html.jsc-cc).
   Only runs on the year-end page: the short link /yearend, or the form
   whose ID is set in YEAR_END_FORM_ID below (fill it in once the form exists).
   ===================================================================== */
(function () {
  "use strict";

  /* ===== Settings ===== */
  var YEAR_END_FORM_ID = "7770749";  // ChabadOne form ID (aid) of the year-end form
  var YEAR_END_PATHS = ["/yearend", "/7770749"]; // short link(s) of the year-end form
  var CHAI_URL = "/chaiclub";       // monthly gifts: the existing Chai Club form

  var d = document;

  function onYearEndPage() {
    var p = (location.pathname || "").toLowerCase().replace(/\/+$/, "");
    for (var i = 0; i < YEAR_END_PATHS.length; i++) if (p === YEAR_END_PATHS[i]) return true;
    var id = String(YEAR_END_FORM_ID || "").replace(/\D/g, "");
    if (id) {
      if (p.indexOf("/aid/" + id + "/") > -1 || p === "/" + id) return true;
      if (d.querySelector('form[name="form_' + id + '"], input[name="formID"][value="' + id + '"]')) return true;
      var c = d.querySelector('link[rel="canonical"]');
      if (c && (c.getAttribute("href") || "").indexOf("/aid/" + id + "/") > -1) return true;
      var sc = d.querySelectorAll('meta[name="scope-aid"]');
      if (sc.length && String(sc[sc.length - 1].getAttribute("content") || "").trim() === id) return true;
      try { if (d.querySelector('form[id="' + id + '"]')) return true; } catch (e) {}
    }
    return false;
  }

  function findForm() {
    var id = String(YEAR_END_FORM_ID || "").replace(/\D/g, "");
    if (id) {
      var f = d.querySelector('form[name="form_' + id + '"]');
      if (f) return f;
      try { f = d.getElementById(id); if (f) return f; } catch (e) {}
    }
    return d.querySelector("#formContainer form.userform-form, form.userform-form, #formContainer form");
  }

  /* v8.7: amount choices stay the form's own radios (values untouched). Show $1,800 with a comma (label text only),
     and remove any "/mo · Level" tag left over from an older script. $180 stays as the form's own default. */
  function tidyAmounts(form) {
    try {
      [].forEach.call(form.querySelectorAll('input[type="radio"][name="q8_monthlyContribution"]'), function (r) {
        var lab = r.id ? d.querySelector('label[for="' + r.id + '"]') : null;
        if (!lab) return;
        [].forEach.call(lab.querySelectorAll(".jsc-lvl"), function (t) { t.parentNode.removeChild(t); });
        if (r.value === "1800") [].forEach.call(lab.querySelectorAll("span"), function (sp) { if (sp.textContent.trim() === "$1800") sp.textContent = "$1,800"; });
      });
    } catch (e) {}
  }

  /* ===== v8.7.1: year-end form (7770749) only: live Total above Donate + one Phone Number box ===== */
  function isYEForm(form) {
    if (!form) return false;
    var fid = form.querySelector('input[name="formID"]');
    return form.getAttribute("name") === "form_7770749" || form.id === "7770749" || !!(fid && String(fid.value) === "7770749");
  }
  function fireEv(elm, type) { var ev; try { ev = new Event(type, { bubbles: true }); } catch (e) { ev = d.createEvent("HTMLEvents"); ev.initEvent(type, true, false); } elm.dispatchEvent(ev); }
  function setHidden(elm, v) {
    if (!elm || elm.value === v) return;
    elm.value = v; fireEv(elm, "input"); fireEv(elm, "change");
    if (window.jQuery) { try { jQuery(elm).trigger("change"); } catch (e) {} }
  }
  function fmtMoney(n) {
    if (!(n > 0)) return "";
    var whole = Math.abs(n - Math.round(n)) < 0.005;
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function addTotal(form) {
    if (form.querySelector("#ye-total")) return;
    var sub = form.querySelector("#id_2") || (form.querySelector('button[type="submit"]') || {}).closest && form.querySelector('button[type="submit"]').closest("li");
    if (!sub || !sub.parentNode) return;
    var li = d.createElement("li");
    li.className = "form-line ye-total-li";
    li.id = "ye-total";
    li.innerHTML = '<div class="ye-summary ye-total-box"><span class="ye-k">Total</span><span class="ye-v" id="ye-total-v" aria-live="polite"></span></div>';
    sub.parentNode.insertBefore(li, sub);
    var out = li.querySelector("#ye-total-v");
    function update() {
      var sel = form.querySelector('input[type="radio"][name="q8_monthlyContribution"]:checked');
      var txt = "";
      if (sel) {
        if (sel.id === "other_8") {
          var o = form.querySelector("#input_8");
          var raw = o ? String(o.value || "").replace(/[^0-9.]/g, "") : "";
          var n = parseFloat(raw);
          txt = raw && n > 0 ? fmtMoney(n) : "\u2014";
        } else {
          txt = fmtMoney(parseFloat(sel.value));
        }
      } else txt = "\u2014";
      if (out.textContent !== txt) out.textContent = txt;
    }
    /* ChabadOne checks the radio a moment after the click, so update right away and again shortly after. */
    ["change", "input", "click", "keyup"].forEach(function (t) { form.addEventListener(t, function () { update(); setTimeout(update, 0); setTimeout(update, 60); setTimeout(update, 250); }); });
    update();
    [300, 1000, 2500].forEach(function (t) { setTimeout(update, t); });
  }
  function onePhone(form) {
    if (form.querySelector("#jsc_ye_phone")) return;
    var a = form.querySelector("#input_6_area"), n = form.querySelector("#input_6_phone");
    if (!a || !n) return;
    var one = d.createElement("input");
    one.type = "tel"; one.id = "jsc_ye_phone"; one.className = "form-textbox jsc-ye-phone";
    one.setAttribute("autocomplete", "tel"); one.setAttribute("inputmode", "tel");
    one.setAttribute("placeholder", "(603) 555-1234"); one.setAttribute("aria-label", "Phone Number");
    var cid = form.querySelector("#cid_6") || a.parentNode.parentNode;
    cid.insertBefore(one, cid.firstChild);
    var li = a.closest("li.form-line"); if (li) li.classList.add("jsc-ye-phone-li");
    if (a.value || n.value) one.value = (a.value || "") + (n.value || "");
    function sync() {
      var dg = String(one.value || "").replace(/\D/g, "");
      if (dg.length === 11 && dg.charAt(0) === "1") dg = dg.slice(1);
      setHidden(a, dg.slice(0, 3));
      setHidden(n, dg.slice(3));
    }
    ["input", "change", "blur"].forEach(function (t) { one.addEventListener(t, sync); });
    form.addEventListener("submit", sync, true);
    /* If ChabadOne flags either hidden part, show it on the single box. */
    try {
      if (window.MutationObserver) new MutationObserver(function () {
        var bad = /form-validation-error|errored/.test(a.className + " " + n.className);
        one.classList.toggle("jsc-ye-invalid", bad && !(a.value && n.value));
      }).observe(cid, { attributes: true, attributeFilter: ["class"], subtree: true });
    } catch (e) {}
  }
  function extras(form) {
    if (!isYEForm(form)) return;
    addTotal(form);
    onePhone(form);
  }

  function build() {
    if (d.getElementById("jcc-stage")) return true;
    var form = findForm();
    if (!form) return false;
    var root = d.documentElement;
    root.classList.add("jsc-cc");
    root.classList.add("jsc-ye");

    var anchor = d.querySelector(".body_wrapper.no-hero-image") || d.querySelector("#co_content_container.local_content") || form.closest("article") || form.parentNode;
    var st = d.createElement("div");
    st.className = "jcc-stage jcc-stage-short ye-stage";
    st.id = "jcc-stage";
    st.innerHTML = '<div class="jcc-in"><div class="jcc-hero">' +
      '<div class="jcc-eyebrow ye-eyebrow">Seacoast Jewish Community Center</div>' +
      '<h1>Year-End <em>Appeal</em></h1>' +
      '<p>As 2026 comes to a close, your gift helps Jewish life on the Seacoast keep growing. Thank you for being part of our community.</p>' +
      '<div class="ye-choices" role="group" aria-label="Ways to give">' +
        '<a class="ye-choice ye-choice-on" href="#formContainer" aria-current="true">' +
          '<span class="ye-choice-k">One-time gift</span>' +
          '<span class="ye-choice-t">Give a one-time gift</span>' +
          '<span class="ye-choice-d">Make a single gift below.</span>' +
        '</a>' +
        '<a class="ye-choice" href="' + CHAI_URL + '">' +
          '<span class="ye-choice-k">Monthly giving</span>' +
          '<span class="ye-choice-t">Become a Chai Club partner</span>' +
          '<span class="ye-choice-d">Give monthly and join our Chai Club partners.</span>' +
        '</a>' +
      '</div>' +
    '</div></div>';
    anchor.parentNode.insertBefore(st, anchor);

    var card = form.closest("#formContainer") || form.parentNode;
    card.classList.add("jcc-card");
    card.classList.add("ye-card");
    form.classList.add("jcc-form");

    /* v8.7: the green heading with the two choices is now on the page, so hide the duplicates on this page only:
       the form's own first text block (#id_12: heading, intro, Chai Club link), the page's "Year-End Appeal" title and the breadcrumb.
       Done with a class added here, so if this add-on fails the originals stay visible. */
    root.classList.add("jsc-ye-built");
    tidyAmounts(form);

    /* Pull the green heading up under the fixed site header, and let the form card overlap the bottom of the green, like the Chai Club page. */
    function snug() {
      st.style.marginTop = "0px";
      var hb = 0, all = d.querySelectorAll("body *"), vw = window.innerWidth;
      for (var i = 0; i < all.length; i++) {
        var cs = getComputedStyle(all[i]);
        if (cs.position !== "fixed" && cs.position !== "sticky") continue;
        var r = all[i].getBoundingClientRect();
        if (r.top <= 1 && r.width > vw * 0.8 && r.height < 320 && r.bottom > hb) hb = r.bottom;
      }
      var gap = st.getBoundingClientRect().top - hb;
      if (!window.scrollY && gap > 0 && gap < 400) st.style.marginTop = (-gap) + "px";
    }
    snug(); setTimeout(snug, 600); setTimeout(snug, 2000);
    var sw = window.innerWidth;
    window.addEventListener("resize", function () { if (window.innerWidth !== sw) { sw = window.innerWidth; if (!window.scrollY) snug(); } });

    try { extras(form); } catch (eX) {}

    var one = st.querySelector(".ye-choice-on");
    one.addEventListener("click", function (e) {
      e.preventDefault();
      var top = card.getBoundingClientRect().top + (window.scrollY || 0) - ((d.getElementById("header") || {}).offsetHeight || 0) - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
    return true;
  }

  function start() {
    if (!onYearEndPage()) return;
    var n = 0;
    (function wait() { if (build() || ++n > 40) return; setTimeout(wait, 150); })();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();

/* ===== v8.7.8 (Dec 30, 2026) — Chai Club form page (aid 7762056, /chaiclub): monthly goal progress bar =====
   Berel, Dec 30 2026: show how much of the monthly goal our Chai Club partners have reached, near the top of the form page,
   inside the green banner under the "View our current monthly partners" button, above the form.
   Display only: no form fields, payment or CRM behavior is touched. Shows only on the Chai Club form page, and only once. */
(function () {
  "use strict";
  try {
    /* ---- EDIT THESE NUMBERS ----
       raised = total monthly giving of all current Chai Club partners (base $3,816 on Dec 30, 2026).
       When a new partner joins, add that partner's monthly amount to raised.
       goal = monthly goal. */
    var CHAI_GOAL = { raised: 3816, goal: 10000 };
    /* --------------------------- */

    var AID = "7762056", ID = "jsc-chai-goal";

    /* Year-End Appeal form (7770749) is never the Chai Club page, even while it lists 7762056 among its parent scope-aid metas. */
    function isYearEndForm() {
      var YE = "7770749";
      try {
        var p = (location.pathname || "").toLowerCase().replace(/\/+$/, "");
        if (p === "/yearend" || p === "/" + YE || p.indexOf("/aid/" + YE + "/") > -1) return true;
        if (document.querySelector('form[name="form_' + YE + '"], input[name="formID"][value="' + YE + '"]')) return true;
        var c = document.querySelector('link[rel="canonical"]');
        if (c && (c.getAttribute("href") || "").indexOf("/aid/" + YE + "/") > -1) return true;
        var sc = document.querySelectorAll('meta[name="scope-aid"]');
        if (sc.length && String(sc[sc.length - 1].getAttribute("content") || "").trim() === YE) return true;
      } catch (e0) {}
      return false;
    }
    function onChaiForm() {
      if (isYearEndForm()) return false;
      var p = (location.pathname || "").toLowerCase();
      return p.indexOf("/aid/" + AID + "/") > -1 || /(^|\/)(chaiclub|7762056)\/?$/.test(p) ||
        !!document.querySelector('form[name="form_' + AID + '"], form.jcc-form');
    }
    function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

    function scrollToAmounts() {
      var t = document.querySelector(".jcc-form .jcc-step-li") || document.querySelector(".jcc-form #id_8") ||
        document.querySelector('form[name="form_' + AID + '"] #id_8') || document.querySelector(".jcc-card");
      if (!t) return;
      var hb = 0, all = document.querySelectorAll("body *"), vw = window.innerWidth;
      for (var i = 0; i < all.length; i++) { var cs = getComputedStyle(all[i]); if (cs.position !== "fixed" && cs.position !== "sticky") continue; var r = all[i].getBoundingClientRect(); if (r.top <= 1 && r.width > vw * 0.8 && r.height < 260 && r.bottom > hb) hb = r.bottom; }
      var y = t.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - hb - 14;
      try { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
    }

    function build() {
      if (document.getElementById(ID)) return true;
      var st = document.getElementById("jcc-stage");
      if (!st || !document.documentElement.classList.contains("jsc-cc")) return false;
      var host = st.querySelector(".jcc-in") || st;
      var raised = Math.max(0, Number(CHAI_GOAL.raised) || 0), goal = Math.max(0, Number(CHAI_GOAL.goal) || 0);
      var pct = goal > 0 ? Math.floor(raised / goal * 100) : 0;
      var fill = Math.max(0, Math.min(100, pct));

      var box = document.createElement("section");
      box.id = ID;
      box.className = "jsc-chai-goal";
      box.setAttribute("aria-label", "Chai Club monthly goal");
      box.innerHTML =
        '<div class="jsc-cg-head">' +
          '<div class="jsc-cg-amt"><span class="jsc-cg-num">' + money(raised) + '</span><span class="jsc-cg-per">monthly</span></div>' +
          '<div class="jsc-cg-goal">Goal: <strong>' + money(goal) + '</strong> a month</div>' +
        '</div>' +
        '<div class="jsc-cg-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + fill + '" aria-valuetext="' + money(raised) + ' of ' + money(goal) + ' monthly, ' + pct + '% of our goal">' +
          '<div class="jsc-cg-fill" style="width:' + fill + '%"><span class="jsc-cg-shine" aria-hidden="true"></span><span class="jsc-cg-in">' + pct + '%</span></div>' +
        '</div>';
      host.appendChild(box);
      st.classList.add("jsc-cg-stage");

      /* grow the fill in from 0 */
      var f = box.querySelector(".jsc-cg-fill");
      f.style.width = "0%";
      var go = function () { f.style.width = fill + "%"; box.classList.add("jsc-cg-on"); };
      if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(go); }); else setTimeout(go, 30);
      return true;
    }
    function start() {
      if (!onChaiForm()) return;
      var n = 0;
      (function wait() { if (build() || ++n > 80) return; setTimeout(wait, 150); })();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    window.addEventListener("load", function () { if (onChaiForm()) build(); });
  } catch (e) {}
})();
