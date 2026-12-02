(function () {
  try {
    var VIDEO = "https://www.jewishseacoast.com/media/av/1398/rOfx13987057.mp4";
    var POSTER = "https://www.jewishseacoast.com/media/images/1398/MRxq13987059.jpg";
    var EVENTS = window.SJCC_EVENTS_URL || "/templates/events.asp";
    var EVENTS_SOURCE = "/templates/articlecco_cdo/aid/5689970/jewish/Events.htm";
    var EVENTS_FALLBACK = window.SJCC_EVENTS_FALLBACK || "/templates/articlecco_cdo/aid/7418209/jewish/Upcoming-Events.htm";
    var DONATE = "/4238509";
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
      [/riverwood|riverwods/, "event-riverwoods-party.jpg"],
      [/grand/, "event-grand-celebration.jpg"],
      [/\blit\b|candle\s*light|menorah\s*light/, "event-chanukah-lit.jpg"],
      [/pop[\s-]*up|\bshop\b|market|bazaar/, "event-popup-shop.jpg"],
      [/jewelry|jwc|women|ladies|circle/, "event-jewelry-meaning.jpg"],
      [/adult|singles|young professional/, "event-adult-party.jpg"],
      [/portsmouth|parade/, "event-portsmouth-parade.jpg"]
    ];
    var EVENT_ART_POOL = [
      "event-generic.jpg", "event-grand-celebration.jpg", "event-popup-shop.jpg",
      "event-portsmouth-parade.jpg", "event-riverwoods-party.jpg", "event-adult-party.jpg",
      "event-chanukah-lit.jpg", "event-jewelry-meaning.jpg", "event-car-menorah-parade.jpg"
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
