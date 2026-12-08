import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from './config';
import { Cliente, ClientesResponse } from '../interfaces/api.models';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);

  // GET /api/clientes  (el token lo agrega el interceptor)
  getClientes(): Observable<Cliente[]> {
    return this.http.get<ClientesResponse>(`${API_URL}/clientes`).pipe(map((r) => r.data));
  }
}
