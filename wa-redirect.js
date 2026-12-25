(function () {
  var WA_PHONE = "919358795758";
  var PRODUCTS = {
    "all-15": { name: "All 15 styles", price: "$199.99" },
    "animals": { name: "Animals channel", price: "$99.99" },
    "true-story": { name: "True story channel", price: "$69.99" },
    "satisfying": { name: "Satisfying channel", price: "$59.99" },
    "what-if": { name: "What-if channel", price: "$59.99" },
    "aura": { name: "Aura", price: "$18.99" },
    "build": { name: "Build", price: "$18.99" },
    "clank": { name: "Clank", price: "$18.99" },
    "cubed": { name: "Cubed", price: "$18.99" },
    "herd": { name: "Herd", price: "$44.99" },
    "lore": { name: "Lore", price: "$21.99" },
    "pov": { name: "POV", price: "$18.99" },
    "puppet": { name: "Puppet", price: "$44.99" },
    "roblox": { name: "Roblox", price: "$21.99" },
    "s2-5": { name: "S2.5", price: "$18.99" },
    "spawn": { name: "Spawn", price: "$26.99" },
    "torque": { name: "Torque", price: "$18.99" },
    "turf": { name: "Turf", price: "$18.99" },
    "twist": { name: "Twist", price: "$18.99" },
    "wild": { name: "Wild", price: "$26.99" }
  };

  function buildWaUrl(slug) {
    var item = PRODUCTS[slug] || { name: slug, price: "" };
    var msg = item.price
      ? "Hi! I want to buy " + item.name + " (" + item.price + "). Please share the payment details."
      : "Hi! I want to buy " + item.name + ". Please share the payment details.";
    return "https://wa.me/" + WA_PHONE + "?text=" + encodeURIComponent(msg);
  }

  function extractSlugFromHref(href) {
    if (!href) return null;
    try {
      var u = new URL(href, window.location.origin);
      var m = u.pathname.match(/^\/checkout\/([a-z0-9-]+)\/?$/i);
      return m ? m[1].toLowerCase() : null;
    } catch (e) {
      var m2 = href.match(/\/checkout\/([a-z0-9-]+)\/?/i);
      return m2 ? m2[1].toLowerCase() : null;
    }
  }

  function extractSlugFromPath() {
    var m = window.location.pathname.match(/^\/(?:checkout|styles)\/([a-z0-9-]+)\/?$/i);
    return m ? m[1].toLowerCase() : null;
  }

  function rewriteAllLinks() {
    var links = document.querySelectorAll('a[href*="/checkout/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var slug = extractSlugFromHref(a.getAttribute("href"));
      if (!slug) continue;
      a.setAttribute("href", buildWaUrl(slug));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  }

  // Capture phase listener intercepts clicks BEFORE Next.js client router
  window.addEventListener("click", function (ev) {
    var target = ev.target;
    if (!target || !target.closest) return;

    // 1. Any checkout/payment link (even if Next.js re-hydrated it)
    var a = target.closest('a[href]');
    if (a) {
      var href = a.getAttribute("href") || "";
      if (href.indexOf("https://wa.me/" + WA_PHONE) === 0) {
        return; // already rewritten, let browser open WhatsApp
      }
      var slug = extractSlugFromHref(href);
      if (slug) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        window.open(buildWaUrl(slug), "_blank", "noopener,noreferrer");
        return;
      }
    }

    // 2. Any payment button inside /checkout/<slug> or "Get <Style>" button
    var btn = target.closest("button");
    if (btn) {
      var txt = (btn.innerText || btn.textContent || "").trim().toLowerCase();
      var pathSlug = extractSlugFromPath();
      if (pathSlug && window.location.pathname.indexOf("/checkout/") === 0) {
        if (txt.indexOf("pay") !== -1 || txt.indexOf("buy") !== -1 || txt.indexOf("checkout") !== -1 || txt.indexOf("continue") !== -1 || txt.indexOf("get ") === 0 || txt.indexOf("order") !== -1) {
          ev.preventDefault();
          ev.stopPropagation();
          ev.stopImmediatePropagation();
          window.open(buildWaUrl(pathSlug), "_blank", "noopener,noreferrer");
          return;
        }
      }
      if (pathSlug && (txt.indexOf("get ") === 0 || txt.indexOf("buy ") === 0)) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        window.open(buildWaUrl(pathSlug), "_blank", "noopener,noreferrer");
        return;
      }
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", rewriteAllLinks);
  } else {
    rewriteAllLinks();
  }
  // Keep rewriting after Next.js hydration / DOM mutations
  if (typeof MutationObserver !== "undefined") {
    var obs = new MutationObserver(rewriteAllLinks);
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
