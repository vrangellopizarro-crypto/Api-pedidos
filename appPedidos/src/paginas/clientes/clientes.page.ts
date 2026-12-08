import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, logOutOutline } from 'ionicons/icons';
import { Cliente } from '../../interfaces/api.models';
import { AuthService } from '../../servicios/auth.service';
import { Cliente as ClienteService } from '../../servicios/cliente';
import { ClientePage } from '../cliente/cliente.page';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
    IonSearchbar, IonRefresher, IonRefresherContent, IonList, IonItem, IonLabel,
    IonNote, IonSpinner, IonBadge,
  ],
})
export class ClientesPage {
  private clientesService = inject(ClienteService);
  private modalCtrl = inject(ModalController);
  auth = inject(AuthService);

  clientes = signal<Cliente[]>([]);
  cargando = signal(false);
  error = signal('');
  termino = signal('');

  // Lista filtrada por el buscador (nombre, identificación, ciudad o correo)
  filtrados = computed(() => {
    const t = this.termino().trim().toLowerCase();
    if (!t) return this.clientes();
    return this.clientes().filter((c) =>
      [c.cli_nombre, c.cli_identificacion, c.cli_ciudad, c.cli_correo].some((v) =>
        (v ?? '').toLowerCase().includes(t)
      )
    );
  });

  constructor() {
    addIcons({ addOutline, createOutline, logOutOutline });
  }

  ionViewWillEnter() {
    this.cargar();
  }

  cargar(alTerminar?: () => void): void {
    this.cargando.set(true);
    this.error.set('');
    this.clientesService.getClientes().subscribe({
      next: (respuesta) => {
        this.clientes.set(respuesta.data);
        this.cargando.set(false);
        alTerminar?.();
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(this.mensajeError(e));
        this.cargando.set(false);
        alTerminar?.();
      },
    });
  }

  async fun_add() {
    const modal = await this.modalCtrl.create(
      {
        component: ClientePage,
        componentProps: {
          titulo: " - Nuevo",
          objCliente: {},
          id: 0
        },
        mode: "ios",
        backdropDismiss: false,
        showBackdrop: true,
        animated: true
      }
    );

    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.actualizado) {
      this.cargar();
    }
  }

  async fun_editarCliente(objCliente: Cliente) {
    const modal = await this.modalCtrl.create(
      {
        component: ClientePage,
        componentProps: {
          titulo: " - Editar",
          objCliente: objCliente,
          id: objCliente.cli_id
        },
        mode: "ios",
        backdropDismiss: false,
        showBackdrop: true,
        animated: true
      }
    );

    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.actualizado) {
      this.cargar();
    }
  }

  actualizar(event: CustomEvent): void {
    this.cargar(() => {
      const refresher = event.target as HTMLIonRefresherElement;
      refresher.complete();
    });
  }

  buscar(event: CustomEvent): void {
    const value = (event.detail as { value?: string })?.value ?? '';
    this.termino.set(value);
  }

  refrescar(event: CustomEvent): void {
    this.actualizar(event);
  }

  cerrarSesion(): void {
    this.auth.logout();
  }
  

  private mensajeError(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No se pudo conectar con la API.';
    if (e.status === 401) return 'La sesión venció. Inicie sesión nuevamente.';
    return 'No se pudieron cargar los clientes.';
  }
}
