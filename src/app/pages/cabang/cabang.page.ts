import { Component } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import * as L from 'leaflet';
import { ApiService } from '../../services/api.service';
import { Cabang } from '../../models/cabang.model';

interface CabangState {
  loading: boolean;
  error: string | null;
}

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage {
  state$ = new BehaviorSubject<CabangState>({ loading: true, error: null });
  private peta?: L.Map;

  private ikon = L.icon({
    iconUrl: 'assets/leaflet/marker-icon.png',
    iconRetinaUrl: 'assets/leaflet/marker-icon-2x.png',
    shadowUrl: 'assets/leaflet/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  constructor(private api: ApiService) {}

  ionViewDidEnter() {
    this.state$.next({ loading: true, error: null });
    this.api.get<Cabang[]>('/cabang').subscribe({
      next: (data) => {
        this.state$.next({ loading: false, error: null });
        this.buatPeta(data);
      },
      error: () =>
        this.state$.next({
          loading: false,
          error: 'Gagal memuat data cabang. Periksa koneksi lalu coba lagi.',
        }),
    });
  }

  ionViewWillLeave() {
    this.hapusPeta();
  }

  private buatPeta(daftar: Cabang[]) {
    this.hapusPeta();
    this.peta = L.map('map');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.peta);

    daftar.forEach((c) => {
      L.marker([c.lat, c.lng], { icon: this.ikon })
        .addTo(this.peta!)
        .bindPopup(`<b>${c.nama}</b><br>${c.alamat}<br>${c.jamOperasional}`);
    });

    this.peta.fitBounds(L.latLngBounds(daftar.map((c) => [c.lat, c.lng] as [number, number])), {
      padding: [40, 40],
    });
    this.peta.invalidateSize();
  }

  private hapusPeta() {
    this.peta?.remove();
    this.peta = undefined;
  }
}