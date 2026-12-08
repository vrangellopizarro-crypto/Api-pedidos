import { ToastController } from '@ionic/angular';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { API_URL } from './config';

@Injectable({ providedIn: 'root' })
export class General {

    public token: any;
    public usuario: any;

    router = inject(Router);
    toast = inject(ToastController);
    public baseUrl = `${API_URL}/`;

    irA(url: any) {
        this.router.navigateByUrl(url);
    }

    async fun_mensaje(mensaje: string, color: string = "success", tiempo: number = 1500) {
        let t = await this.toast.create({
            message: mensaje,
            duration: tiempo,
            color: color
        });
        t.present();
    }


}
