import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonInput, IonSpinner, IonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { AuthService } from '../../servicios/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, IonContent, IonInput, IonButton, IonIcon, IonSpinner, IonText],
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    usuario: ['', Validators.required],
    clave: ['', Validators.required],
  });

  verClave = signal(false);
  cargando = signal(false);
  error = signal('');

  constructor() {
    addIcons({ eyeOutline, eyeOffOutline });
  }

  entrar(): void {
    if (this.form.invalid || this.cargando()) return;

    this.error.set('');
    this.cargando.set(true);
    const { usuario, clave } = this.form.getRawValue();

    this.auth.login(usuario.trim(), clave).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl('/principal', { replaceUrl: true });
      },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(this.mensaje(e));
      },
    });
  }

  private mensaje(e: HttpErrorResponse): string {
    switch (e.status) {
      case 0:
        return 'No se pudo conectar con la API. Verifique que el servidor esté encendido.';
      case 400:
        return 'Ingrese usuario y contraseña.';
      case 401:
        return 'Usuario o contraseña incorrectos.';
      default:
        return 'Ocurrió un error inesperado. Intente nuevamente.';
    }
  }
}