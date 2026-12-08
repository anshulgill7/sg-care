/* S/G Fitness & Care site scripts. Each part only runs on pages that have its elements. */

/* Price calculator
   Perth metro: $50 site visit (covers up to 1 hour) + $50 per extra hour.
     Fuel: free within 20 km (one way) of the office; beyond that, $0.60/km on the extra distance, return trip.
   Regional WA: $100 full service (first hour) + $50 per extra hour + travel $0.70/km (return trip from Perth).
   Weekend: 20% more on time charges only (not fuel or travel). GST 10%. */
(function () {
  var form = document.getElementById("calc");
  if (!form) return;
  var hours = document.getElementById("c-hours");
  var km = document.getElementById("c-km");
  var kmLabel = document.getElementById("c-km-label");
  var kmHint = document.getElementById("km-hint");
  var weekend = document.getElementById("c-weekend");
  var kmTouched = false;
  var lastZone = "metro";
  km.addEventListener("input", function () { kmTouched = true; });
  function money(n) { return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function set(id, v) { document.getElementById(id).textContent = v; }
  function calc() {
    var regional = document.getElementById("z-reg").checked;
    var zone = regional ? "regional" : "metro";
    if (zone !== lastZone && !kmTouched) km.value = regional ? 150 : 30;
    lastZone = zone;
    var h = parseInt(hours.value, 10) || 1;
    var k = Math.max(0, parseFloat(km.value) || 0);
    var f = weekend.checked ? 1.2 : 1;
    var rate = regional ? 0.70 : 0.60;
    var first = (regional ? 100 : 50) * f;
    var extra = (h - 1) * 50 * f;
    var chargeKm = regional ? k : Math.max(0, k - 20);
    var travel = chargeKm * 2 * rate;
    var ex = first + extra + travel;
    var gst = ex * 0.10;
    kmLabel.textContent = regional ? "Distance from Perth (km, one way)" : "Distance from our office (km, one way)";
    kmHint.firstChild.textContent = regional
      ? "We charge the return trip, so the one-way distance is doubled. "
      : "Fuel is free within 20 km of our office. Beyond 20 km, we charge the extra distance there and back. We confirm the distance when you book. ";
    set("o-l1", regional ? "Full service (first hour)" : "Site visit (covers up to 1 hour)");
    set("o-v1", money(first));
    set("o-l2", "Extra hours (" + (h - 1) + " × " + money(50 * f) + ")");
    set("o-v2", money(extra));
    set("o-l3", regional
      ? "Travel (" + (k * 2).toLocaleString("en-AU") + " km return × " + money(rate) + ")"
      : (chargeKm > 0
          ? "Fuel (" + chargeKm.toLocaleString("en-AU") + " km over 20 km, there and back × " + money(rate) + ")"
          : "Fuel (free within 20 km)"));
    set("o-v3", money(travel));
    set("o-gst", money(gst));
    set("o-ex", money(ex));
    set("o-inc", money(ex + gst));
    var depBox = document.getElementById("o-dep-box");
    if (depBox) {
      depBox.hidden = !regional;
      set("o-dep", money((first + travel) * 1.10));
    }
  }
  form.addEventListener("input", calc);
  form.addEventListener("change", calc);
  calc();
})();

/* Home page fitness carousel: changes every 7 seconds, with arrows and dots; pauses while hovered or focused. */
(function () {
  var c = document.getElementById("fit-carousel");
  if (!c) return;
  var slides = c.querySelectorAll(".slide");
  var dotsWrap = c.querySelector(".cdots");
  var cur = 0, paused = false;
  var dots = [];
  slides.forEach(function (s, i) {
    var d = document.createElement("button");
    d.type = "button";
    d.setAttribute("role", "tab");
    d.setAttribute("aria-label", "Photo " + (i + 1) + " of " + slides.length);
    d.setAttribute("aria-selected", i === 0 ? "true" : "false");
    d.addEventListener("click", function () { go(i); });
    dotsWrap.appendChild(d); dots.push(d);
    s.querySelector("img").loading = "eager";
  });
  function go(n) {
    slides[cur].classList.remove("on"); dots[cur].setAttribute("aria-selected", "false");
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add("on"); dots[cur].setAttribute("aria-selected", "true");
  }
  c.querySelector(".prev").addEventListener("click", function () { go(cur - 1); });
  c.querySelector(".next").addEventListener("click", function () { go(cur + 1); });
  c.addEventListener("mouseenter", function () { paused = true; });
  c.addEventListener("mouseleave", function () { paused = false; });
  c.addEventListener("focusin", function () { paused = true; });
  c.addEventListener("focusout", function () { paused = false; });
  setInterval(function () { if (!paused && !document.hidden) go(cur + 1); }, 7000);
})();

/* Service photos: each card shows its photos one at a time, changing every 7 seconds. */
(function () {
  var sets = document.querySelectorAll(".shots");
  if (!sets.length) return;
  sets.forEach(function (s) {
    var imgs = s.querySelectorAll("img");
    if (imgs.length < 2) return;
    var dots = document.createElement("span");
    dots.className = "dots";
    dots.setAttribute("aria-hidden", "true");
    imgs.forEach(function (img, i) { var d = document.createElement("i"); if (i === 0) d.className = "on"; dots.appendChild(d); img.loading = "eager"; });
    s.appendChild(dots);
  });
  setInterval(function () {
    if (document.hidden) return;
    sets.forEach(function (s) {
      var imgs = s.querySelectorAll("img"), dots = s.querySelectorAll(".dots i");
      if (imgs.length < 2) return;
      var cur = 0;
      imgs.forEach(function (img, i) { if (img.classList.contains("on")) cur = i; });
      var next = (cur + 1) % imgs.length;
      imgs[cur].classList.remove("on"); imgs[next].classList.add("on");
      if (dots.length) { dots[cur].classList.remove("on"); dots[next].classList.add("on"); }
    });
  }, 7000);
})();

/* Maps: Australia, Western Australia and Perth views with service locations. */
(function () {
  var el = document.getElementById("map");
  if (!el) return;
  var probe = document.createElement("div");
  probe.className = "leaflet-pane";
  document.body.appendChild(probe);
  var cssOk = getComputedStyle(probe).position === "absolute";
  probe.remove();
  if (typeof L === "undefined" || !cssOk) {
    el.innerHTML = '<div class="map-fallback">The interactive map shows on the live website. The areas we cover are listed above.</div>';
    return;
  }
  el.innerHTML = "";
  var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25 });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  var perth = [
    ["Perth", -31.9523, 115.8613], ["City Beach", -31.9370, 115.7620], ["Scarborough", -31.8940, 115.7570],
    ["North Beach", -31.8630, 115.7560], ["Hillarys", -31.8070, 115.7450], ["Cottesloe", -31.9950, 115.7570],
    ["Claremont", -31.9800, 115.7820], ["Dalkeith", -31.9950, 115.7990], ["Fremantle", -32.0560, 115.7450],
    ["Coogee", -32.1190, 115.7660]
  ];
  var regional = [
    ["Northam", "Wheatbelt", -31.6530, 116.6720], ["York", "Wheatbelt", -31.8880, 116.7680],
    ["Merredin", "Wheatbelt", -31.4820, 118.2790], ["Narrogin", "Wheatbelt", -32.9330, 117.1770],
    ["Bunbury", "South West", -33.3270, 115.6410], ["Busselton", "South West", -33.6520, 115.3450],
    ["Margaret River", "South West", -33.9550, 115.0750], ["Albany", "Great Southern", -35.0230, 117.8840],
    ["Katanning", "Great Southern", -33.6910, 117.5550], ["Mount Barker", "Great Southern", -34.6300, 117.6660]
  ];
  perth.forEach(function (p) {
    L.circleMarker([p[1], p[2]], { radius: 7, color: "#ffffff", weight: 2, fillColor: "#17784f", fillOpacity: 1 })
      .addTo(map).bindTooltip(p[0] + " · Perth metro");
  });
  regional.forEach(function (r) {
    L.circleMarker([r[2], r[3]], { radius: 7, color: "#ffffff", weight: 2, fillColor: "#1d5f9e", fillOpacity: 1 })
      .addTo(map).bindTooltip(r[0] + " · " + r[1] + " (example town)");
  });
  var views = {
    aus: [[-43.8, 112.9], [-10.5, 153.7]],
    wa: [[-35.3, 112.8], [-13.7, 129.0]],
    perth: [[-32.15, 115.70], [-31.78, 115.90]]
  };
  var buttons = document.querySelectorAll(".map-tabs button");
  function show(v) {
    map.fitBounds(views[v], { padding: [16, 16] });
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.view === v ? "true" : "false"); });
  }
  buttons.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.view); }); });
  show("perth");
})();

