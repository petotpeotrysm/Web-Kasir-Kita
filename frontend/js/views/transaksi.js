// Transaksi penjualan: pilih barang -> cek stok -> hitung total -> pembayaran -> kembalian -> struk.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;
  var rp = Utils.rp;

  Views.transaksi = {
    render: async function (main, ctx) {
      var res = await Api.barang();
      var barang = res.data;
      var cart = []; // [{ id, qty }]
      var sedangProses = false;

      function cari(id) {
        return barang.find(function (b) { return b.id === id; });
      }
      function qtyOf(id) {
        var c = cart.find(function (x) { return x.id === id; });
        return c ? c.qty : 0;
      }
      function total() {
        return cart.reduce(function (sum, c) { return sum + cari(c.id).harga * c.qty; }, 0);
      }
      function notif(type, msg) {
        $('#notif').innerHTML = msg ? '<div class="alert ' + type + '" role="alert">' + esc(msg) + '</div>' : '';
      }

      main.innerHTML =
        '<h1>Transaksi Penjualan</h1><div class="split">' +
        '<section class="panel"><h2>Pilih barang</h2>' +
        '<label for="cari" style="margin-top:0">Cari barang</label><input id="cari" placeholder="Nama atau kode barang">' +
        '<div id="daftar" class="items"></div></section>' +
        '<section class="panel"><h2>Keranjang</h2><div id="cart"></div>' +
        '<div class="sum"><span>Total</span><span id="total">Rp 0</span></div>' +
        '<label for="bayar">Uang dibayar</label>' +
        '<div class="pay"><input id="bayar" inputmode="numeric" placeholder="0" autocomplete="off">' +
        '<button class="btn" data-act="pas" type="button">Uang pas</button></div>' +
        '<div id="notif"></div>' +
        '<div class="row"><button class="btn primary" id="btnProses" data-act="proses" type="button">Proses pembayaran</button></div>' +
        '</section></div>';

      function gambarDaftar() {
        var q = $('#cari').value.toLowerCase();
        var list = barang.filter(function (b) { return (b.nama + ' ' + b.kode).toLowerCase().indexOf(q) > -1; });
        $('#daftar').innerHTML = list.length
          ? list.map(function (b) {
              return '<button class="item" data-act="add" data-id="' + b.id + '"' + (b.stok < 1 ? ' disabled' : '') + '>' +
                '<span><b>' + esc(b.nama) + '</b><small>' + esc(b.kode) + ' · stok ' + b.stok + '</small></span>' +
                '<span class="price">' + rp(b.harga) + '</span></button>';
            }).join('')
          : '<p class="muted">Barang tidak ditemukan.</p>';
      }

      function gambarKeranjang() {
        $('#cart').innerHTML = cart.length
          ? cart.map(function (c) {
              var b = cari(c.id);
              return '<div class="cart-row"><div><b>' + esc(b.nama) + '</b><div class="muted small">' + rp(b.harga) + '</div></div>' +
                '<div class="qty"><button data-act="dec" data-id="' + c.id + '" aria-label="Kurangi">−</button><span>' + c.qty +
                '</span><button data-act="inc" data-id="' + c.id + '" aria-label="Tambah">+</button></div>' +
                '<div class="price">' + rp(b.harga * c.qty) + '</div></div>';
            }).join('')
          : '<p class="muted">Keranjang kosong. Pilih barang di sebelah kiri.</p>';
        $('#total').textContent = rp(total());
      }

      // Stok tersedia? Jika tidak, tampilkan "stok tidak cukup".
      function setQty(id, qty) {
        var b = cari(id);
        if (qty > b.stok) {
          notif('bad', 'Stok ' + b.nama + ' tidak cukup. Tersedia ' + b.stok + '.');
          return;
        }
        cart = cart.filter(function (c) { return c.id !== id; });
        if (qty > 0) cart.push({ id: id, qty: qty });
        notif('', '');
        gambarKeranjang();
      }

      async function proses() {
        if (sedangProses) return;
        if (!cart.length) return notif('bad', 'Keranjang masih kosong. Pilih barang dulu.');

        var bayar = parseInt(($('#bayar').value || '').replace(/\D/g, ''), 10) || 0;
        if (bayar < total()) {
          return notif('warn', 'Pembayaran kurang ' + rp(total() - bayar) + '. Masukkan pembayaran lagi.');
        }

        sedangProses = true;
        $('#btnProses').disabled = true;
        try {
          var hasil = await Api.buatTransaksi({
            items: cart.map(function (c) { return { barang_id: c.id, qty: c.qty }; }),
            bayar: bayar,
          });
          tampilkanStruk(hasil.data);
        } catch (err) {
          notif('bad', err.message);
          sedangProses = false;
          $('#btnProses').disabled = false;
          // Muat ulang stok terbaru supaya daftar akurat.
          try { barang = (await Api.barang()).data; gambarDaftar(); } catch (e) { /* abaikan */ }
        }
      }

      function tampilkanStruk(t) {
        var d = document.createElement('div');
        d.className = 'overlay';
        d.innerHTML =
          '<div class="struk" role="dialog" aria-label="Struk"><h2>Kasir Toko</h2>' +
          '<div class="c">' + esc(t.no_transaksi) + '<br>' + Utils.fmtWaktu(t.waktu) + ' · ' + esc(t.kasir) + '</div><hr>' +
          t.items.map(function (i) {
            return '<div>' + esc(i.nama_barang) + '</div><div class="l"><span>' + i.qty + ' x ' +
              Number(i.harga).toLocaleString('id-ID') + '</span><span>' + Number(i.subtotal).toLocaleString('id-ID') + '</span></div>';
          }).join('') +
          '<hr><div class="l"><b>Total</b><b>' + rp(t.total) + '</b></div>' +
          '<div class="l"><span>Bayar</span><span>' + rp(t.bayar) + '</span></div>' +
          '<div class="l"><span>Kembali</span><span>' + rp(t.kembali) + '</span></div>' +
          '<hr><div class="c">Terima kasih</div>' +
          '<button class="btn no-print" data-act="cetak">Cetak struk</button>' +
          '<button class="btn primary no-print" data-act="selesai">Selesai</button></div>';
        d.addEventListener('click', function (e) {
          var act = e.target.getAttribute('data-act');
          if (act === 'cetak') window.print();
          if (act === 'selesai') {
            d.remove();
            ctx.go('dashboard');
          }
        });
        document.getElementById('app').appendChild(d);
      }

      main.addEventListener('click', function (e) {
        var el = e.target.closest('[data-act]');
        if (!el) return;
        var id = Number(el.dataset.id);
        switch (el.dataset.act) {
          case 'add':
          case 'inc': setQty(id, qtyOf(id) + 1); break;
          case 'dec': setQty(id, qtyOf(id) - 1); break;
          case 'pas': $('#bayar').value = total().toLocaleString('id-ID'); break;
          case 'proses': proses(); break;
        }
      });

      main.addEventListener('input', function (e) {
        if (e.target.id === 'cari') gambarDaftar();
        if (e.target.id === 'bayar') {
          var digits = e.target.value.replace(/\D/g, '');
          e.target.value = digits ? Number(digits).toLocaleString('id-ID') : '';
        }
      });

      gambarDaftar();
      gambarKeranjang();
    },
  };
})();
