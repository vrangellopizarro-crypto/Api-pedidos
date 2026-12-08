import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import {IonInput,  IonContent, IonHeader,  IonToolbar, ModalController, IonButton, IonText, IonItem, IonLabel, IonCardContent, IonCardTitle, IonCard, IonCardHeader } from '@ionic/angular';
import { General } from '../../servicios/general';
import { Cliente } from '../../servicios/cliente';

@Component({
  selector: 'app-cliente',
  templateUrl: './cliente.page.html',
  styleUrls: ['./cliente.page.scss'],
  standalone: true,
  imports: [CommonModule,
    ReactiveFormsModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButton,
    IonText,
    IonItem,
    IonLabel,
    IonInput,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent],
})
export class ClientePage implements OnInit {
  private servC = inject(Cliente);
  private servG = inject(General);
  private modalCtrol = inject(ModalController);
  private fb = inject(FormBuilder);

  clienteForm!:FormGroup;
  @Input() titulo: string="";
  @Input() objCliente: any;
  @Input() id: number = 0;

  ngOnInit() {
    this.clienteForm = this.fb.group({
      cli_identificacion: ['', Validators.required],
      cli_nombre: ['', Validators.required],
      cli_telefono: ['', [Validators.required, Validators.pattern('^[0-9]{7,10}$')]],
      cli_correo: ['', [Validators.required, Validators.email]],
      cli_direccion: ['', Validators.required],
      cli_pais: ['', Validators.required],
      cli_ciudad: ['', Validators.required],
    });

    if (this.id > 0 && this.objCliente) {
      this.clienteForm.patchValue(this.objCliente);
    }

  }

  isInvalid(campo: string): boolean {
    const control = this.clienteForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(campo: string): string {
    const control = this.clienteForm.get(campo);
    if (control?.hasError('required')) {
      return 'Este campo es obligatorio.';
    }
    if (campo === 'cli_correo' && control?.hasError('email')) {
      return 'Ingrese un correo válido.';
    }
    if (campo === 'cli_telefono' && control?.hasError('pattern')) {
      return 'Ingrese un número de teléfono válido (7 a 10 dígitos).';
    }
    return '';
  }


  registrarCliente() {

  if (this.clienteForm.invalid) {
    Object.values(this.clienteForm.controls).forEach(control => {
      control.markAsTouched();
    });

    this.servG.fun_mensaje("Por favor, corrija los campos marcados en rojo.");
    return;
  }

  const clienteData = this.clienteForm.value;

  if (this.id === 0) {
    // INSERTAR CLIENTE
    this.servC.postCliente(clienteData).subscribe({
      next: (respuesta: any) => {
        this.servG.fun_mensaje("Se registró con éxito");
        this.fun_salir(respuesta.cli_id);
      },
      error: (error) => {
        this.servG.fun_mensaje("Error al registrar el cliente");
        console.error(error);
      }
    });

  } else {
    // ACTUALIZAR CLIENTE
    this.servC.putCliente(this.id, clienteData).subscribe({
      next: (respuesta: any) => {
        this.servG.fun_mensaje("Se actualizó con éxito");
        this.fun_salir(this.id);
      },
      error: (error) => {
        this.servG.fun_mensaje("Error al actualizar el cliente");
        console.error(error);
      }
    });

  }
}

  fun_cancelar(){
    this.modalCtrol.dismiss();

  }

    fun_salir( id:number){
    this.modalCtrol.dismiss({cli_id:id, actualizado: true});
    

  }

}
