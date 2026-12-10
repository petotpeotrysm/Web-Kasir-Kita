// Fungsi bantu yang dipakai di semua halaman.
window.Views = {};

window.Utils = (function () {
  let toastTimer = null;

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  // Mencegah teks dari server disisipkan sebagai HTML (XSS).
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function rp(n) {
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  }

  function fmtWaktu(t) {
    return new Date(t).toLocaleString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  // Tanggal lokal dalam format YYYY-MM-DD (dipakai untuk filter laporan).
  function isoDate(date) {
    var d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return isoDate(d);
  }

  function toast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3000);
  }

  return { $: $, esc: esc, rp: rp, fmtWaktu: fmtWaktu, isoDate: isoDate, daysAgo: daysAgo, toast: toast };
})();
