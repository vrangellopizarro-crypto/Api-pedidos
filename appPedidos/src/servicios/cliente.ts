import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './config';
import { Cliente as ClienteModel, ClientesResponse } from '../interfaces/api.models';

@Injectable({ providedIn: 'root' })
export class Cliente {
    private http = inject(HttpClient);

   getClientes(): Observable<ClientesResponse> {
    return this.http.get<ClientesResponse>(`${API_URL}/clientes`);
   }

   postCliente(objCliente: Partial<ClienteModel>): Observable<unknown> {
    return this.http.post(`${API_URL}/clientes`, objCliente);
   }

   putCliente(id: number, objCliente: Partial<ClienteModel>): Observable<unknown> {
    return this.http.put(`${API_URL}/clientes/${id}`, objCliente);
   }


}
