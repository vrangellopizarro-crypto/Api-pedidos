import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { PedidoDetalle, PedidoRequest, PedidoResponse, PedidosResponse } from '../interfaces/api.models';

import { API_URL } from './config';

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private http = inject(HttpClient);

  crearPedido(pedido: PedidoRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(`${API_URL}/pedidos`, pedido);
  }

  listarPedidos(): Observable<PedidosResponse> {
    return this.http.get<PedidosResponse>(`${API_URL}/pedidos`);
  }

  obtenerPedido(id: number): Observable<PedidoDetalle> {
    return this.http.get<PedidoDetalle>(`${API_URL}/pedidos/${id}`);
  }
}