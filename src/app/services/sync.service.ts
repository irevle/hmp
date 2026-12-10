import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Produk } from '../models/produk.model';
import { ProdukService } from './produk.service';
import { OfflineCacheService } from './offline-cache.service';

@Injectable({
  providedIn: 'root',
})
export class SyncService {
  // Event stream untuk memberitahu halaman saat data berhasil disinkronkan kembali
  readonly produkRefresh$ = new Subject<Produk[]>();
  private berjalan = false;

  constructor(
    private produkService: ProdukService,
    private cache: OfflineCacheService
  ) {
    this.listenNetwork();
  }

  private listenNetwork(): void {
    window.addEventListener('online', () => {
      this.syncSekarang();
    });
  }

  syncSekarang(): void {
    // Hindari request ganda kalau event online terpicu berkali-kali
    if (this.berjalan) {
      return;
    }
    this.berjalan = true;

    this.produkService.getAll().subscribe({
      next: async (data) => {
        try {
          await this.cache.simpanProduk(data);
        } catch {
          // Cache gagal ditulis tetap tidak boleh menghalangi data server tampil
        }
        this.produkRefresh$.next(data);
        this.berjalan = false;
      },
      error: () => {
        this.berjalan = false;
      },
    });
  }
}