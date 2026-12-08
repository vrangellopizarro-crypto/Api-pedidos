import { CommonModule } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCol, IonButton, IonIcon, IonRow, IonGrid } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cubeOutline, peopleOutline, receiptOutline, storefrontOutline } from 'ionicons/icons';

import { General } from '../../servicios/general';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonCol, IonButton, IonIcon, IonRow, IonGrid],
})
export class PrincipalPage implements OnInit {
  private servG = inject(General);
  constructor() {
    addIcons({ peopleOutline, cubeOutline, storefrontOutline, receiptOutline });
  }

  ngOnInit(): void {
    console.log('token' + this.servG.token);
  }

  irClientes(): void {
    this.servG.irA('clientes');
  }

  irProductos(): void {
    this.servG.irA('productos');
  }

  irCatalogo(): void {
    this.servG.irA('catalogo');
  }

  irPedidos(): void {
    this.servG.irA('pedidos');
  }
}
