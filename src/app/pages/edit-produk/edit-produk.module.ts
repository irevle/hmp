import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { EditProdukPageRoutingModule } from './edit-produk-routing.module';
import { ComponentsModule } from '../../components/components.module';

import { EditProdukPage } from './edit-produk.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    EditProdukPageRoutingModule,
    ComponentsModule
  ],
  declarations: [EditProdukPage]
})
export class EditProdukPageModule { }
