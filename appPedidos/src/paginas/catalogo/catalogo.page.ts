import { CommonModule } from '@angular/common';
import type { OnInit} from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonModal,
  IonNote,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  alertCircleOutline,
  arrowBackOutline,
  cartOutline,
  closeOutline,
  imageOutline,
  removeOutline,
  storefrontOutline,
  trashOutline,
} from 'ionicons/icons';

import type { Cliente, Producto } from '../../interfaces/api.models';
import { AuthService } from '../../servicios/auth.service';
import { ClientesService } from '../../servicios/clientes.service';
import { General } from '../../servicios/general';
import { PedidosService } from '../../servicios/pedidos.service';
import { Productos } from '../../servicios/productos';

interface LineaCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonSearchbar,
    IonBadge,
    IonNote,
    IonSpinner,
    IonModal,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonTextarea,
  ],
})
export class CatalogoPage implements OnInit {
  private productosService = inject(Productos);
  private clientesService = inject(ClientesService);
  private pedidosService = inject(PedidosService);
  private general = inject(General);
  auth = inject(AuthService);

  productos = signal<Producto[]>([]);
  clientes = signal<Cliente[]>([]);
  carrito = signal<LineaCarrito[]>([]);
  busqueda = signal('');
  carritoAbierto = signal(false);
  cargandoProductos = signal(true);
  cargandoClientes = signal(true);
  enviandoPedido = signal(false);
  errorProductos = signal('');
  errorClientes = signal('');
  imagenesFallidas = signal<number[]>([]);
  clienteSeleccionado: number | null = null;
  observacion = '';

  productosVisibles = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    return this.productos().filter((producto) => {
      if (Number(producto.prod_activo) !== 1) return false;
      if (!termino) return true;
      return `${producto.prod_nombre} ${producto.prod_codigo} ${producto.prod_descripcion ?? ''}`
        .toLocaleLowerCase()
        .includes(termino);
    });
  });

  clientesActivos = computed(() => this.clientes().filter((cliente) => Number(cliente.cli_activo) === 1));
  cantidadCarrito = computed(() => this.carrito().reduce((suma, linea) => suma + linea.cantidad, 0));
  totalCarrito = computed(() =>
    this.carrito().reduce((suma, linea) => suma + this.precio(linea.producto) * linea.cantidad, 0)
  );

  constructor() {
    addIcons({
      addOutline,
      alertCircleOutline,
      arrowBackOutline,
      cartOutline,
      closeOutline,
      imageOutline,
      removeOutline,
      storefrontOutline,
      trashOutline,
    });
  }

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarClientes();
  }

  cargarProductos(): void {
    this.cargandoProductos.set(true);
    this.errorProductos.set('');
    this.productosService.getProductos().subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.cargandoProductos.set(false);
      },
      error: (error: unknown) => {
        this.errorProductos.set(this.mensajeError(error, 'No se pudieron cargar los productos.'));
        this.cargandoProductos.set(false);
      },
    });
  }

  cargarClientes(): void {
    this.cargandoClientes.set(true);
    this.errorClientes.set('');
    this.clientesService.getClientes().subscribe({
      next: (clientes) => {
        this.clientes.set(clientes);
        this.cargandoClientes.set(false);
      },
      error: (error: unknown) => {
        this.errorClientes.set(this.mensajeError(error, 'No se pudieron cargar los clientes.'));
        this.cargandoClientes.set(false);
      },
    });
  }

  agregar(producto: Producto): void {
    const disponible = this.stock(producto);
    const lineaActual = this.carrito().find((linea) => linea.producto.prod_id === producto.prod_id);
    if (disponible <= (lineaActual?.cantidad ?? 0)) {
      void this.general.fun_mensaje('No hay más unidades disponibles de este producto.', 'warning');
      return;
    }

    this.carrito.update((lineas) => {
      const existe = lineas.some((linea) => linea.producto.prod_id === producto.prod_id);
      return existe
        ? lineas.map((linea) =>
            linea.producto.prod_id === producto.prod_id ? { ...linea, cantidad: linea.cantidad + 1 } : linea
          )
        : [...lineas, { producto, cantidad: 1 }];
    });
    void this.general.fun_mensaje('Producto añadido al carrito.', 'success', 1000);
  }

  cambiarCantidad(producto: Producto, cambio: number): void {
    this.carrito.update((lineas) =>
      lineas
        .map((linea) =>
          linea.producto.prod_id === producto.prod_id
            ? { ...linea, cantidad: Math.min(this.stock(producto), linea.cantidad + cambio) }
            : linea
        )
        .filter((linea) => linea.cantidad > 0)
    );
  }

  quitar(producto: Producto): void {
    this.carrito.update((lineas) => lineas.filter((linea) => linea.producto.prod_id !== producto.prod_id));
  }

  abrirCarrito(): void {
    this.carritoAbierto.set(true);
  }

  cerrarCarrito(): void {
    this.carritoAbierto.set(false);
  }

  stock(producto: Producto): number {
    return Math.max(0, Number(producto.prod_stock) || 0);
  }

  precio(producto: Producto): number {
    return Number(producto.prod_precio) || 0;
  }

  formatearPrecio(valor: number): string {
    return new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(valor);
  }

  urlImagen(producto: Producto): string | null {
    return this.imagenesFallidas().includes(producto.prod_id)
      ? null
      : this.productosService.urlImagen(producto.prod_imagen);
  }

  marcarImagenFallida(producto: Producto): void {
    this.imagenesFallidas.update((ids) => [...new Set([...ids, producto.prod_id])]);
  }

  confirmarPedido(): void {
    if (!this.clienteSeleccionado || this.carrito().length === 0 || this.enviandoPedido()) return;

    const pedido = {
      cli_id: Number(this.clienteSeleccionado),
      ped_observacion: this.observacion.trim() || undefined,
      detalle: this.carrito().map((linea) => ({
        prod_id: linea.producto.prod_id,
        cantidad: linea.cantidad,
      })),
    };

    this.enviandoPedido.set(true);
    this.pedidosService.crearPedido(pedido).subscribe({
      next: (respuesta) => {
        this.enviandoPedido.set(false);
        this.carrito.set([]);
        this.observacion = '';
        this.cerrarCarrito();
        this.cargarProductos();
        void this.general.fun_mensaje(`Pedido ${respuesta.ped_numero} guardado correctamente. Ya aparece en Pedidos.`, 'success', 3500);
        this.general.irA('pedidos');
      },
      error: (error: unknown) => {
        this.enviandoPedido.set(false);
        void this.general.fun_mensaje(this.mensajeError(error, 'No se pudo crear el pedido.'), 'danger', 3500);
        this.cargarProductos();
      },
    });
  }

  private mensajeError(error: unknown, fallback: string): string {
    const mensaje = (error as { error?: { message?: string } })?.error?.message;
    return mensaje || fallback;
  }
}