import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subscription } from 'rxjs';

import { Transaksi } from '../../models/transaksi.model';
import { TransaksiService } from '../../services/transaksi.service';

interface RiwayatState {
  memuat: boolean;
  error: boolean;
  daftar: Transaksi[];
}

@Component({
  selector: 'app-riwayat-transaksi',
  templateUrl: './riwayat-transaksi.page.html',
  styleUrls: ['./riwayat-transaksi.page.scss'],
  standalone: false,
})
export class RiwayatTransaksiPage {
  // Aplikasi zoneless: state dikirim lewat BehaviorSubject + async pipe
  state$ = new BehaviorSubject<RiwayatState>({
    memuat: true,
    error: false,
    daftar: [],
  });

  private bacaan?: Subscription;

  constructor(
    private router: Router,
    private transaksiSvc: TransaksiService,
  ) {}

  ionViewDidEnter(): void {
    this.load();
  }

  load(): void {
    this.bacaan?.unsubscribe();
    this.state$.next({ memuat: true, error: false, daftar: [] });

    this.bacaan = this.transaksiSvc.getAll().subscribe({
      next: (data) => {
        this.state$.next({
          memuat: false,
          error: false,
          daftar: [...data].reverse(),
        });
      },
      error: () => {
        this.state$.next({ memuat: false, error: true, daftar: [] });
      },
    });
  }

  jumlahItem(t: Transaksi): number {
    return t.items.reduce((total, item) => total + item.jumlah, 0);
  }

  lihatDetail(t: Transaksi): void {
    this.router.navigate(['/tabs/detail-transaksi', t.id]);
  }
}
