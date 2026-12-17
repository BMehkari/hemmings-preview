// Hemmings version 11 refined: checkout, order confirmation, accounts and order tracking.
// PREVIEW ONLY. Everything stays in this browser (localStorage). Nothing is sent and no money is taken,
// no card or wallet details are asked for, and accounts use no passwords.
(function () {
  var HR = window.HR, $ = HR.$, all = HR.all, esc = HR.esc, money = HR.money;
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem('hemmings.r.' + k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem('hemmings.r.' + k, JSON.stringify(v)); } catch (e) {} };
  var user = function () { var u = read('user', null); return u && u.email ? u : null; };
  var orders = function () { return read('orders', []); };
  var addresses = function () { return read('addresses', []); };
  var same = function (a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase(); };
  var mine = function (list) { var u = user(); return u ? list.filter(function (x) { return same(x.email, u.email); }) : []; };

  var PAY = { cod: 'Cash on delivery', card: 'Debit or credit card', bank: 'Bank transfer', wallet: 'JazzCash / Easypaisa' };
  var CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Hyderabad', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Sukkur', 'Abbottabad', 'Bahawalpur', 'Other'];
  var MAJOR = ['Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Hyderabad'];
  // proposed delivery times, the same as on the Shipping & Delivery page
  var days = function (city) { return city === 'Karachi' ? '2 to 3 working days' : MAJOR.indexOf(city) > -1 ? '3 to 5 working days' : '4 to 7 working days'; };
  var isMobile = function (v) { return /^(\+?92|0)3\d{9}$/.test(String(v).replace(/[\s-]/g, '')); };
  var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()); };
  var when = function (iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- form fields, with their own error line ---------- */
  function field(name, label, o) {
    o = o || {};
    var id = (o.prefix || 'f-') + name, attr = ' id="' + id + '" name="' + name + '"' + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.optional ? '' : ' required');
    var input = o.options
      ? '<select' + attr + '><option value="">Choose</option>' + o.options.map(function (v) { return '<option' + (v === o.value ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>'
      : o.rows ? '<textarea' + attr + ' rows="' + o.rows + '" maxlength="240">' + esc(o.value || '') + '</textarea>'
        : '<input type="' + (o.type || 'text') + '"' + attr + ' value="' + esc(o.value || '') + '" maxlength="' + (o.max || 90) + '">';
    return '<div class="fld' + (o.wide ? ' wide' : '') + '"><label for="' + id + '">' + label + (o.optional ? ' <em>optional</em>' : '') + '</label>' + input + '<small class="err" id="' + id + '-e"></small></div>';
  }
  // returns true when every named rule passes; otherwise writes the message under the field and moves to the first one
  function check(form, rules) {
    var first = null, note = form.querySelector('.note');
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name]; if (!el) return;
      var msg = rules[name](el.value.trim()), out = $(el.id + '-e');
      el.setAttribute('aria-invalid', !!msg);
      if (out) out.textContent = msg || '';
      if (msg && out) el.setAttribute('aria-describedby', out.id);
      // a form with no line under each field says it in its own note
      if (msg && !out && !first && note) note.textContent = msg;
      if (msg) first = first || el;
    });
    if (first) first.focus();
    return !first;
  }
  // a field's message goes as soon as it is edited
  document.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') !== 'true') return;
    e.target.setAttribute('aria-invalid', 'false');
    var out = $(e.target.id + '-e'); if (out) out.textContent = '';
  });
  var need = function (what) { return function (v) { return v ? '' : 'Please add ' + what + '.'; }; };
  var emailRule = function (v) { return isEmail(v) ? '' : 'Please add a valid email address.'; };
  var mobileRule = function (v) { return isMobile(v) ? '' : 'Please add a mobile number like 03XX XXXXXXX.'; };
  var values = function (form) { var o = {}; [].forEach.call(form.elements, function (e) { if (e.name) o[e.name] = e.type === 'checkbox' ? e.checked : e.type === 'radio' ? (form.querySelector('[name="' + e.name + '"]:checked') || {}).value : e.value.trim(); }); return o; };

  /* ---------- order lines, used on every order page ---------- */
  function lines(items) {
    return '<ul class="olines">' + items.map(function (l) {
      return '<li><span class="th"><img src="img/' + l.img + '.jpg" alt="">' + (l.t ? '<i style="background:' + l.t + '"></i>' : '') + '<b>' + l.qty + '</b></span><span><strong>' + esc(l.name) + '</strong><small>' + esc(l.variant) + '</small></span><span class="pr">' + money(l.qty * l.price) + '</span></li>';
    }).join('') + '</ul>';
  }
  var totals = function (sum) { return '<dl class="totals"><dt>Subtotal</dt><dd>' + money(sum) + '</dd><dt>Delivery</dt><dd>Free</dd><dt class="tot">Total</dt><dd class="tot">' + money(sum) + '</dd></dl>'; };

  /* ---------- checkout ---------- */
  function checkout() {
    var el = $('checkout'); if (!el) return;
    var bag = HR.bag.read(), u = user();
    if (!bag.length) { el.innerHTML = '<div class="empty"><p>Your bag is empty, so there is nothing to check out yet.</p><a class="btn" href="bestsellers.html">Shop bestsellers</a></div>'; return; }
    var sum = bag.reduce(function (n, l) { return n + l.qty * l.price; }, 0), saved = mine(addresses()), def = saved[0] || {};
    var pay = function (k, title, line, more, on) {
      return '<div class="pay"><label><input type="radio" name="pay" value="' + k + '"' + (on ? ' checked' : '') + '><span><b>' + title + '</b><small>' + line + '</small></span></label><div class="pmore" data-for="' + k + '"' + (on ? '' : ' hidden') + '>' + more + '</div></div>';
    };
    el.innerHTML =
      '<form class="co-form" id="coForm" novalidate>' +
        '<section class="co-step"><h2><i>1</i>Contact</h2>' +
          (u ? '<p class="who">Signed in as <b>' + esc(u.name || u.email) + '</b> · <a href="account.html">My account</a></p>' : '<p class="who">Have an account? <a href="login.html?next=checkout.html">Sign in</a>. Or carry on as a guest.</p>') +
          '<div class="grid">' + field('email', 'Email address', { type: 'email', auto: 'email', value: u && u.email }) + field('phone', 'Mobile number', { type: 'tel', auto: 'tel', mode: 'tel', ph: '03XX XXXXXXX', value: def.phone || (u && u.phone) }) + '</div></section>' +
        '<section class="co-step"><h2><i>2</i>Delivery address</h2>' +
          (saved.length ? '<div class="fld wide"><label for="f-saved">Saved addresses</label><select id="f-saved">' + saved.map(function (a, i) { return '<option value="' + i + '">' + esc(a.name + ', ' + a.line + ', ' + a.city) + '</option>'; }).join('') + '<option value="new">A new address</option></select></div>' : '') +
          '<div class="grid">' + field('name', 'Full name', { auto: 'name', wide: true, value: def.name || (u && u.name) }) + field('line', 'House, street and area', { auto: 'street-address', wide: true, value: def.line, max: 160 }) +
          field('city', 'City', { options: CITIES, value: def.city }) + field('postal', 'Postal code', { auto: 'postal-code', mode: 'numeric', optional: true, value: def.postal, max: 10 }) + '</div>' +
          (u ? '<label class="ck"><input type="checkbox" name="keep" checked> Save this address to my account</label>' : '') + '</section>' +
        '<section class="co-step"><h2><i>3</i>Delivery</h2><div class="ship"><span><b>Standard delivery</b><small id="eta">Choose your city to see the delivery time.</small></span><strong>Free</strong></div>' +
          '<label class="ck"><input type="checkbox" name="gift" id="gift"> This is a gift: add a note and leave prices off the slip</label><div id="giftNote" hidden>' + field('note', 'Gift note', { rows: 3, optional: true, wide: true }) + '</div></section>' +
        '<section class="co-step"><h2><i>4</i>Payment</h2><div class="pays">' +
          pay('cod', 'Cash on delivery', 'Pay the courier when your parcel arrives.', 'Please keep the amount of ' + money(sum) + ' ready for the courier.', true) +
          pay('card', 'Debit or credit card', 'Visa and Mastercard.', 'After you place the order you are taken to a secure payment page to enter your card. No card details are asked for here.') +
          pay('bank', 'Bank transfer', 'Pay from your banking app, then send us the receipt.', 'Account title [ACCOUNT TITLE], bank [BANK NAME], IBAN [IBAN]. Send the receipt to [CUSTOMER CARE EMAIL] with your order number. We dispatch once the payment arrives.') +
          pay('wallet', 'JazzCash or Easypaisa', 'Approve the payment on your phone.', 'You will receive a payment request on the mobile number above. Your PIN is entered only in your wallet app.') +
        '</div></section>' +
        '<button type="submit" class="btn wide">Place order · ' + money(sum) + '</button>' +
        '<p class="fine">By placing your order you accept our <a href="terms.html">Terms &amp; Conditions</a> and <a href="privacy.html">Privacy Policy</a>.</p>' +
        '<p class="fine prev">Preview: no order is sent and no money is taken.</p>' +
      '</form>' +
      '<aside class="co-sum"><details id="coDetails"' + (window.innerWidth > 860 ? ' open' : '') + '><summary><span>Order summary</span><b>' + money(sum) + '</b></summary>' + lines(bag) + totals(sum) + '<a class="tlink" href="bag.html">Edit bag</a></details></aside>';

    var form = $('coForm');
    var eta = function () { var c = form.elements.city.value; $('eta').textContent = c ? 'Arrives in ' + days(c) + '.' : 'Choose your city to see the delivery time.'; };
    eta();
    form.addEventListener('change', function (e) {
      if (e.target.name === 'city') eta();
      if (e.target.name === 'pay') all('.pmore', form).forEach(function (m) { m.hidden = m.dataset.for !== e.target.value; });
      if (e.target.name === 'gift') $('giftNote').hidden = !e.target.checked;
      if (e.target.id === 'f-saved') {
        var a = e.target.value === 'new' ? {} : saved[+e.target.value];
        ['name', 'line', 'city', 'postal'].forEach(function (k) { form.elements[k].value = a[k] || ''; });
        if (a.phone) form.elements.phone.value = a.phone;
        eta();
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check(form, { email: emailRule, phone: mobileRule, name: need('your full name'), line: need('your address'), city: need('your city') })) return;
      var v = values(form), all_ = orders(), no;
      do { no = 'HM-' + Math.floor(100000 + Math.random() * 900000); } while (all_.some(function (o) { return o.no === no; }));
      if (u && v.keep) {
        var book = addresses();
        if (!book.some(function (a) { return same(a.email, u.email) && same(a.line, v.line) && a.city === v.city; })) write('addresses', book.concat({ id: String(Date.now()), email: u.email, name: v.name, phone: v.phone, line: v.line, city: v.city, postal: v.postal }));
      }
      write('orders', [{ no: no, at: new Date().toISOString(), email: v.email, phone: v.phone, name: v.name, line: v.line, city: v.city, postal: v.postal, pay: v.pay, gift: !!v.gift, note: v.gift ? v.note : '', items: bag, total: sum }].concat(all_));
      HR.bag.write([]);
      location.href = 'order-confirmed.html#' + no;
    });
  }

  /* ---------- order confirmed ---------- */
  var NEXT = {
    cod: 'Pay the courier in cash when your parcel arrives.',
    card: 'On the live store you go to a secure page to pay by card. This preview takes no payment.',
    bank: 'Transfer the total to [ACCOUNT TITLE], [BANK NAME], IBAN [IBAN], and send the receipt to [CUSTOMER CARE EMAIL] with your order number.',
    wallet: 'On the live store a payment request is sent to your mobile for you to approve. This preview takes no payment.'
  };
  function confirmed() {
    var el = $('confirmed'); if (!el) return;
    var o = orders().filter(function (x) { return x.no === location.hash.slice(1); })[0];
    if (!o) { el.innerHTML = '<div class="empty"><p>There is no order to show here.</p><a class="btn" href="bestsellers.html">Continue shopping</a></div>'; return; }
    el.innerHTML =
      '<header class="done-hd">' + HR.door('fine') + '<p class="kick">Order ' + o.no + '</p><h1>Thank you, ' + esc(o.name.split(' ')[0]) + '</h1><p>Your order is in. We will confirm it by email and SMS.</p></header>' +
      '<div class="done-grid"><div class="done-info">' +
        '<div><h2>Payment</h2><p><b>' + PAY[o.pay] + '</b><br>' + NEXT[o.pay] + '</p></div>' +
        '<div><h2>Delivery</h2><p>' + esc(o.name) + '<br>' + esc(o.line) + '<br>' + esc(o.city) + (o.postal ? ' ' + esc(o.postal) : '') + ', Pakistan<br>Arrives in ' + days(o.city) + '.</p></div>' +
        (o.gift ? '<div><h2>Gift</h2><p>Prices are left off the slip.' + (o.note ? '<br>Note: ' + esc(o.note) : '') + '</p></div>' : '') +
        '<div class="acts"><a class="btn" href="order-tracking.html?order=' + o.no + '">Track order</a><a class="btn ghost" href="index.html">Continue shopping</a></div>' +
        (user() ? '' : '<p class="fine"><a href="login.html?mode=new&amp;next=account.html">Create an account</a> with ' + esc(o.email) + ' to keep this order and your address.</p>') +
        '<p class="fine prev">Preview: no order was sent and no money was taken.</p>' +
      '</div><aside class="co-sum">' + lines(o.items) + totals(o.total) + '</aside></div>';
  }

  /* ---------- sign in and register: a one-time code by email, as Shopify's accounts do, so no passwords ---------- */
  function auth() {
    var el = $('auth'); if (!el) return;
    var q = new URLSearchParams(location.search), next = q.get('next') === 'checkout.html' ? 'checkout.html' : 'account.html', mode = q.get('mode') === 'new' ? 'new' : 'in', who = null;
    if (user()) { location.replace(next); return; }
    function draw() {
      var isNew = mode === 'new';
      el.innerHTML =
        '<div class="au-pic"><img src="img/r_comfort.jpg" alt=""></div><div class="au-box">' +
        (who
          ? '<h1>Check your email</h1><p class="sub">Enter the 6-digit code sent to <b>' + esc(who.email) + '</b>.</p>' +
            '<form id="codeForm" novalidate><div class="grid">' + field('code', 'Code', { auto: 'one-time-code', mode: 'numeric', wide: true, max: 6 }) + '</div><button type="submit" class="btn wide">' + (isNew ? 'Create account' : 'Sign in') + '</button></form>' +
            '<button type="button" class="tlink" data-back>Use a different email</button><p class="fine prev">Preview: no email is sent. Any six digits will do.</p>'
          : '<div class="seg" role="group" aria-label="Sign in or register"><button type="button" data-mode="in" aria-pressed="' + !isNew + '">Sign in</button><button type="button" data-mode="new" aria-pressed="' + isNew + '">Create account</button></div>' +
            '<h1>' + (isNew ? 'Create your account' : 'Welcome back') + '</h1><p class="sub">' + (isNew ? 'Keep your orders, addresses and saved pieces in one place.' : 'Sign in to follow your orders and check out faster.') + ' We email you a code, so there is no password to remember.</p>' +
            '<form id="auForm" novalidate><div class="grid">' +
              (isNew ? field('name', 'Full name', { auto: 'name', wide: true }) : '') +
              field('email', 'Email address', { type: 'email', auto: 'email', wide: true }) +
              (isNew ? field('phone', 'Mobile number', { type: 'tel', auto: 'tel', mode: 'tel', ph: '03XX XXXXXXX', wide: true, optional: true }) : '') +
            '</div><button type="submit" class="btn wide">Email me a code</button></form>' +
            (next === 'checkout.html' ? '<p class="fine"><a href="checkout.html">Continue to checkout as a guest</a></p>' : '')) +
        '</div>';
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode]');
      if (b && b.dataset.mode !== mode) { mode = b.dataset.mode; draw(); }
      else if (e.target.closest('[data-back]')) { who = null; draw(); }
    });
    el.addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      if (form.id === 'auForm') {
        var rules = { email: emailRule };
        if (mode === 'new') rules = { name: need('your name'), email: emailRule, phone: function (v) { return !v || isMobile(v) ? '' : 'Please add a mobile number like 03XX XXXXXXX.'; } };
        if (!check(form, rules)) return;
        who = values(form); draw(); $('f-code').focus();
      } else {
        if (!check(form, { code: function (v) { return /^\d{6}$/.test(v) ? '' : 'Please enter the 6-digit code.'; } })) return;
        var known = read('people', []).filter(function (p) { return same(p.email, who.email); })[0];
        var u = { email: who.email, name: who.name || (known && known.name) || who.email.split('@')[0], phone: who.phone || (known && known.phone) || '' };
        write('user', u);
        write('people', read('people', []).filter(function (p) { return !same(p.email, u.email); }).concat(u));
        location.href = next;
      }
    });
    draw();
  }

  /* ---------- my account ---------- */
  function account() {
    var el = $('account'); if (!el) return;
    if (!user()) { location.replace('login.html?next=account.html'); return; }
    var editing = null;
    var VIEWS = [['overview', 'Overview'], ['orders', 'My orders'], ['addresses', 'Addresses'], ['details', 'My details'], ['saved', 'Saved pieces']];
    var orderCard = function (o) {
      return '<article class="ocard"><header><div><b>' + o.no + '</b><small>' + when(o.at) + ' · ' + PAY[o.pay] + '</small></div><span class="status">Confirmed</span></header>' + lines(o.items) +
        '<footer><strong>' + money(o.total) + '</strong><a class="tlink" href="order-tracking.html?order=' + o.no + '">Track</a></footer></article>';
    };
    var addrCard = function (a) {
      return '<article class="acard"><p><b>' + esc(a.name) + '</b><br>' + esc(a.line) + '<br>' + esc(a.city) + (a.postal ? ' ' + esc(a.postal) : '') + '<br>' + esc(a.phone) + '</p><div><button type="button" data-edit="' + a.id + '">Edit</button><button type="button" data-del="' + a.id + '">Remove</button></div></article>';
    };
    var none = function (text, href, label) { return '<div class="empty"><p>' + text + '</p><a class="btn" href="' + href + '">' + label + '</a></div>'; };
    function body(view, u) {
      var os = mine(orders()), as = mine(addresses());
      if (view === 'orders') return '<h2>My orders</h2>' + (os.length ? os.map(orderCard).join('') : none('You have no orders yet.', 'bestsellers.html', 'Shop bestsellers'));
      if (view === 'addresses') {
        var a = editing && editing !== 'new' ? as.filter(function (x) { return x.id === editing; })[0] || {} : {};
        return '<h2>Addresses</h2>' + (editing
          ? '<form class="co-form" id="addrForm" novalidate><div class="grid">' + field('name', 'Full name', { auto: 'name', wide: true, value: a.name || u.name }) + field('phone', 'Mobile number', { type: 'tel', auto: 'tel', mode: 'tel', ph: '03XX XXXXXXX', wide: true, value: a.phone || u.phone }) +
            field('line', 'House, street and area', { auto: 'street-address', wide: true, value: a.line, max: 160 }) + field('city', 'City', { options: CITIES, value: a.city }) + field('postal', 'Postal code', { auto: 'postal-code', mode: 'numeric', optional: true, value: a.postal, max: 10 }) +
            '</div><div class="acts"><button type="submit" class="btn">Save address</button><button type="button" class="btn ghost" data-cancel>Cancel</button></div></form>'
          : (as.length ? '<div class="acards">' + as.map(addrCard).join('') + '</div>' : '<p class="muted">No saved addresses yet.</p>') + '<button type="button" class="btn ghost" data-edit="new">Add an address</button>');
      }
      if (view === 'details') return '<h2>My details</h2><form class="co-form" id="meForm" novalidate><div class="grid">' + field('name', 'Full name', { auto: 'name', wide: true, value: u.name }) + '<div class="fld wide"><label>Email address</label><input type="email" value="' + esc(u.email) + '" disabled><small class="hint">Your sign-in email.</small></div>' +
        field('phone', 'Mobile number', { type: 'tel', auto: 'tel', mode: 'tel', ph: '03XX XXXXXXX', wide: true, optional: true, value: u.phone }) + '</div><button type="submit" class="btn">Save changes</button><p class="note" id="meNote" role="status"></p></form>';
      if (view === 'saved') { return '<h2>Saved pieces</h2>' + (HR.wish.read().length ? '<div class="grid4 three" id="acSaved"></div>' : none('Tap the heart on any piece to keep it here.', 'bestsellers.html', 'Shop bestsellers')); }
      return '<h2>Hello, ' + esc(u.name.split(' ')[0]) + '</h2><div class="tiles">' +
        '<a href="#orders"><b>' + os.length + '</b><span>' + (os.length === 1 ? 'Order' : 'Orders') + '</span></a>' +
        '<a href="#addresses"><b>' + as.length + '</b><span>Saved ' + (as.length === 1 ? 'address' : 'addresses') + '</span></a>' +
        '<a href="#saved"><b>' + HR.wish.read().length + '</b><span>Saved pieces</span></a></div>' +
        (os.length ? '<h3>Latest order</h3>' + orderCard(os[0]) : none('Your orders will appear here.', 'bestsellers.html', 'Start shopping'));
    }
    function draw() {
      var u = user(), view = VIEWS.some(function (v) { return v[0] === location.hash.slice(1); }) ? location.hash.slice(1) : 'overview';
      el.innerHTML = '<nav class="ac-nav" aria-label="Account">' + VIEWS.map(function (v) { return '<a href="#' + v[0] + '"' + (v[0] === view ? ' aria-current="true"' : '') + '>' + v[1] + '</a>'; }).join('') + '<button type="button" data-out>Sign out</button></nav><div class="ac-body">' + body(view, u) + '</div>';
      if ($('acSaved')) HR.fill($('acSaved'), HR.wish.read().map(HR.byId).filter(Boolean));
    }
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-out],[data-edit],[data-del],[data-cancel]'); if (!t) return;
      if (t.hasAttribute('data-out')) { try { localStorage.removeItem('hemmings.r.user'); } catch (x) {} location.href = 'login.html'; return; }
      if (t.hasAttribute('data-edit')) editing = t.dataset.edit;
      else if (t.hasAttribute('data-del')) write('addresses', addresses().filter(function (a) { return a.id !== t.dataset.del; }));
      else editing = null;
      draw();
    });
    el.addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target, u = user(), v;
      if (form.id === 'addrForm') {
        if (!check(form, { name: need('a name'), phone: mobileRule, line: need('the address'), city: need('the city') })) return;
        v = values(form); v.email = u.email; v.id = editing === 'new' ? String(Date.now()) : editing;
        var book = addresses(), at = book.map(function (a) { return a.id; }).indexOf(v.id);
        if (at > -1) book[at] = v; else book.push(v);
        write('addresses', book); editing = null; draw();
      } else if (form.id === 'meForm') {
        if (!check(form, { name: need('your name'), phone: function (x) { return !x || isMobile(x) ? '' : 'Please add a mobile number like 03XX XXXXXXX.'; } })) return;
        v = values(form); u.name = v.name; u.phone = v.phone;
        write('user', u); write('people', read('people', []).filter(function (p) { return !same(p.email, u.email); }).concat(u));
        $('meNote').textContent = 'Saved.';
      }
    });
    window.addEventListener('hashchange', function () { editing = null; draw(); });
    draw();
  }

  /* ---------- order tracking ---------- */
  function tracking() {
    var form = $('trackForm'); if (!form) return;
    var asked = new URLSearchParams(location.search).get('order');
    var known = asked && orders().filter(function (o) { return o.no === asked; })[0];
    if (asked) form.elements.order.value = asked.slice(0, 20);
    if (known) form.elements.phone.value = known.phone;
    function show(o) {
      var steps = [['Order placed', 'We have received your order.'], ['Confirmed and packed', 'Your pieces are checked and boxed.'], ['Dispatched', 'Handed to the courier.'], ['Out for delivery', 'The courier calls before arriving.'], ['Delivered', 'Enjoy your new pieces.']];
      var reached = o ? 2 : 3;   // a real order has just been confirmed; the sample shows one on its way
      $('trackSteps').innerHTML = steps.map(function (s, i) { return '<li' + (i < reached ? ' class="done"' : '') + '><b>' + s[0] + '</b><span>' + s[1] + '</span></li>'; }).join('');
      $('trackSteps').hidden = false;
      $('trackItems').innerHTML = o ? '<h3>Order ' + o.no + ' · ' + when(o.at) + '</h3><p>Arrives in ' + days(o.city) + ' in ' + esc(o.city) + '.</p>' + lines(o.items) : '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check(form, { order: need('your order number'), phone: mobileRule })) { $('trackSteps').hidden = true; $('trackItems').innerHTML = ''; return; }
      var v = values(form), digits = function (s) { return String(s).replace(/\D/g, '').slice(-10); };
      var o = orders().filter(function (x) { return same(x.no, v.order) && digits(x.phone) === digits(v.phone); })[0];
      $('trackNote').textContent = o ? '' : 'No order with that number and phone was placed in this preview, so here is a sample of what a customer sees.';
      show(o);
    });
    if (known) show(known);
  }

  checkout(); confirmed(); auth(); account(); tracking();
})();
