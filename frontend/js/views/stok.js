// Kelola stok barang: Input perubahan stok -> Perbarui stok.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;

  Views.stok = {
    render: async function (main) {
      var barang, riwayat;

      async function muat() {
        var hasil = await Promise.all([Api.barang(), Api.riwayatStok()]);
        barang = hasil[0].data;
        riwayat = hasil[1].data;
      }

      function gambar(pilihId) {
        main.innerHTML =
          '<h1>Stok Barang</h1><div class="split wide-r">' +
          '<form id="fStok" class="panel"><h2>Perubahan stok</h2>' +
          '<label for="sBarang" style="margin-top:0">Barang</label><select id="sBarang">' +
          barang.map(function (b) {
            return '<option value="' + b.id + '"' + (b.id === pilihId ? ' selected' : '') + '>' + esc(b.nama) + ' (stok ' + b.stok + ')</option>';
          }).join('') + '</select>' +
          '<label for="sJumlah">Perubahan (+ tambah, − kurangi)</label>' +
          '<input id="sJumlah" type="number" step="1" required placeholder="contoh: 20 atau -5">' +
          '<label for="sKet">Keterangan (opsional)</label><input id="sKet" maxlength="150" placeholder="contoh: Barang masuk dari supplier">' +
          '<div id="notif"></div>' +
          '<div class="row"><button class="btn primary" type="submit" id="btnStok">Perbarui stok</button></div></form>' +
          '<section class="panel"><h2>Stok saat ini</h2><div class="scroll"><table><thead><tr><th>Nama</th><th class="num">Stok</th></tr></thead><tbody>' +
          barang.map(function (b) {
            return '<tr><td>' + esc(b.nama) + '</td><td class="num">' + b.stok + (b.stok <= 10 ? ' <span class="tag">menipis</span>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></div></section></div>' +
          '<section class="panel" style="margin-top:16px"><h2>Riwayat perubahan stok</h2>' +
          (riwayat.length
            ? '<div class="scroll"><table><thead><tr><th>Waktu</th><th>Barang</th><th class="num">Perubahan</th><th class="num">Stok akhir</th><th>Keterangan</th><th>Oleh</th></tr></thead><tbody>' +
              riwayat.map(function (r) {
                var cls = r.perubahan > 0 ? 'plus' : 'minus';
                return '<tr><td>' + Utils.fmtWaktu(r.created_at) + '</td><td>' + esc(r.nama_barang) +
                  '</td><td class="num ' + cls + '">' + (r.perubahan > 0 ? '+' : '') + r.perubahan +
                  '</td><td class="num">' + r.stok_sesudah + '</td><td>' + esc(r.keterangan || '') + '</td><td>' + esc(r.oleh) + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<p class="muted" style="margin:0">Belum ada perubahan stok.</p>') +
          '</section>';
      }

      main.addEventListener('submit', async function (e) {
        e.preventDefault();
        var barangId = Number($('#sBarang').value);
        var perubahan = parseInt($('#sJumlah').value, 10);
        if (!perubahan) {
          $('#notif').innerHTML = '<div class="alert bad" role="alert">Isi perubahan stok, misalnya 20 atau -5.</div>';
          return;
        }
        $('#btnStok').disabled = true;
        try {
          var res = await Api.ubahStok({ barang_id: barangId, perubahan: perubahan, keterangan: $('#sKet').value.trim() });
          await muat();
          gambar(barangId);
          Utils.toast(res.message);
        } catch (err) {
          $('#btnStok').disabled = false;
          $('#notif').innerHTML = '<div class="alert bad" role="alert">' + esc(err.message) + '</div>';
        }
      });

      await muat();
      gambar();
    },
  };
})();
