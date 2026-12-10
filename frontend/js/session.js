// Menyimpan token login dan data pengguna di browser.
// Ini hanya kunci masuk (token) dari server, bukan data toko.
window.Session = (function () {
  var TOKEN_KEY = 'kasir.token';
  var USER_KEY = 'kasir.user';

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* abaikan */ }
  }

  function getToken() {
    return read(TOKEN_KEY);
  }

  function getUser() {
    try { return JSON.parse(read(USER_KEY)); } catch (e) { return null; }
  }

  function set(token, user) {
    write(TOKEN_KEY, token);
    write(USER_KEY, JSON.stringify(user));
  }

  function clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) { /* abaikan */ }
  }

  return { getToken: getToken, getUser: getUser, set: set, clear: clear };
})();
