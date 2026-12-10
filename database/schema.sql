-- Web Kasir Kita - skema database (MySQL 8 / MariaDB 10.5+)
-- Jalankan sekali:  mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS web_kasir
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE web_kasir;

-- Pengguna aplikasi (admin dan kasir)
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nama          VARCHAR(100) NOT NULL,
  role          ENUM('admin', 'kasir') NOT NULL DEFAULT 'kasir',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB;

-- Data barang dan stok saat ini
CREATE TABLE IF NOT EXISTS barang (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode       VARCHAR(30)  NOT NULL,
  nama       VARCHAR(150) NOT NULL,
  harga      INT UNSIGNED NOT NULL,
  stok       INT          NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_barang_kode (kode),
  KEY idx_barang_nama (nama),
  CONSTRAINT chk_barang_stok CHECK (stok >= 0)
) ENGINE=InnoDB;

-- Riwayat setiap perubahan stok (stok awal, penjualan, koreksi)
CREATE TABLE IF NOT EXISTS stok_log (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  barang_id    INT UNSIGNED NOT NULL,
  user_id      INT UNSIGNED NOT NULL,
  perubahan    INT          NOT NULL,
  stok_sesudah INT          NOT NULL,
  keterangan   VARCHAR(150) NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_stok_log_barang (barang_id),
  KEY idx_stok_log_created (created_at),
  CONSTRAINT fk_stok_log_barang FOREIGN KEY (barang_id) REFERENCES barang (id),
  CONSTRAINT fk_stok_log_user   FOREIGN KEY (user_id)   REFERENCES users (id)
) ENGINE=InnoDB;

-- Transaksi penjualan (header)
CREATE TABLE IF NOT EXISTS transaksi (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  no_transaksi VARCHAR(30)  NULL,
  user_id      INT UNSIGNED NOT NULL,
  total        BIGINT UNSIGNED NOT NULL,
  bayar        BIGINT UNSIGNED NOT NULL,
  kembali      BIGINT UNSIGNED NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_transaksi_no (no_transaksi),
  KEY idx_transaksi_created (created_at),
  CONSTRAINT fk_transaksi_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

-- Rincian barang per transaksi.
-- nama_barang dan harga disalin saat transaksi, supaya laporan lama
-- tidak berubah ketika data barang diedit.
CREATE TABLE IF NOT EXISTS transaksi_item (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  transaksi_id INT UNSIGNED NOT NULL,
  barang_id    INT UNSIGNED NOT NULL,
  nama_barang  VARCHAR(150) NOT NULL,
  harga        INT UNSIGNED NOT NULL,
  qty          INT UNSIGNED NOT NULL,
  subtotal     BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_item_transaksi (transaksi_id),
  KEY idx_item_barang (barang_id),
  CONSTRAINT fk_item_transaksi FOREIGN KEY (transaksi_id) REFERENCES transaksi (id) ON DELETE CASCADE,
  CONSTRAINT fk_item_barang    FOREIGN KEY (barang_id)    REFERENCES barang (id)
) ENGINE=InnoDB;
