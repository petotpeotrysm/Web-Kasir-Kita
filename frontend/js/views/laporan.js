// Laporan penjualan: Pilih periode -> Ambil data transaksi -> Tampilkan laporan.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;
  var rp = Utils.rp;

  var PERIODE = [
    { v: '0', label: 'Hari ini' },
    { v: '6', label: '7 hari terakhir' },
    { v: '29', label: '30 hari terakhir' },
  ];

  Views.laporan = {
    render: async function (main) {
      main.innerHTML =
        '<h1>Laporan Penjualan</h1><section class="panel" style="margin-top:16px">' +
        '<label for="periode" style="margin-top:0">Periode laporan</label><select id="periode">' +
        PERIODE.map(function (p) { return '<option value="' + p.v + '"' + (p.v === '6' ? ' selected' : '') + '>' + p.label + '</option>'; }).join('') +
        '</select><div id="lap"></div></section>';

      async function muat() {
        var box = $('#lap');
        box.innerHTML = '<p class="muted state">Memuat…</p>';
        try {
          var hari = Number($('#periode').value);
          var d = (await Api.laporan(Utils.daysAgo(hari), Utils.daysAgo(0))).data;
          box.innerHTML =
            '<div class="stats"><div class="stat"><span>Jumlah transaksi</span><b>' + d.jumlah_transaksi + '</b></div>' +
            '<div class="stat"><span>Total penjualan</span><b>' + rp(d.total_penjualan) + '</b></div></div>' +
            (d.transaksi.length
              ? '<div class="scroll"><table><thead><tr><th>Waktu</th><th>No. transaksi</th><th>Barang</th><th>Kasir</th><th class="num">Total</th></tr></thead><tbody>' +
                d.transaksi.map(function (t) {
                  return '<tr><td>' + Utils.fmtWaktu(t.waktu) + '</td><td>' + esc(t.no_transaksi) + '</td><td>' +
                    (t.items || []).map(function (i) { return esc(i.nama_barang) + ' ×' + i.qty; }).join(', ') +
                    '</td><td>' + esc(t.kasir) + '</td><td class="num">' + rp(t.total) + '</td></tr>';
                }).join('') + '</tbody></table></div>'
              : '<p class="muted">Belum ada transaksi pada periode ini.</p>');
        } catch (err) {
          box.innerHTML = '<div class="alert bad" role="alert">' + esc(err.message) + '</div>';
        }
      }

      main.addEventListener('change', function (e) {
        if (e.target.id === 'periode') muat();
      });

      await muat();
    },
  };
})();
