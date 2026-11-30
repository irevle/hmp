import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { ProductCardComponent } from './product-card/product-card.component';
import { EmptyStateComponent } from './empty-state/empty-state.component';
import { CustomHeaderComponent } from './custom-header/custom-header.component';
import { OfflineBannerComponent } from './offline-banner/offline-banner.component';

@NgModule({
  declarations: [ProductCardComponent, EmptyStateComponent, CustomHeaderComponent, OfflineBannerComponent],
  imports: [CommonModule, IonicModule],
  exports: [ProductCardComponent, EmptyStateComponent, CustomHeaderComponent, OfflineBannerComponent],
})
export class ComponentsModule {}