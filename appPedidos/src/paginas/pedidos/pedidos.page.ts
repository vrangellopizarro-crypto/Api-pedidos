import { CommonModule } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  arrowBackOutline,
  chevronDownOutline,
  chevronUpOutline,
  refreshOutline,
} from 'ionicons/icons';

import type { PedidoDetalle, PedidoListado } from '../../interfaces/api.models';
import { PedidosService } from '../../servicios/pedidos.service';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonSearchbar,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
  ],
})
export class PedidosPage implements OnInit {
  private pedidosService = inject(PedidosService);

  pedidos = signal<PedidoListado[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal('');
  pedidoAbiertoId = signal<number | null>(null);
  detalle = signal<PedidoDetalle | null>(null);
  cargandoDetalle = signal(false);
  errorDetalle = signal('');

  pedidosFiltrados = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    if (!termino) return this.pedidos();
    return this.pedidos().filter((pedido) =>
      [pedido.ped_numero, pedido.cli_nombre, pedido.cli_identificacion, pedido.vendedor, pedido.ped_estado]
        .join(' ')
        .toLocaleLowerCase()
        .includes(termino)
    );
  });

  constructor() {
    addIcons({ alertCircleOutline, arrowBackOutline, chevronDownOutline, chevronUpOutline, refreshOutline });
  }

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos(alTerminar?: () => void): void {
    this.cargando.set(true);
    this.error.set('');
    this.pedidosService.listarPedidos().subscribe({
      next: (respuesta) => {
        this.pedidos.set(respuesta.data);
        this.cargando.set(false);
        if (respuesta.data.length > 0 && this.pedidoAbiertoId() === null) {
          this.pedidoAbiertoId.set(respuesta.data[0].ped_id);
          this.cargarDetalle(respuesta.data[0].ped_id);
        }
        alTerminar?.();
      },
      error: (error: unknown) => {
        this.error.set(this.mensajeError(error, 'No se pudieron cargar los pedidos.'));
        this.cargando.set(false);
        alTerminar?.();
      },
    });
  }

  refrescar(event: CustomEvent): void {
    this.cargarPedidos(() => (event.target as HTMLIonRefresherElement).complete());
  }

  alternarDetalle(pedido: PedidoListado): void {
    if (this.pedidoAbiertoId() === pedido.ped_id) {
      this.pedidoAbiertoId.set(null);
      return;
    }
    this.pedidoAbiertoId.set(pedido.ped_id);
    this.cargarDetalle(pedido.ped_id);
  }

  cargarDetalle(id: number): void {
    this.detalle.set(null);
    this.errorDetalle.set('');
    this.cargandoDetalle.set(true);
    this.pedidosService.obtenerPedido(id).subscribe({
      next: (detalle) => {
        this.detalle.set(detalle);
        this.cargandoDetalle.set(false);
      },
      error: (error: unknown) => {
        this.errorDetalle.set(this.mensajeError(error, 'No se pudo cargar el detalle del pedido.'));
        this.cargandoDetalle.set(false);
      },
    });
  }

  estadoClase(pedido: PedidoListado): string {
    return `status-${pedido.ped_estado.toLocaleLowerCase()}`;
  }

  fecha(valor: string): string {
    const fechaPedido = new Date(valor.replace(' ', 'T'));
    return Number.isNaN(fechaPedido.getTime())
      ? valor
      : new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short' }).format(fechaPedido);
  }

  dinero(valor: number | string): string {
    return new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(Number(valor) || 0);
  }

  private mensajeError(error: unknown, fallback: string): string {
    const mensaje = (error as { error?: { message?: string } })?.error?.message;
    return mensaje || fallback;
  }
}