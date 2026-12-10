// Halaman login: Masukkan username dan password -> Validasi login.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;

  Views.login = {
    render: function (app, opts) {
      opts = opts || {};

      app.innerHTML =
        '<div class="login"><form id="fLogin" class="panel login-card" autocomplete="off">' +
        '<h1>Kasir Toko</h1><p class="muted" style="margin:0">Masuk untuk membuka kasir.</p>' +
        (opts.error ? '<div class="alert bad" role="alert">' + esc(opts.error) + '</div>' : '') +
        '<label for="u">Username</label><input id="u" required autofocus>' +
        '<label for="p">Password</label><input id="p" type="password" required>' +
        '<button class="btn primary" type="submit" id="btnLogin">Masuk</button>' +
        '</form></div>';

      $('#fLogin').addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = $('#btnLogin');
        btn.disabled = true;
        btn.textContent = 'Memeriksa…';
        try {
          var res = await Api.login($('#u').value.trim(), $('#p').value);
          Session.set(res.data.token, res.data.user);
          if (opts.onSuccess) opts.onSuccess();
        } catch (err) {
          Views.login.render(app, { error: err.message, onSuccess: opts.onSuccess });
        }
      });
    },
  };
})();
