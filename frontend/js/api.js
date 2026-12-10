// Satu-satunya tempat frontend berbicara dengan backend.
window.Api = (function () {
  var base = window.APP_CONFIG.API_URL;

  function ApiError(status, message) {
    this.name = 'ApiError';
    this.status = status;
    this.message = message;
  }
  ApiError.prototype = Object.create(Error.prototype);

  async function request(method, path, body) {
    var headers = { 'Content-Type': 'application/json' };
    var token = Session.getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    var res;
    try {
      res = await fetch(base + path, {
        method: method,
        headers: headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (e) {
      throw new ApiError(0, 'Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.');
    }

    var json = null;
    try { json = await res.json(); } catch (e) { /* respons tanpa isi */ }

    if (res.status === 401 && token && path !== '/auth/login') {
      Session.clear();
      window.dispatchEvent(new Event('session-expired'));
    }

    if (!res.ok) {
      throw new ApiError(res.status, (json && json.message) || 'Terjadi kesalahan. Coba lagi.');
    }
    return json;
  }

  function query(params) {
    var qs = Object.keys(params || {})
      .filter(function (k) { return params[k] !== undefined && params[k] !== ''; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
      .join('&');
    return qs ? '?' + qs : '';
  }

  return {
    login: function (username, password) { return request('POST', '/auth/login', { username: username, password: password }); },
    dashboard: function () { return request('GET', '/dashboard'); },
    barang: function (q) { return request('GET', '/barang' + query({ q: q })); },
    tambahBarang: function (data) { return request('POST', '/barang', data); },
    ubahBarang: function (id, data) { return request('PUT', '/barang/' + id, data); },
    ubahStok: function (data) { return request('POST', '/stok', data); },
    riwayatStok: function () { return request('GET', '/stok/riwayat'); },
    buatTransaksi: function (data) { return request('POST', '/transaksi', data); },
    laporan: function (dari, sampai) { return request('GET', '/laporan/penjualan' + query({ dari: dari, sampai: sampai })); },
  };
})();
