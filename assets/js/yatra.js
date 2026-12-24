// Map for the /gurdwara-yatra-2026 post. Data comes from _data/yatra_2026.yml.
// Zoomed out, each city is one pin with a count; zoomed in, every gurdwara has its own.
(function init() {
  var el = document.getElementById('yatra-map');
  var data = document.getElementById('yatra-data');
  if (!el || !data || !window.L) return;

  // The machine-readable toggle swaps the post body out and back as plain HTML,
  // which drops the map's event handlers, so rebuild from a clean copy.
  var root = document.querySelector('.yatra'), clean = root.outerHTML;
  var llm = document.getElementById('llm-toggle');
  if (llm) llm.addEventListener('click', function rebuild() {
    var current = document.querySelector('.yatra');
    if (!current || current === root) return;
    llm.removeEventListener('click', rebuild);
    current.outerHTML = clean;
    init();
  });

  var CITY_ZOOM = 8; // below this, show city pins
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var controls = document.querySelector('.yatra-controls');
  el.hidden = controls.hidden = false;

  var map = L.map(el, { scrollWheelZoom: false, zoomAnimation: !still, fadeAnimation: !still });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    referrerPolicy: 'strict-origin-when-cross-origin', // OpenStreetMap needs to see which site is asking
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  function pin(label, city, size) {
    return L.divIcon({
      className: 'yatra-num yatra-pin yatra-' + city,
      html: String(label), iconSize: [size, size], popupAnchor: [0, -size / 2]
    });
  }
  function popup(name, note) {
    var box = document.createElement('div');
    var b = box.appendChild(document.createElement('strong'));
    b.textContent = name;
    box.appendChild(document.createElement('p')).textContent = note;
    return box;
  }

  var cities = L.layerGroup(), stops = L.layerGroup();
  var bounds = { all: L.latLngBounds([]) }, markers = {}, n = 0;

  JSON.parse(data.textContent).forEach(function (group) {
    var b = bounds[group.id] = L.latLngBounds([]);
    group.stops.forEach(function (s) {
      n += 1;
      if (!s.apart) b.extend([s.lat, s.lng]);
      markers[n] = L.marker([s.lat, s.lng], { icon: pin(n, group.id, 28), title: s.name, alt: s.name })
        .bindPopup(popup(s.name, s.note), { maxWidth: 260 }).addTo(stops);
    });
    bounds.all.extend(b);
    var label = group.city + ', ' + group.stops.length + ' gurdwaras';
    L.marker([group.stops[0].lat, group.stops[0].lng], { icon: pin(group.stops.length, group.id, 40), title: label, alt: label })
      .bindTooltip(group.city, { permanent: true, direction: 'bottom', offset: [0, 20] })
      .on('click', function () { show(group.id); }).addTo(cities);
  });

  function layers() {
    var near = map.getZoom() >= CITY_ZOOM;
    map.removeLayer(near ? cities : stops).addLayer(near ? stops : cities);
  }
  function press(id) {
    controls.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.city === id));
    });
  }
  function show(id) {
    map.closePopup();
    map.fitBounds(bounds[id], { padding: [48, 48], maxZoom: 17, animate: false });
    press(id);
  }

  map.on('zoomend', layers);
  show('all');
  layers();

  controls.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) show(b.dataset.city);
  });
  document.querySelectorAll('.yatra-links button').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var m = markers[b.dataset.stop];
      press('');
      el.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      map.setView(m.getLatLng(), 17, { animate: false });
      m.openPopup();
    });
  });
})();
