// Kelola data barang: Input atau edit data barang -> Simpan data barang.
(function () {
  var $ = Utils.$;
  var esc = Utils.esc;
  var rp = Utils.rp;

  Views.barang = {
    render: async function (main) {
      var barang = (await Api.barang()).data;
      var editId = null;

      function gambar() {
        var e = barang.find(function (b) { return b.id === editId; });
        main.innerHTML =
          '<h1>Data Barang</h1><div class="split wide-r">' +
          '<form id="fBarang" class="panel" autocomplete="off"><h2>' + (e ? 'Ubah barang' : 'Tambah barang') + '</h2>' +
          '<label for="bKode" style="margin-top:0">Kode</label><input id="bKode" required maxlength="30" value="' + (e ? esc(e.kode) : '') + '">' +
          '<label for="bNama">Nama barang</label><input id="bNama" required maxlength="150" value="' + (e ? esc(e.nama) : '') + '">' +
          '<label for="bHarga">Harga (Rp)</label><input id="bHarga" type="number" min="0" required value="' + (e ? e.harga : '') + '">' +
          '<label for="bStok">Stok awal</label><input id="bStok" type="number" min="0" required value="' + (e ? e.stok : 0) + '"' + (e ? ' disabled' : '') + '>' +
          (e ? '<p class="muted small">Jumlah stok diubah lewat menu Stok.</p>' : '') +
          '<div id="notif"></div>' +
          '<div class="row"><button class="btn primary" type="submit" id="btnSimpan">Simpan data barang</button>' +
          (e ? '<button class="btn" type="button" data-act="batal">Batal</button>' : '') + '</div></form>' +
          '<section class="panel"><h2>Daftar barang</h2><div class="scroll"><table><thead><tr>' +
          '<th>Kode</th><th>Nama</th><th class="num">Harga</th><th class="num">Stok</th><th></th></tr></thead><tbody>' +
          barang.map(function (b) {
            return '<tr><td>' + esc(b.kode) + '</td><td>' + esc(b.nama) + '</td><td class="num">' + rp(b.harga) +
              '</td><td class="num">' + b.stok + '</td><td><button class="btn sm" data-act="edit" data-id="' + b.id + '">Ubah</button></td></tr>';
          }).join('') +
          '</tbody></table></div></section></div>';
      }

      main.addEventListener('click', function (e) {
        var el = e.target.closest('[data-act]');
        if (!el) return;
        if (el.dataset.act === 'edit') { editId = Number(el.dataset.id); gambar(); }
        if (el.dataset.act === 'batal') { editId = null; gambar(); }
      });

      main.addEventListener('submit', async function (e) {
        e.preventDefault();
        var data = {
          kode: $('#bKode').value.trim(),
          nama: $('#bNama').value.trim(),
          harga: Number($('#bHarga').value),
        };
        $('#btnSimpan').disabled = true;
        try {
          var res = editId ? await Api.ubahBarang(editId, data) : await Api.tambahBarang(Object.assign(data, { stok: Number($('#bStok').value) }));
          barang = (await Api.barang()).data;
          editId = null;
          gambar();
          Utils.toast(res.message || 'Data barang disimpan.');
        } catch (err) {
          $('#btnSimpan').disabled = false;
          $('#notif').innerHTML = '<div class="alert bad" role="alert">' + esc(err.message) + '</div>';
        }
      });

      gambar();
    },
  };
})();
