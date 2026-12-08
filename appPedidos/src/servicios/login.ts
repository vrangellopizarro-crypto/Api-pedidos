import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { General } from './general';
import { LoginRequest, LoginResponse } from '../interfaces/interfaces';
import { Observable } from 'rxjs';

@Service()
export class Login {

    private http = inject(HttpClient);
    private servG = inject(General);
    apiUrl = this.servG.baseUrl;

  postValidarusuario(objLogin:any){
   let url=this.servG.baseUrl+"login";
   console.log(objLogin)
   return this.http.post<any>(url,objLogin);

  }
  
  cerrarSesion(): void {
   /* localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('menus');
    */
  }

}