/* Enquiry form: sends to FormSubmit, which emails the enquiry. */
(function () {
  var form = document.getElementById("enquiry");
  if (!form) return;
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/anshulgill7@gmail.com";
  var status = document.getElementById("f-status");
  var send = document.getElementById("f-send");
  var fallback = "That didn't send. Please call, text or WhatsApp us on 0481 733 153.";
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "status";
    var missing = [];
    ["f-name", "f-phone", "f-suburb", "f-service"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el.value.trim()) missing.push(el.previousElementSibling.textContent.replace(" *", ""));
    });
    if (missing.length) {
      status.className = "status err";
      status.textContent = "Please fill in: " + missing.join(", ") + ".";
      return;
    }
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    if (data._honey) return;
    data._subject = "New enquiry from the S/G Fitness & Care website";
    data._template = "table";
    send.disabled = true;
    send.textContent = "Sending...";
    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (res && (res.success === true || res.success === "true")) {
        form.reset();
        status.className = "status ok";
        status.textContent = "Thanks, we've received your enquiry and will get back to you soon.";
      } else {
        status.className = "status err";
        status.textContent = fallback;
      }
    }).catch(function () {
      status.className = "status err";
      status.textContent = fallback;
    }).then(function () {
      send.disabled = false;
      send.textContent = "Send enquiry";
    });
  });
})();
