// Hemmings version 11 refined: the header and footer, the sample catalogue, the bag, and every page's behaviour.
// SAMPLE DATA: names, prices and stock are illustrative and the photographs are free stock stand-ins.
(function () {
  var root = document.documentElement, body = document.body, main = document.querySelector('main');
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return 'Rs. ' + Math.round(n).toLocaleString('en-PK'); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAGE = main.dataset.page || '';

  /* ---------- the doorway mark: the logo's own lines, drawn heavier for small sizes ---------- */
  var DOOR = '<path d="M24 84V46a26 26 0 0 1 52 0v38M35 84V46a15 15 0 0 1 30 0v38M15 85h70M26 94h48M50 31v15M50 74v10"/><path class="gem" d="M50 46l11 14-11 14-11-14z"/><circle class="dot" cx="50" cy="9" r="4"/>';
  var door = function (cls) { return '<svg class="door' + (cls ? ' ' + cls : '') + '" viewBox="0 0 100 100" aria-hidden="true">' + DOOR + '</svg>'; };
  all('[data-door]').forEach(function (el) { el.innerHTML = door(el.dataset.door); });

  var ICON = { search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', heart: '<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>', bag: '<path d="M6 8h12l1 12H5L6 8zM9 8V6.5a3 3 0 0 1 6 0V8"/>', menu: '<path d="M3 8h18M3 16h18"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>' };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; };
  var ARR = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* ---------- catalogue ---------- */
  var COL = { Ivory: '#F4EFE2', Sand: '#E2CFAE', Blush: '#EDC9C0', Sage: '#C3D1B2', Mist: '#C6D3DC', Clay: '#DCAD92', Stone: '#C9C4B9', Mustard: '#E8C76A' };
  var P = [];
  // add(category, id, name, material, price, image, options). Sized pieces take the price as the single size.
  function add(cat, id, n, mat, price, img, o) {
    o = o || {};
    P.push({ id: id, cat: cat, n: n, mat: mat, price: price, img: img, img2: o.img2, pos: o.pos, zoom: o.zoom, t: o.t, sw: o.sw || [], col: o.col || 'Everyday Classics', tag: o.tag, style: o.style, d: o.d || '', sized: cat === 'sheets' || cat === 'comforters' || cat === 'quilts' });
  }
  var sheetText = 'Fitted sheet, flat sheet and two pillowcases.';
  add('sheets', 'white-percale', 'Classic Percale Sheet Set', 'Cotton percale', 5600, 'r_sheets', { img2: 'r_duvet', sw: ['Ivory', 'Mist', 'Stone'], style: 'solids', tag: 'Bestseller', d: 'Matte, breathable and crisp, like a freshly pressed shirt. ' + sheetText });
  add('sheets', 'rose-garden', 'Rose Garden Sheet Set', 'Cotton sateen', 6400, 'print-rose', { style: 'prints', col: 'Block Print', tag: 'New', d: 'A soft rose print on smooth sateen. ' + sheetText });
  add('sheets', 'indigo-dash', 'Indigo Dash Sheet Set', 'Cotton percale', 6200, 'bed-blue', { style: 'prints', col: 'Block Print', tag: 'Bestseller', d: 'A hand-drawn indigo dash on a white ground. ' + sheetText });
  add('sheets', 'sage-sateen', 'Sage Sateen Sheet Set', 'Cotton sateen', 5200, 'r_sheets2', { t: COL.Sage, sw: ['Sage', 'Blush', 'Sand'], style: 'solids', tag: 'Bestseller', d: 'Long-staple cotton with a soft, smooth finish. ' + sheetText });
  add('sheets', 'jaipur-block', 'Jaipur Block Print Sheet Set', 'Cotton cambric', 5800, 'print-block', { style: 'prints', col: 'Block Print', tag: 'Bestseller', d: 'Small flowers and bordered bands in the manner of hand block printing. ' + sheetText });
  add('sheets', 'blush-sateen', 'Blush Sateen Sheet Set', 'Cotton sateen', 5200, 'r_sheets', { t: COL.Blush, sw: ['Blush', 'Clay', 'Ivory'], style: 'solids', d: 'A warm blush that sits well with white. ' + sheetText });
  add('sheets', 'meadow-print', 'Meadow Print Sheet Set', 'Cotton cambric', 5900, 'print-meadow', { style: 'prints', col: 'Block Print', d: 'Bright blooms on a butter ground. ' + sheetText });
  add('sheets', 'linen-oat', 'Washed Linen Sheet Set', 'Washed linen', 9800, 'r_room', { style: 'solids', col: 'Washed Linen', d: 'Airy linen that softens with every wash. ' + sheetText });
  add('sheets', 'fern-leaf', 'Fern Leaf Sheet Set', 'Cotton sateen', 6400, 'print-leaf', { style: 'prints', col: 'Block Print', d: 'Deep green leaves on cream. ' + sheetText });
  add('sheets', 'sand-percale', 'Sand Percale Sheet Set', 'Cotton percale', 5600, 'r_duvet', { t: COL.Sand, sw: ['Sand', 'Stone', 'Ivory'], style: 'solids', d: 'The classic percale in a warm sand. ' + sheetText });
  add('sheets', 'rose-blush', 'Rose Garden, Blush', 'Cotton sateen', 6400, 'print-rose', { t: '#F2D3CB', style: 'prints', col: 'Block Print', d: 'The rose print on a blush ground. ' + sheetText });
  add('sheets', 'mist-percale', 'Mist Percale Sheet Set', 'Cotton percale', 5600, 'r_sheets2', { t: COL.Mist, sw: ['Mist', 'Ivory', 'Stone'], style: 'solids', d: 'A pale, cool blue. ' + sheetText });
  add('sheets', 'indigo-sage', 'Indigo Dash, Sage', 'Cotton percale', 6200, 'bed-blue', { t: '#DCEBCF', style: 'prints', col: 'Block Print', d: 'The dash print with a sage cast. ' + sheetText });
  add('sheets', 'clay-linen', 'Clay Linen Sheet Set', 'Washed linen', 9800, 'r_duvet', { t: COL.Clay, sw: ['Clay', 'Sand'], style: 'solids', col: 'Washed Linen', d: 'Washed linen in terracotta clay. ' + sheetText });
  add('sheets', 'block-sand', 'Jaipur Block Print, Sand', 'Cotton cambric', 5800, 'print-block', { t: '#F2DDBA', style: 'prints', col: 'Block Print', d: 'The block print in a sandy colourway. ' + sheetText });
  add('sheets', 'ivory-sateen', 'Ivory Sateen Sheet Set', 'Cotton sateen', 6900, 'r_comfort', { t: COL.Ivory, sw: ['Ivory', 'Sand'], style: 'solids', d: 'A lustrous ivory with a close drape. ' + sheetText });

  add('comforters', 'diamond-comforter', 'Diamond Quilted Comforter', 'Cotton sateen', 9800, 'r_quilt', { img2: 'r_bedding', sw: ['Ivory', 'Sage', 'Sand'], tag: 'Bestseller', d: 'A light, evenly filled comforter stitched in a fine diamond pattern.' });
  add('comforters', 'rose-comforter', 'Rose Garden Comforter', 'Cotton sateen', 10400, 'print-rose', { img2: 'print-meadow', col: 'Block Print', tag: 'Bestseller', d: 'The rose print, softly filled for year-round use.' });
  add('comforters', 'cloud-comforter', 'Cloud Sateen Comforter', 'Cotton sateen', 9200, 'r_comfort', { sw: ['Ivory', 'Mist', 'Blush'], tag: 'Bestseller', d: 'Plain, plump and smooth.' });
  add('comforters', 'indigo-comforter', 'Indigo Dash Comforter', 'Cotton percale', 10200, 'bed-blue', { col: 'Block Print', tag: 'Bestseller', d: 'Reversible: the indigo dash on one side, a fine coral dot on the other.' });
  add('comforters', 'linen-comforter', 'Washed Linen Comforter', 'Washed linen', 11500, 'r_duvet', { sw: ['Ivory', 'Clay', 'Stone'], col: 'Washed Linen', d: 'Relaxed linen with a light filling.' });
  add('comforters', 'fern-comforter', 'Fern Leaf Comforter', 'Cotton sateen', 10400, 'print-leaf', { col: 'Block Print', d: 'Deep green leaves on cream, warm without weight.' });

  add('quilts', 'rang-quilt', 'Rang Patchwork Quilt', 'Hand-pieced cotton', 11800, 'quilt-bright', { col: 'Heritage Weave', tag: 'Bestseller', d: 'Bright blocks of colour, stitched by hand in close rows.' });
  add('quilts', 'courtyard-quilt', 'Courtyard Patchwork Quilt', 'Cotton', 10800, 'quilt-bed', { col: 'Heritage Weave', tag: 'Bestseller', d: 'Many small prints brought together on one cover.' });
  add('quilts', 'heirloom-quilt', 'Heirloom Patchwork Quilt', 'Cotton', 12400, 'quilt-patch', { col: 'Heritage Weave', tag: 'Bestseller', d: 'Warm browns and golds in a traditional block pattern.' });
  add('quilts', 'sunset-quilt', 'Sunset Embroidered Quilt', 'Embroidered cotton', 14500, 'season-quilt', { pos: '60% 80%', col: 'Heritage Weave', tag: 'Bestseller', d: 'Dense cross-stitch in saffron, rose and green.' });
  add('quilts', 'harvest-quilt', 'Harvest Bed Quilt', 'Cotton', 8900, 'quilt-throw', { col: 'Heritage Weave', d: 'A narrow quilt to fold across the foot of the bed.' });
  add('quilts', 'heritage-bedspread', 'Heritage Quilted Bedspread', 'Cotton percale', 10800, 'r_bedding', { sw: ['Ivory', 'Sand'], col: 'Heritage Weave', d: 'A generous quilted bedspread made to fall to the floor.' });

  add('pillows', 'gul-cushion', 'Gul Embroidered Cushion', 'Embroidered cotton', 2900, 'cush-niche', { pos: '35% 100%', zoom: [1.75, '30% 100%'], col: 'Heritage Weave', tag: 'Bestseller', d: 'Red and indigo embroidery, with a concealed zip.' });
  add('pillows', 'velvet-patch', 'Velvet Patchwork Cushion', 'Velvet and brocade', 3600, 'hero-bench', { pos: '96% 52%', zoom: [1.45, '55% 52%'], col: 'Heritage Weave', tag: 'Bestseller', d: 'Jewel velvets joined with brocade ribbon.' });
  add('pillows', 'crochet-cushion', 'Crochet Square Cushion', 'Cotton yarn', 2600, 'cush-crochet', { pos: '82% 50%', zoom: [1.3, '70% 70%'], col: 'Heritage Weave', tag: 'Bestseller', d: 'A crocheted face in bright squares.' });
  add('pillows', 'stripe-pillow', 'Woven Stripe Pillow', 'Cotton', 2400, 'r_pillows', { sw: ['Ivory', 'Sand', 'Sage'], tag: 'Bestseller', d: 'A broad woven stripe in two quiet tones.' });
  add('pillows', 'quilted-cushion', 'Quilted Sateen Cushion', 'Cotton sateen', 3400, 'r_layering', { sw: ['Ivory', 'Sand', 'Blush'], d: 'Channel-quilted sateen, supplied filled.' });
  add('pillows', 'boucle-cushion', 'Boucle Cushion', 'Wool blend', 3800, 'r_cushion', { sw: ['Ivory', 'Stone'], col: 'Washed Linen', d: 'A looped boucle face, supplied filled.' });

  add('towels', 'bath-towel', 'Combed Cotton Bath Towel', 'Combed cotton', 2200, 'r_towels', { sw: ['Ivory', 'Sage', 'Stone'], col: 'Soft Essentials', tag: 'Bestseller', d: 'A dense, quick-drying loop pile.' });
  add('towels', 'colour-towels', 'Everyday Colour Towel Set', 'Cotton', 4800, 'r_stack', { col: 'Soft Essentials', tag: 'Bestseller', d: 'A set of hand towels in eight easy colours.' });
  add('towels', 'olive-towels', 'Olive Towel Set', 'Combed cotton', 3900, 'r_bath4', { col: 'Soft Essentials', tag: 'Bestseller', d: 'Bath, hand and face towels in a bright olive.' });
  add('towels', 'forest-towels', 'Forest Hand Towel Pair', 'Combed cotton', 1600, 'r_care', { col: 'Soft Essentials', tag: 'Bestseller', d: 'Two hand towels in deep forest green.' });
  add('towels', 'bath-sheet', 'Oversized Bath Sheet', 'Combed cotton', 3400, 'r_bath3', { sw: ['Ivory', 'Stone'], col: 'Soft Essentials', d: 'A generous sheet for wrapping up completely.' });
  add('towels', 'grey-towel', 'Looped Cotton Towel', 'Cotton', 2000, 'r_bath2', { col: 'Soft Essentials', d: 'A thick loop in soft grey.' });

  add('gifts', 'new-home-box', 'The New Home Box', 'Sheet set and towels', 9500, 'gift', { d: 'A percale sheet set and two bath towels, boxed and ribboned.' });
  add('gifts', 'wedding-box', 'Wedding Trousseau Box', 'Comforter and cushions', 18500, 'fabrics', { d: 'A comforter, a sheet set and a pair of embroidered cushions.' });
  add('gifts', 'guest-box', 'Guest Room Box', 'Towels and sheet set', 7800, 'r_towels', { d: 'Fresh white towels and a sheet set for visitors.' });
  add('gifts', 'cushion-box', 'Cushion Pair Box', 'Two cushions', 5200, 'cush-niche', { d: 'Two embroidered cushions, wrapped together.' });

  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var SIZES = { single: 1, queen: 1.3, king: 1.5 };
  var priceOf = function (p, size) { return p.sized ? Math.round(p.price * SIZES[size || 'queen'] / 100) * 100 : p.price; };
  var SEASON = ['rang-quilt', 'sunset-quilt', 'heirloom-quilt', 'rose-comforter', 'velvet-patch', 'gul-cushion', 'boucle-cushion', 'olive-towels'];
  var CATS = { sheets: 'Sheets', comforters: 'Comforters', quilts: 'Quilts', pillows: 'Decorative Pillows', towels: 'Towels', gifts: 'Gifts' };
  var CATPAGE = { sheets: 'sheets.html', comforters: 'comforters.html', quilts: 'quilts.html', pillows: 'decorative-pillows.html', towels: 'towels.html', gifts: 'gifts.html' };

  /* ---------- bag and saved pieces (kept in this browser; the store's own cart replaces them) ---------- */
  var box = function (key) {
    var mem = [];
    return { read: function () { try { return JSON.parse(localStorage.getItem(key)) || mem; } catch (e) { return mem; } }, write: function (v) { mem = v; try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} paint(); } };
  };
  var bag = box('hemmings.r.bag'), wish = box('hemmings.r.wish');
  function paint() {
    var n = bag.read().reduce(function (s, l) { return s + l.qty; }, 0), w = wish.read().length;
    all('.bagN').forEach(function (x) { x.textContent = n; });
    all('.wishN').forEach(function (x) { x.textContent = w; x.hidden = !w; });
  }
  function addLine(l) {
    var b = bag.read().slice(), hit = b.filter(function (x) { return x.key === l.key; })[0];
    if (hit) hit.qty += l.qty; else b.push(l);
    bag.write(b);
  }
  function addProduct(p, opt) {
    opt = opt || {};
    var colour = opt.colour || p.sw[0] || '', size = p.sized ? opt.size || 'queen' : '';
    var variant = [colour, size && size.charAt(0).toUpperCase() + size.slice(1)].filter(Boolean).join(', ');
    addLine({ key: p.id + '/' + variant, id: p.id, name: p.n, variant: variant, price: priceOf(p, size), qty: opt.qty || 1, img: p.img, t: opt.t || p.t || '' });
    toast('<span>Added: ' + esc(p.n) + '</span><a href="bag.html">View bag</a>');
  }

  /* ---------- header, drawer, footer ---------- */
  var NAV = [['Bestsellers', 'bestsellers'], ['Sheets', 'sheets'], ['Comforters', 'comforters'], ['Quilts', 'quilts'], ['Decorative Pillows', 'decorative-pillows'], ['Towels', 'towels'], ['Collections', 'collections'], ['Gifts', 'gifts'], ['Season Edit', 'season-edit'], ['About Us', 'about']];
  var FOOT = [
    ['Shop', [['Bestsellers', 'bestsellers'], ['Sheets', 'sheets'], ['Comforters', 'comforters'], ['Quilts', 'quilts'], ['Decorative Pillows', 'decorative-pillows'], ['Towels', 'towels']]],
    ['Hemmings', [['Collections', 'collections'], ['Gifts', 'gifts'], ['Season Edit', 'season-edit'], ['About Us', 'about']]],
    ['Help', [['FAQs', 'faqs'], ['Contact', 'contact'], ['Shipping & Delivery', 'shipping-delivery'], ['Returns & Exchange', 'returns-exchange'], ['Order Tracking', 'order-tracking']]],
    ['Policies', [['Terms & Conditions', 'terms'], ['Privacy Policy', 'privacy'], ['Refund Policy', 'refund-policy'], ['Shipping Policy', 'shipping-policy']]]
  ];
  var link = function (x) { return '<li><a href="' + x[1] + '.html"' + (x[1] === PAGE ? ' aria-current="page"' : '') + '>' + esc(x[0]) + '</a></li>'; };
  var bagLink = '<a class="ic" href="bag.html" aria-label="Shopping bag">' + svg('bag') + '<i class="bagN">0</i></a>';
  var INSTA = 'https://www.instagram.com/';
  var searchButton = function (cls) { return '<button type="button" class="ic searchBtn' + cls + '" aria-label="Search" aria-expanded="false" aria-controls="searchbar">' + svg('search') + '</button>'; };
  var savedLink = function (cls) { return '<a class="ic' + cls + '" href="bag.html#saved" aria-label="Saved pieces">' + svg('heart') + '<i class="wishN" hidden>0</i></a>'; };
  /* The header is version 11's: departments either side of the wordmark. */
  var chev = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
  var column = function (h, items) { return '<div><h3>' + h + '</h3><ul>' + items.map(function (x) { return '<li><a href="' + x[1] + '">' + x[0] + '</a></li>'; }).join('') + '</ul></div>'; };
  var drop = function (label, pages, columns, img, caption, href) {
    return '<li class="has"><button type="button" class="nl" aria-expanded="false"' + (pages.indexOf(PAGE) > -1 ? ' aria-current="true"' : '') + '>' + label + chev + '</button>' +
      '<div class="mega"><div class="wrap mega-in">' + columns + '<a class="mega-f" href="' + href + '"><img src="img/' + img + '.jpg" alt="" loading="lazy"><span>' + caption + '</span></a></div></div></li>';
  };
  var item = function (t, p) { return '<li><a class="nl" href="' + p + '.html"' + (p === PAGE ? ' aria-current="page"' : '') + '>' + t + '</a></li>'; };
  var bedding = drop('Bedding', ['sheets', 'bestsellers'],
    column('Shop bedding', [['Sheets', 'sheets.html'], ['Comforters', 'comforters.html'], ['Quilts', 'quilts.html'], ['Bestsellers', 'bestsellers.html']]) +
    column('Sheets by style', [['Solid sheets', 'sheets.html#solids'], ['Printed sheets', 'sheets.html#prints']]),
    'r_comfort', 'Make your own bed', 'index.html#own-bed');
  var decor = drop('Decor', ['decorative-pillows', 'towels', 'collections', 'season-edit'],
    column('Around the home', [['Decorative Pillows', 'decorative-pillows.html'], ['Towels', 'towels.html']]) +
    column('Edits', [['Season Edit', 'season-edit.html'], ['Collections', 'collections.html']]),
    'season-quilt', 'The Season Edit', 'season-edit.html');
  body.insertAdjacentHTML('afterbegin',
    '<a class="sr" href="#main">Skip to content</a>' +
    '<div class="util"><ul class="wrap"><li>Free delivery across Pakistan</li><li>Easy returns</li><li>Cash on delivery &amp; secure payments</li></ul></div>' +
    '<header class="hd" id="hd"><div class="wrap hd-in">' +
    '<div class="hd-l"><button type="button" class="ic burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="drawer">' + svg('menu') + '</button>' + searchButton(' only-small') +
    '<nav aria-label="Main"><ul class="hd-nav">' + bedding + item('Duvets &amp; Comforters', 'comforters') + item('Quilts', 'quilts') + '</ul></nav></div>' +
    '<a class="brand" href="index.html" aria-label="Hemmings home"><img class="wm" src="img/logo-wordmark.svg" alt="Hemmings" width="218" height="24"></a>' +
    '<div class="hd-r"><nav aria-label="More"><ul class="hd-nav">' + decor + item('Gifting', 'gifts') + item('Our Story', 'about') + '</ul></nav>' +
    '<div class="tools">' + searchButton(' only-big') + '<a class="ic only-big" href="order-tracking.html" aria-label="Your orders" title="Track an order">' + svg('user') + '</a>' + savedLink('') + bagLink + '</div></div></div></header>' +
    '<div class="searchbar" id="searchbar" hidden><form class="wrap" role="search" action="bestsellers.html"><label class="sr" for="q">Search the store</label><input id="q" name="q" type="search" placeholder="Search sheets, quilts, cushions, towels" maxlength="60" autocomplete="off"><button class="btn" type="submit">Search</button></form></div>' +
    '<div class="drawer" id="drawer"><nav aria-label="Menu"><a class="dlogo" href="index.html" aria-label="Hemmings home"><img src="img/logo-wordmark.svg" alt=""></a><button type="button" class="x" aria-label="Close menu">' + svg('x') + '</button><ul>' + [['Home', 'index']].concat(NAV).map(link).join('') + '</ul><h3>Help</h3><ul class="sub">' + FOOT[2][1].map(link).join('') + '</ul></nav></div>');
  main.id = 'main';
  main.insertAdjacentHTML('afterend',
    '<footer class="ft"><div class="wrap ft-top"><div class="ft-news"><h2>Join the Hemmings list</h2><p>New arrivals, seasonal edits and care advice. No clutter.</p>' +
    '<form id="news"><label class="sr" for="mail">Email address</label><input id="mail" type="email" required placeholder="Email address" autocomplete="email"><button type="submit">Subscribe</button></form></div>' +
    '<div class="ft-cols">' + FOOT.map(function (c) { return '<div><h3>' + c[0] + '</h3><ul>' + c[1].map(link).join('') + '</ul></div>'; }).join('') + '</div></div>' +
    '<a class="wrap ft-sign" href="index.html" aria-label="Hemmings home"><img class="mk" src="img/logo-mark-on-dark.svg" alt="" width="80" height="80"><img class="wm" src="img/logo-wordmark-on-dark.svg" alt="Hemmings" width="420" height="46"></a>' +
    '<div class="wrap ft-end">' +
    '<span>&copy; 2026 Hemmings by Al Karam. Cash on delivery, debit and credit card, bank transfer.</span>' +
    '<span class="soc"><a href="' + INSTA + '" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a><a href="https://www.pinterest.com/" target="_blank" rel="noopener">Pinterest</a></span></div></footer>' +
    '<div class="toast" id="toast" role="status"></div>');

  var toastT;
  function toast(html) { var t = $('toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3600); }

  var drawer = $('drawer'), burger = $('burger'), hd = $('hd'), util = document.querySelector('.util');
  function shut() { drawer.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); body.style.overflow = ''; }
  burger.addEventListener('click', function () { drawer.classList.add('open'); burger.setAttribute('aria-expanded', 'true'); body.style.overflow = 'hidden'; });
  drawer.addEventListener('click', function (e) { if (e.target === drawer || e.target.closest('.x')) shut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  function placeSearch() { if (!$('searchbar').hidden) root.style.setProperty('--searchTop', Math.max(hd.getBoundingClientRect().bottom, 0) + 'px'); }
  all('.searchBtn').forEach(function (b) { b.addEventListener('click', function () { var s = $('searchbar'), o = s.hidden; s.hidden = !o; all('.searchBtn').forEach(function (x) { x.setAttribute('aria-expanded', o); }); placeSearch(); if (o) $('q').focus(); }); });
  // Bedding and Decor open on hover, on keyboard focus, or on a tap or click.
  var drops = all('.hd-nav .has > button');
  function closeDrops(keep) { drops.forEach(function (b) { if (b !== keep) { b.parentNode.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } }); }
  drops.forEach(function (b) {
    b.addEventListener('click', function () { closeDrops(b); b.setAttribute('aria-expanded', b.parentNode.classList.toggle('open')); $('searchbar').hidden = true; });
  });
  all('.hd-nav > li').forEach(function (li) { li.addEventListener('mouseenter', function () { closeDrops(li.querySelector('button')); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.hd-nav .has')) closeDrops(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrops(); if (document.activeElement && document.activeElement.closest('.hd-nav .has')) document.activeElement.blur(); } });

  $('news').addEventListener('submit', function (e) { e.preventDefault(); this.reset(); toast('<span>Thank you. You are on the list.</span>'); });

  // The banner fills exactly what the header leaves of the first screen, so the header is measured rather than guessed.
  function size() {
    var h = util.offsetHeight + hd.offsetHeight;   // a hidden row measures nothing
    root.style.setProperty('--chrome', h + 'px');
  }
  function stuck() { hd.classList.toggle('stuck', window.scrollY > util.offsetHeight); }
  size(); stuck();
  window.addEventListener('resize', function () { size(); stuck(); placeSearch(); });
  window.addEventListener('load', size);
  window.addEventListener('scroll', function () { stuck(); placeSearch(); }, { passive: true });

  /* ---------- full width or a narrow centred column (remembered in this browser) ---------- */
  body.insertAdjacentHTML('beforeend', '<button type="button" class="viewbtn" id="viewBtn"></button>');
  var viewBtn = $('viewBtn');
  function label() {
    var wide = root.dataset.view !== 'narrow';
    viewBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (wide ? 'M2 12h7M22 12h-7M6 8l4 4-4 4M18 8l-4 4 4 4' : 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4') + '"/></svg><span>' + (wide ? 'Narrow view' : 'Full width') + '</span>';
  }
  viewBtn.addEventListener('click', function () {
    // keep the section being read where it is on screen while the page changes width
    var here = all('main > *').filter(function (x) { return x.getBoundingClientRect().bottom > 120; })[0], was = here && here.getBoundingClientRect().top;
    root.dataset.view = root.dataset.view === 'narrow' ? 'wide' : 'narrow';
    try { localStorage.setItem('hemmings.r.view', root.dataset.view); } catch (e) {}
    label(); size();
    if (here && window.scrollY > 40) window.scrollBy({ top: here.getBoundingClientRect().top - was, behavior: 'instant' });
    window.dispatchEvent(new Event('resize'));
  });
  label();

  /* ---------- product card ---------- */
  function card(p) {
    var saved = wish.read().indexOf(p.id) > -1;
    return '<article class="card" data-id="' + p.id + '">' +
      '<div class="pic' + (p.t ? ' tint" style="--t:' + p.t : '') + '"' + (p.pos ? ' data-pos="' + p.pos + '"' : '') + '>' +
      '<a href="product.html#' + p.id + '" tabindex="-1" aria-hidden="true"><img src="img/' + p.img + '.jpg" alt="" loading="lazy"' + (p.pos || p.zoom ? ' style="--pos:' + (p.pos || '50% 50%') + (p.zoom ? ';--z:' + p.zoom[0] + ';--o:' + p.zoom[1] : '') + '"' : '') + '>' + (p.img2 ? '<img class="alt" src="img/' + p.img2 + '.jpg" alt="" loading="lazy">' : '') + '</a>' +
      (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') +
      '<button type="button" class="wish" data-wish="' + p.id + '" aria-pressed="' + saved + '" aria-label="Save ' + esc(p.n) + '">' + svg('heart') + '</button></div>' +
      '<button type="button" class="qa" data-add="' + p.id + '">Quick add</button>' +
      '<div class="meta"><span class="mat">' + esc(p.mat) + '</span><h3 class="nm"><a href="product.html#' + p.id + '">' + esc(p.n) + '</a></h3><div class="row"><span class="pr">' + (p.sized ? 'From ' : '') + money(p.price) + '</span>' +
      (p.sw.length > 1 ? '<span class="sw">' + p.sw.map(function (c, i) { return '<button type="button" data-sw="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + c + '" title="' + c + '" style="background:' + COL[c] + '"></button>'; }).join('') + '</span>' : '') +
      '</div></div></article>';
  }
  // "Quick add" sits over the foot of the photograph on a pointer screen
  function placeQuick(scope) {
    var hover = matchMedia('(hover: hover)').matches;
    all('.card', scope).forEach(function (c) { var q = c.querySelector('.qa'), pic = c.querySelector('.pic'); if (hover && q && pic) pic.appendChild(q); });
  }
  function fill(el, list) { el.innerHTML = list.map(card).join('') || '<p class="none">Nothing here yet. Try another filter.</p>'; placeQuick(el); }

  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wish]'), q = e.target.closest('[data-add]'), s = e.target.closest('.card [data-sw]');
    if (w) {
      var id = w.dataset.wish, on = wish.read().indexOf(id) < 0;
      wish.write(on ? wish.read().concat(id) : wish.read().filter(function (x) { return x !== id; }));
      all('[data-wish="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', on); });
      if (PAGE === 'bag') drawSaved();
      toast('<span>' + (on ? 'Saved' : 'Removed from saved') + '</span>' + (on ? '<a href="bag.html#saved">View</a>' : ''));
    }
    if (q) { var c = q.closest('.card'); addProduct(byId(q.dataset.add), { colour: c && c.dataset.colour, t: c && c.dataset.t }); }
    if (s) {
      var cd = s.closest('.card'), p = byId(cd.dataset.id), name = p.sw[+s.dataset.sw], pic = cd.querySelector('.pic');
      var tint = +s.dataset.sw ? COL[name] : p.t || '';
      all('[data-sw]', cd).forEach(function (b) { b.setAttribute('aria-pressed', b === s); });
      cd.dataset.colour = name; cd.dataset.t = tint;
      pic.classList.toggle('tint', !!tint); pic.style.setProperty('--t', tint || 'transparent');
    }
  });

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    var t = all('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) return t.forEach(function (x) { x.classList.add('in'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -5% 0px', threshold: 0.04 });
    t.forEach(function (x) { io.observe(x); });
  }

  // A row of choices: one pressed at a time.
  function choose(group, attr, cb) {
    if (!group) return;
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[' + attr + ']'); if (!b) return;
      all('[' + attr + ']', group).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      cb(b.getAttribute(attr), b);
    });
  }

  /* ---------- home ---------- */
  function hero() {
    var el = $('hero'); if (!el) return;
    var slides = all('.slide', el), dots = all('.hnav .d', el), pp = $('pp'), i = 0, timer, playing = !reduce, TIME = 6000;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.inert = k !== i; });
      dots.forEach(function (d, k) { d.removeAttribute('aria-current'); void d.offsetWidth; if (k === i) d.setAttribute('aria-current', 'true'); });
    }
    function run() { clearInterval(timer); if (playing) timer = setInterval(function () { if (!document.hidden) show(i + 1); }, TIME); el.classList.toggle('play', playing); pp.setAttribute('aria-label', playing ? 'Pause banners' : 'Play banners'); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); run(); }); });
    pp.addEventListener('click', function () { playing = !playing; run(); });
    var x0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); run(); } }, { passive: true });
    show(0); run();
  }

  // Bestsellers: four pieces under every tab.
  function bestsellers() {
    var el = $('bestGrid'); if (!el) return;
    var best = function (cat) { return P.filter(function (p) { return p.cat === cat && p.tag === 'Bestseller'; }).slice(0, 4); };
    var mix = ['white-percale', 'rose-comforter', 'rang-quilt', 'gul-cushion'].map(byId);
    choose($('bestTabs'), 'data-f', function (f) { fill(el, f === 'all' ? mix : best(f)); });
    fill(el, mix);
  }

  // Shop sheets by style: two rows of four.
  function sheetRows() {
    var el = $('sheetGrid'); if (!el) return;
    var sheets = P.filter(function (p) { return p.cat === 'sheets'; });
    var pick = function (s) { return sheets.filter(function (p) { return s === 'all' || p.style === s; }).slice(0, 8); };
    choose($('sheetSeg'), 'data-f', function (f) { fill(el, pick(f)); });
    fill(el, pick('all'));
  }

  // Make your own bed: the drawing follows the choices and the price adds up.
  function builder() {
    var art = $('bedArt'); if (!art) return;
    var BED = { Ivory: '#F6F1E4', White: '#FFFFFF', Sand: '#DFC9A3', Blush: '#E9BCB1', Sage: '#A5C28F', Indigo: '#5E72A8', Terracotta: '#C2694F', Mustard: '#D9A63C', Forest: '#3F6150', Charcoal: '#484B47' };
    var st = { size: 'queen', sheet: 'Ivory', top: 'comforter', pattern: 'Block print', colour: 'Sage', pillow: 'White', cushion: 'Terracotta' };
    var PRICE = { sheet: 5200, comforter: 9800, quilt: 10800, cushion: 2900 };
    var sized = function (n) { return Math.round(n * SIZES[st.size] / 100) * 100; };
    function swatches(id, key, names) { $(id).innerHTML = names.map(function (n) { return '<button type="button" data-v="' + n + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (st[key] === n) + '" style="background:' + BED[n] + '"></button>'; }).join(''); }
    swatches('bSheet', 'sheet', ['Ivory', 'White', 'Sand', 'Blush', 'Sage', 'Indigo']);
    swatches('bColour', 'colour', ['Ivory', 'Sage', 'Blush', 'Terracotta', 'Mustard', 'Indigo', 'Forest', 'Charcoal']);
    swatches('bPillow', 'pillow', ['White', 'Ivory', 'Sand', 'Blush', 'Sage', 'Indigo']);
    swatches('bCushion', 'cushion', ['Terracotta', 'Mustard', 'Forest', 'Indigo', 'Blush', 'Charcoal']);
    function items() {
      var out = [
        { n: 'Sheet set', v: st.sheet, p: sized(PRICE.sheet), img: 'r_sheets', t: BED[st.sheet] },
        { n: st.top === 'quilt' ? 'Quilt' : 'Comforter', v: st.colour + ', ' + st.pattern.toLowerCase(), p: sized(PRICE[st.top]), img: st.top === 'quilt' ? 'r_quilt' : 'r_comfort', t: BED[st.colour] }
      ];
      if (st.cushion !== 'None') out.push({ n: 'Cushion pair', v: st.cushion, p: PRICE.cushion * 2, img: 'r_layering', t: BED[st.cushion] });
      return out;
    }
    function draw() {
      art.style.setProperty('--sheet', BED[st.sheet]); art.style.setProperty('--top', BED[st.colour]); art.style.setProperty('--pillow', BED[st.pillow]);
      art.style.setProperty('--cush', st.cushion === 'None' ? 'transparent' : BED[st.cushion]);
      $('bedCush').style.display = st.cushion === 'None' ? 'none' : '';
      $('bedPat').setAttribute('fill', st.pattern === 'Solid' ? 'none' : 'url(#pat-' + st.pattern.split(' ')[0].toLowerCase() + ')');
      $('bedThrow').style.display = st.top === 'quilt' ? 'none' : '';
      $('bedg').setAttribute('transform', 'translate(300 0) scale(' + { single: 0.74, queen: 0.92, king: 1.04 }[st.size] + ' 1) translate(-300 0)');
      $('nSheet').textContent = st.sheet; $('nTop').textContent = st.colour + ', ' + st.pattern.toLowerCase(); $('nPillow').textContent = st.pillow; $('nCushion').textContent = st.cushion;
      $('bedTotal').textContent = money(items().reduce(function (s, x) { return s + x.p; }, 0));
    }
    [['bSheet', 'sheet'], ['bColour', 'colour'], ['bPillow', 'pillow'], ['bCushion', 'cushion']].forEach(function (g) { choose($(g[0]), 'data-v', function (v) { st[g[1]] = v; draw(); }); });
    choose($('bSize'), 'data-v', function (v) { st.size = v; draw(); });
    choose($('bTop'), 'data-v', function (v) { st.top = v; draw(); });
    choose($('bPattern'), 'data-v', function (v) { st.pattern = v; draw(); });
    $('bNone').addEventListener('click', function () { st.cushion = st.cushion === 'None' ? 'Terracotta' : 'None'; this.textContent = st.cushion === 'None' ? 'Add cushions' : 'No cushions'; all('#bCushion button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === st.cushion); }); draw(); });
    $('bedAdd').addEventListener('click', function () {
      var size = st.size.charAt(0).toUpperCase() + st.size.slice(1);
      items().forEach(function (x, k) { addLine({ key: 'bed/' + k + '/' + x.v + '/' + size, id: '', name: 'Your bed: ' + x.n, variant: x.v + ', ' + size, price: x.p, qty: 1, img: x.img, t: x.t }); });
      toast('<span>Your bed is in the bag</span><a href="bag.html">View bag</a>');
    });
    draw();
  }

  // About us: the film starts in a doorway and opens to the full width as it arrives.
  function film() {
    var el = document.querySelector('.film'); if (!el) return;
    var stage = el.querySelector('.stage'), v = el.querySelector('video'), btn = el.querySelector('.vbtn'), held = reduce, ticking = false;
    function open() {
      ticking = false;
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var k = reduce ? 1 : Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.85)));
      var narrow = window.innerWidth < 720;
      stage.style.setProperty('--ix', ((1 - k) * (narrow ? 8 : 27)).toFixed(2) + '%');
      stage.style.setProperty('--it', ((1 - k) * 7).toFixed(2) + '%');
      stage.style.setProperty('--ir', ((1 - k) * (narrow ? 200 : 420)).toFixed(0) + 'px');
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(open); } }, { passive: true });
    window.addEventListener('resize', open); open();
    function label() { btn.classList.toggle('paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play film' : 'Pause film'); }
    v.addEventListener('play', label); v.addEventListener('pause', label); label();
    btn.addEventListener('click', function () { held = !v.paused; if (v.paused) v.play(); else v.pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !held) v.play().catch(function () {}); else v.pause(); });
    }, { rootMargin: '200px 0px' }).observe(el);
  }

  /* ---------- listing pages ---------- */
  function listing() {
    var grid = $('grid'); if (!grid) return;
    var kind = main.dataset.list, q = '';
    try { q = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 60); } catch (e) {}
    var pool, tabs = null, st = { tab: 'all', sort: 'featured' };
    var types = [['all', 'All'], ['sheets', 'Sheets'], ['comforters', 'Comforters'], ['quilts', 'Quilts'], ['pillows', 'Pillows'], ['towels', 'Towels']];
    if (q) {
      var ql = q.toLowerCase();
      pool = P.filter(function (p) { return (p.n + ' ' + p.mat + ' ' + p.col + ' ' + CATS[p.cat]).toLowerCase().indexOf(ql) > -1; });
      $('title').textContent = 'Search'; $('intro').textContent = pool.length + (pool.length === 1 ? ' result for “' : ' results for “') + q + '”';
    } else if (kind === 'bestsellers') { pool = P.filter(function (p) { return p.tag === 'Bestseller'; }); tabs = types; }
    else if (kind === 'season') { pool = SEASON.map(byId); }
    else if (kind === 'collections') { pool = P.filter(function (p) { return p.cat !== 'gifts'; }); tabs = [['all', 'All'], ['Heritage Weave', 'Heritage Weave'], ['Block Print', 'Block Print'], ['Washed Linen', 'Washed Linen'], ['Everyday Classics', 'Everyday Classics'], ['Soft Essentials', 'Soft Essentials']]; }
    else { pool = P.filter(function (p) { return p.cat === kind; }); if (kind === 'sheets') tabs = [['all', 'All'], ['solids', 'Solids'], ['prints', 'Prints']]; }
    var fromHash = function () { var h = decodeURIComponent(location.hash.slice(1)); if (tabs && tabs.some(function (t) { return t[0] === h; })) st.tab = h; };
    fromHash();
    function draw() {
      var list = pool.filter(function (p) { return st.tab === 'all' || p.cat === st.tab || p.style === st.tab || p.col === st.tab; });
      if (st.sort !== 'featured') list = list.slice().sort(function (a, b) { return st.sort === 'low' ? a.price - b.price : b.price - a.price; });
      $('count').textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');
      fill(grid, list);
    }
    if (tabs && !q) {
      $('tabs').innerHTML = tabs.map(function (t) { return '<button type="button" data-f="' + t[0] + '" aria-pressed="' + (t[0] === st.tab) + '">' + t[1] + '</button>'; }).join('');
      choose($('tabs'), 'data-f', function (f) { st.tab = f; draw(); });
      window.addEventListener('hashchange', function () { fromHash(); all('#tabs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === st.tab); }); draw(); $('bar').scrollIntoView(); });
    }
    $('sort').addEventListener('change', function () { st.sort = this.value; draw(); });
    draw();
  }

  /* ---------- product page ---------- */
  function product() {
    var el = $('pdp'); if (!el) return;
    var st, p;
    function info() {
      var colour = p.sw[st.c] || '';
      $('info').innerHTML =
        '<span class="kick">' + esc(p.col) + '</span><h1>' + esc(p.n) + '</h1><div class="price">' + money(priceOf(p, st.size)) + '</div><p>' + esc(p.d) + '</p>' +
        (p.sw.length > 1 ? '<div class="opt"><span>Colour: ' + colour + '</span><div class="chips col" id="pCol">' + p.sw.map(function (c, i) { return '<button type="button" data-c="' + i + '" aria-pressed="' + (i === st.c) + '" aria-label="' + c + '" title="' + c + '" style="background:' + COL[c] + '"></button>'; }).join('') + '</div></div>' : '') +
        (p.sized ? '<div class="opt"><span>Size</span><div class="chips txt">' + ['single', 'queen', 'king'].map(function (s) { return '<button type="button" data-size="' + s + '" aria-pressed="' + (s === st.size) + '">' + s.charAt(0).toUpperCase() + s.slice(1) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="One fewer">&minus;</button><span>' + st.q + '</span><button type="button" data-q="1" aria-label="One more">+</button></div><button type="button" class="btn" data-buy>Add to bag</button></div>' +
        '<button type="button" class="tlink" data-wish="' + p.id + '" aria-pressed="' + (wish.read().indexOf(p.id) > -1) + '" style="align-self:flex-start;border-width:0 0 1px">Save for later</button>' +
        '<div class="acc"><details open><summary>Material and details</summary><div>' + esc(p.mat) + '. ' + esc(p.col) + ' collection.</div></details>' +
        '<details><summary>Care</summary><div>Machine wash cool with like colours. Line dry in shade. Warm iron if needed. Do not bleach.</div></details>' +
        '<details><summary>Delivery and returns</summary><div>Free delivery across Pakistan. Cash on delivery available. See <a href="shipping-delivery.html">Shipping &amp; Delivery</a> and <a href="returns-exchange.html">Returns &amp; Exchange</a>.</div></details></div>';
      var tint = st.c ? COL[colour] : p.t || '', m = $('shot');
      m.classList.toggle('tint', !!tint); m.style.setProperty('--t', tint || 'transparent');
      st.tint = tint;
    }
    function load() {
      p = byId(location.hash.slice(1)) || P[0]; st = { c: 0, size: 'queen', q: 1 };
      document.title = p.n + ' | Hemmings';
      $('crumbs').innerHTML = '<a href="index.html">Home</a><span>/</span><a href="' + CATPAGE[p.cat] + '">' + CATS[p.cat] + '</a><span>/</span><span>' + esc(p.n) + '</span>';
      var shots = [p.img, p.img2 || 'r_fabric', p.cat === 'towels' ? 'r_bath5' : 'r_room'].filter(function (s, i, a) { return a.indexOf(s) === i; });
      $('gal').innerHTML = '<div class="main" id="shot"><img id="shotImg" src="img/' + shots[0] + '.jpg" alt="' + esc(p.n) + '" style="object-position:' + (p.pos || '50% 50%') + '"></div><div class="thumbs">' + shots.map(function (s, i) { return '<button type="button" data-shot="' + s + '" aria-pressed="' + (i === 0) + '" aria-label="View ' + (i + 1) + '"><img src="img/' + s + '.jpg" alt=""></button>'; }).join('') + '</div>';
      info();
      fill($('also'), P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4));
      window.scrollTo(0, 0);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c],[data-size],[data-q],[data-buy],[data-shot]'); if (!b) return;
      if (b.dataset.shot) { $('shotImg').src = 'img/' + b.dataset.shot + '.jpg'; all('[data-shot]', el).forEach(function (t) { t.setAttribute('aria-pressed', t === b); }); return; }
      if (b.dataset.c) st.c = +b.dataset.c;
      else if (b.dataset.size) st.size = b.dataset.size;
      else if (b.dataset.q) st.q = Math.max(1, Math.min(10, st.q + +b.dataset.q));
      else { addProduct(p, { colour: p.sw[st.c], size: st.size, qty: st.q, t: st.tint }); return; }
      info();
    });
    window.addEventListener('hashchange', load);
    load();
  }

  /* ---------- bag page ---------- */
  function drawSaved() {
    var el = $('savedGrid'); if (!el) return;
    var list = wish.read().map(byId).filter(Boolean);
    $('saved').hidden = !list.length; fill(el, list);
  }
  function bagPage() {
    var el = $('lines'); if (!el) return;
    function draw() {
      var b = bag.read(), sub = b.reduce(function (n, l) { return n + l.qty * l.price; }, 0);
      el.innerHTML = b.length ? b.map(function (l, i) {
        var name = l.id ? '<a href="product.html#' + l.id + '">' + esc(l.name) + '</a>' : esc(l.name);
        return '<div class="line"><div class="th" style="position:relative"><img src="img/' + l.img + '.jpg" alt="">' + (l.t ? '<i style="position:absolute;inset:0;mix-blend-mode:multiply;background:' + l.t + '"></i>' : '') + '</div><div><h3>' + name + '</h3><small>' + esc(l.variant) + '</small><button type="button" class="rm" data-rm="' + i + '">Remove</button></div>' +
          '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-i="' + i + '" data-d="-1" aria-label="One fewer">&minus;</button><span>' + l.qty + '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="One more">+</button></div><strong>' + money(l.qty * l.price) + '</strong></div>';
      }).join('') : '<p class="none">Your bag is empty.<br><br><a class="btn" href="bestsellers.html">Shop bestsellers</a></p>';
      $('summary').hidden = !b.length;
      $('summary').innerHTML = '<h2>Order summary</h2><dl><dt>Subtotal</dt><dd>' + money(sub) + '</dd><dt>Delivery</dt><dd>Free</dd></dl><div class="tot"><span>Total</span><span>' + money(sub) + '</span></div><button type="button" class="btn" data-checkout>Proceed to checkout</button><p class="note" id="coNote" role="status"></p>';
    }
    $('bagWrap').addEventListener('click', function (e) {
      var t = e.target.closest('[data-rm],[data-d],[data-checkout]'); if (!t) return;
      var b = bag.read().slice();
      if ('checkout' in t.dataset) { $('coNote').textContent = 'Checkout opens on the store itself. This preview stops here.'; return; }
      if (t.dataset.rm) b.splice(+t.dataset.rm, 1);
      else { var i = +t.dataset.i; b[i] = Object.assign({}, b[i], { qty: b[i].qty + +t.dataset.d }); if (b[i].qty < 1) b.splice(i, 1); }
      bag.write(b); draw();
    });
    draw(); drawSaved();
    if (location.hash === '#saved' && !$('saved').hidden) $('saved').scrollIntoView();
  }

  /* ---------- forms on the help pages (nothing is sent in this preview) ---------- */
  var contact = $('contactForm');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!contact.checkValidity()) { $('formNote').textContent = 'Please add your name, a valid email address and a message.'; return; }
    contact.reset(); $('formNote').textContent = 'Thank you. In this preview the message is not sent anywhere.';
  });
  var track = $('trackForm');
  if (track) track.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!track.checkValidity()) { $('trackNote').textContent = 'Please add your order number and phone number.'; return; }
    $('trackNote').textContent = 'A sample of what a customer will see. Live tracking connects to the store and courier.';
    $('trackSteps').hidden = false;
  });

  hero(); bestsellers(); sheetRows(); builder(); film(); listing(); product(); bagPage();
  paint(); reveal();
})();
