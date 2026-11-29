import { Component } from '@angular/core';
import { BehaviorSubject, forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { ProdukService } from '../../services/produk.service';
import { TransaksiService } from '../../services/transaksi.service';
import { Produk } from '../../models/produk.model';
import { AnimationController } from '@ionic/angular/lazy';

interface DashboardState {
  memuat: boolean;
  pesanError: string;
  jumlahProduk: number;
  totalHariIni: number;
  terlaris: Produk | null;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage {
  // Aplikasi tanpa zone.js: state dikirim lewat BehaviorSubject + async pipe
  state$ = new BehaviorSubject<DashboardState>({
    memuat: true,
    pesanError: '',
    jumlahProduk: 0,
    totalHariIni: 0,
    terlaris: null,
  });

  constructor(
    private produkService: ProdukService,
    private transaksiService: TransaksiService,
    private router: Router,
    private animationCtrl: AnimationController,
  ) {}

  ionViewDidEnter() {
    this.muatRingkasan();
    this.animasiMasuk();
  }

  muatRingkasan(): void {
    this.state$.next({ ...this.state$.value, memuat: true, pesanError: '' });

    forkJoin({
      produk: this.produkService.getAll(),
      transaksi: this.transaksiService.getAll(),
    }).subscribe({
      next: ({ produk, transaksi }) => {
        const item = this.transaksiService.cariTerlaris(transaksi);
        this.state$.next({
          memuat: false,
          pesanError: '',
          jumlahProduk: produk.length,
          totalHariIni: this.transaksiService.hitungTotalHariIni(transaksi),
          terlaris: item
            ? (produk.find((p) => Number(p.id) === Number(item.produkId)) ?? null)
            : null,
        });
        setTimeout(() => this.animasiTerlaris());
      },
      error: () => {
        this.state$.next({
          ...this.state$.value,
          memuat: false,
          pesanError:
            'Gagal memuat data dashboard. Pastikan server API (npm run api) menyala, lalu coba lagi.',
        });
      },
    });
  }

  bukaDetail(produkId: number): void {
    this.router.navigate(['/detail-produk', produkId]);
  }

  animasiMasuk(): void {
    const kartu = document.querySelectorAll('.ringkasan-card');
    if (!kartu.length) {
      return;
    }
    const animasi = this.animationCtrl
      .create()
      .addElement(kartu)
      .duration(600)
      .easing('ease-out')
      .keyframes([
        { offset: 0, opacity: '0', transform: 'translateY(24px)' },
        { offset: 1, opacity: '1', transform: 'translateY(0)' },
      ]);
    animasi.play();
  }

  animasiTerlaris(): void {
    const el = document.querySelector('.terlaris-wrap');
    if (!el) {
      return;
    }
    const animasi = this.animationCtrl
      .create()
      .addElement(el)
      .duration(500)
      .easing('ease-in-out')
      .keyframes([
        { offset: 0, opacity: '0', transform: 'scale(0.92)' },
        { offset: 0.6, opacity: '1', transform: 'scale(1.03)' },
        { offset: 1, opacity: '1', transform: 'scale(1)' },
      ]);
    animasi.play();
  }
}
