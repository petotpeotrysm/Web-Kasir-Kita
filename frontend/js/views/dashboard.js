// Dashboard: ringkasan hari ini dan pintasan menu.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;
  var rp = Utils.rp;

  Views.dashboard = {
    render: async function (main, ctx) {
      var res = await Api.dashboard();
      var d = res.data;
      var isAdmin = ctx.user.role === 'admin';

      var shortcuts =
        '<button class="menu" data-go="transaksi"><b>Transaksi penjualan</b><small>Catat belanja dan cetak struk</small></button>' +
        (isAdmin
          ? '<button class="menu" data-go="barang"><b>Kelola data barang</b><small>Tambah atau ubah barang dan harga</small></button>' +
            '<button class="menu" data-go="stok"><b>Kelola stok barang</b><small>Tambah atau kurangi stok</small></button>' +
            '<button class="menu" data-go="laporan"><b>Laporan penjualan</b><small>Lihat penjualan per periode</small></button>'
          : '');

      main.innerHTML =
        '<h1>Halo, ' + esc(ctx.user.nama) + '</h1>' +
        '<p class="muted" style="margin:0">' +
        new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' +
        '<div class="stats">' +
        '<div class="stat"><span>Omzet hari ini</span><b>' + rp(d.omzet_hari_ini) + '</b></div>' +
        '<div class="stat"><span>Transaksi hari ini</span><b>' + d.transaksi_hari_ini + '</b></div>' +
        '<div class="stat"><span>Jenis barang</span><b>' + d.jumlah_barang + '</b></div>' +
        '<div class="stat"><span>Stok menipis</span><b>' + d.stok_menipis.length + '</b></div>' +
        '</div>' +
        '<div class="menus">' + shortcuts + '</div>' +
        '<section class="panel"><h2>Stok menipis (' + d.batas_menipis + ' atau kurang)</h2>' +
        (d.stok_menipis.length
          ? '<div class="scroll"><table><tbody>' +
            d.stok_menipis.map(function (b) {
              return '<tr><td>' + esc(b.nama) + '</td><td class="num"><span class="tag">sisa ' + b.stok + '</span></td></tr>';
            }).join('') +
            '</tbody></table></div>'
          : '<p class="muted" style="margin:0">Semua stok aman.</p>') +
        '</section>';
    },
  };
})();
