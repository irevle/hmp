import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, Subscription } from 'rxjs';

import { Transaksi } from '../../models/transaksi.model';
import { TransaksiService } from '../../services/transaksi.service';

interface DetailTransaksiState {
  memuat: boolean;
  error: boolean;
  transaksi?: Transaksi;
}

@Component({
  selector: 'app-detail-transaksi',
  templateUrl: './detail-transaksi.page.html',
  styleUrls: ['./detail-transaksi.page.scss'],
  standalone: false,
})
export class DetailTransaksiPage {
  // Aplikasi zoneless: state dikirim lewat BehaviorSubject + async pipe
  state$ = new BehaviorSubject<DetailTransaksiState>({
    memuat: true,
    error: false,
  });

  private bacaan?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private transaksiSvc: TransaksiService,
  ) {}

  ionViewDidEnter() {
    this.bacaan?.unsubscribe();
    this.state$.next({ memuat: true, error: false, transaksi: undefined });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id)) {
      this.state$.next({ memuat: false, error: true });
      return;
    }

    this.bacaan = this.transaksiSvc.getById(id).subscribe({
      next: (data) => {
        this.state$.next({ memuat: false, error: false, transaksi: data });
      },
      error: () => {
        this.state$.next({ memuat: false, error: true });
      },
    });
  }

  jumlahItem(t: Transaksi): number {
    return t.items.reduce((total, item) => total + item.jumlah, 0);
  }
}
