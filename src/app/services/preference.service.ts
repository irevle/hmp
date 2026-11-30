import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PreferenceService {
  private readonly KUNCI_GELAP = 'simobile-dark';

  get gelap(): boolean {
    return localStorage.getItem(this.KUNCI_GELAP) === 'true';
  }

  setGelap(nilai: boolean): void {
    localStorage.setItem(this.KUNCI_GELAP, String(nilai));
    this.terapkanTema();
  }

  terapkanTema(): void {
    document.documentElement.classList.toggle('ion-palette-dark', this.gelap);
  }
}