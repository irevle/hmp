import { Component, OnInit } from '@angular/core';
import { PreferenceService } from '../../services/preference.service';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage implements OnInit {
  darkMode = false;

  constructor(private preferensi: PreferenceService) { }

  ngOnInit() {
    this.darkMode = this.preferensi.gelap;
  }

  toggleDarkMode(): void {
    this.darkMode = !this.darkMode;
    this.preferensi.setGelap(this.darkMode);
  }
}