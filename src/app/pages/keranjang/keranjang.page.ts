import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { KeranjangItem } from '../../models/keranjang-item.model';
import { Pelanggan } from '../../models/pelanggan.model';
import { KeranjangService } from '../../services/keranjang.service';
import { TransaksiService } from '../../services/transaksi.service';

// Data pelanggan terakhir disimpan supaya tidak perlu mengetik ulang saat demo
const PELANGGAN_KEY = 'simobile-pelanggan';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage implements OnInit {

  items: KeranjangItem[] = [];
  total: number = 0;
  // BehaviorSubject agar status tombol checkout ikut berubah di app zoneless
  saving$ = new BehaviorSubject<boolean>(false);
  isSubmitted = false;
  pelangganForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private keranjang: KeranjangService,
    private transaksi: TransaksiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.pelangganForm = this.fb.group({
      nama: ['', [Validators.required]],
      telepon: ['', [Validators.required, Validators.pattern(/^[0-9+()\s-]{6,20}$/)]],
      alamat: ['', [Validators.required]],
    });

    this.muatPelanggan();
    this.refresh();
  }

  ionViewDidEnter(): void {
    this.refresh();
  }

  refresh(): void {
    this.items = this.keranjang.getItems();
    this.total = this.keranjang.getTotal();
    this.cdr.markForCheck();
  }

  tambahQty(id: number): void {
    this.keranjang.ubahJumlah(id, 1);
    this.refresh();
  }

  kurangQty(id: number): void {
    this.keranjang.ubahJumlah(id, -1);
    this.refresh();
  }

  hapus(id: number): void {
    this.keranjang.hapus(id);
    this.refresh();
  }

  konfirmasi(): void {
    this.isSubmitted = true;

    if (this.items.length === 0 || this.saving$.value) {
      return;
    }

    // Form pelanggan wajib valid sebelum transaksi dikirim
    if (this.pelangganForm.invalid) {
      this.pelangganForm.markAllAsTouched();
      return;
    }

    const pelanggan = this.bacaPelanggan();
    this.saving$.next(true);

    // ← sekarang di-subscribe, POST dikirim ke server
    this.transaksi.simpan(this.items, this.total, pelanggan).subscribe({
      next: (tr) => {
        this.simpanPelanggan(pelanggan);
        this.keranjang.kosongkan();
        this.refresh();
        this.saving$.next(false);
        this.isSubmitted = false;
        // ← redirect ke detail transaksi dengan ID baru dari server
        this.router.navigate(['/tabs/detail-transaksi', tr.id]);
      },
      error: () => {
        this.saving$.next(false);
        this.cdr.markForCheck();
        // error sudah dihandle oleh error interceptor (toast otomatis)
      }
    });

    /*this.keranjang.kosongkan();

    this.refresh();

    this.router.navigate([
      '/tabs/riwayat-transaksi'
    ]);*/
  }

  // Mengambil isi form menjadi objek pelanggan (nested JSON)
  private bacaPelanggan(): Pelanggan {
    const nilai = this.pelangganForm.value;
    const pelanggan: Pelanggan = { nama: String(nilai.nama ?? '').trim() };

    const telepon = String(nilai.telepon ?? '').trim();
    if (telepon) {
      pelanggan.telepon = telepon;
    }

    const alamat = String(nilai.alamat ?? '').trim();
    if (alamat) {
      pelanggan.alamat = alamat;
    }

    return pelanggan;
  }

  private muatPelanggan(): void {
    const raw = localStorage.getItem(PELANGGAN_KEY);
    if (!raw) {
      return;
    }

    try {
      const data = JSON.parse(raw) as Pelanggan;
      this.pelangganForm.patchValue({
        nama: data.nama ?? '',
        telepon: data.telepon ?? '',
        alamat: data.alamat ?? '',
      });
    } catch {
      localStorage.removeItem(PELANGGAN_KEY);
    }
  }

  private simpanPelanggan(pelanggan: Pelanggan): void {
    localStorage.setItem(PELANGGAN_KEY, JSON.stringify(pelanggan));
  }
}
