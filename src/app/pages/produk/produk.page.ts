import { Component } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Produk } from '../../models/produk.model';
import { OfflineCacheService } from '../../services/offline-cache.service';
import { ProdukService } from '../../services/produk.service';
import { SyncService } from '../../services/sync.service';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage {
  daftarProduk: Produk[] = [];
  keyword = '';
  status$ = new BehaviorSubject('memuat');
  dariCache = false;
  pesanError = '';

  private semuaProduk: Produk[] = [];
  private bacaan?: Subscription;
  private syncSub?: Subscription;

  constructor(
    private produkservice: ProdukService,
    private cache: OfflineCacheService,
    private sync: SyncService,
  ) {}

  ionViewDidEnter() {
    // Saat koneksi kembali, SyncService mengirim data terbaru ke halaman ini
    this.syncSub?.unsubscribe();
    this.syncSub = this.sync.produkRefresh$.subscribe((data) => {
      this.semuaProduk = data;
      this.filterProduk();
      this.dariCache = false;
      this.status$.next('siap');
    });

    this.loadProduk();
  }

  ionViewWillLeave() {
    this.bacaan?.unsubscribe();
    this.syncSub?.unsubscribe();
  }

  loadProduk() {
    this.bacaan?.unsubscribe();
    this.status$.next('memuat');
    this.dariCache = false;
    this.pesanError = '';

    // Kalau browser jelas offline, langsung baca cache tanpa request
    if (!navigator.onLine) {
      void this.muatDariCache();
      return;
    }

    this.bacaan = this.produkservice.getAll().subscribe({
      next: async (data) => {
        this.semuaProduk = data;
        this.filterProduk();
        this.dariCache = false;
        this.status$.next('siap');

        // Simpan data server ke IndexedDB untuk dipakai saat offline
        try {
          await this.cache.simpanProduk(data);
        } catch {
          // Cache gagal ditulis tidak menghalangi daftar produk tampil
        }
      },
      error: () => void this.muatDariCache(),
    });
  }

  onSearch(event: any) {
    this.keyword = event.detail.value ?? '';
    this.filterProduk();
  }

  private async muatDariCache() {
    try {
      const data = await this.cache.ambilProduk();

      if (data.length > 0) {
        this.semuaProduk = data;
        this.filterProduk();
        this.dariCache = true;
        this.status$.next('siap');
        return;
      }

      this.pesanError =
        'Belum ada data produk tersimpan. Sambungkan internet lalu coba lagi.';
      this.status$.next('gagal');
    } catch {
      this.pesanError = 'Gagal membaca cache produk. Silakan coba lagi.';
      this.status$.next('gagal');
    }
  }

  private filterProduk() {
    const kata = this.keyword.trim().toLowerCase();
    this.daftarProduk = this.semuaProduk.filter((p) =>
      p.nama.toLowerCase().includes(kata),
    );
  }
}
