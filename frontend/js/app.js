// Kerangka aplikasi: menampilkan login atau menu, lalu memuat halaman yang dipilih.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;
  var app = document.getElementById('app');

  var MENU = [
    { id: 'dashboard', label: 'Dashboard', roles: ['admin', 'kasir'] },
    { id: 'transaksi', label: 'Transaksi', roles: ['admin', 'kasir'] },
    { id: 'barang', label: 'Data Barang', roles: ['admin'] },
    { id: 'stok', label: 'Stok', roles: ['admin'] },
    { id: 'laporan', label: 'Laporan', roles: ['admin'] },
  ];

  function menuFor(user) {
    return MENU.filter(function (m) { return m.roles.indexOf(user.role) > -1; });
  }

  function currentFromHash(user) {
    var name = location.hash.replace('#', '');
    var allowed = menuFor(user).some(function (m) { return m.id === name; });
    return allowed ? name : 'dashboard';
  }

  function showLogin(error) {
    Views.login.render(app, {
      error: error,
      onSuccess: function () {
        go('dashboard');
      },
    });
  }

  function go(view) {
    if (location.hash === '#' + view) showApp();
    else location.hash = '#' + view;
  }

  function logout() {
    Session.clear();
    location.hash = '';
    showLogin();
  }

  async function showApp() {
    var user = Session.getUser();
    if (!user || !Session.getToken()) return showLogin();

    var current = currentFromHash(user);
    app.innerHTML =
      '<header class="top"><div class="brand">Kasir Toko</div><nav>' +
      menuFor(user).map(function (m) {
        return '<button class="nav' + (m.id === current ? ' on' : '') + '" data-go="' + m.id + '">' + m.label + '</button>';
      }).join('') +
      '</nav><div class="who"><span>' + esc(user.nama) + ' <span class="chip">' + esc(user.role) + '</span></span>' +
      '<button class="btn ghost" data-logout>Keluar</button></div></header><main id="main"></main>';

    var main = $('#main');
    main.innerHTML = '<p class="muted state">Memuat…</p>';
    try {
      await Views[current].render(main, { user: user, go: go });
    } catch (err) {
      if (err.status === 401) return; // ditangani oleh event session-expired
      main.innerHTML = '<div class="alert bad" role="alert">' + esc(err.message || 'Gagal memuat halaman.') + '</div>' +
        '<button class="btn" data-go="' + current + '">Coba lagi</button>';
    }
  }

  app.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-go]');
    if (nav) return go(nav.dataset.go);
    if (e.target.closest('[data-logout]')) return logout();
  });

  window.addEventListener('hashchange', function () {
    if (Session.getUser()) showApp();
  });

  window.addEventListener('session-expired', function () {
    showLogin('Sesi kamu sudah berakhir. Silakan masuk lagi.');
  });

  showApp();
})();
