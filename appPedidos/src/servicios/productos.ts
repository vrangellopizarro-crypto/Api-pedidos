import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable} from 'rxjs';
import { map } from 'rxjs';

import type { Producto, ProductosResponse } from '../interfaces/api.models';

import { API_URL } from './config';

@Injectable({ providedIn: 'root' })
export class Productos {
	private http = inject(HttpClient);

	getProductos(): Observable<Producto[]> {
		return this.http.get<ProductosResponse>(`${API_URL}/productos`).pipe(map((respuesta) => respuesta.data));
	}

	urlImagen(ruta: string | null): string | null {
		if (!ruta) return null;
		if (/^https?:\/\//i.test(ruta)) return ruta;
		const servidor = API_URL.replace(/\/api\/?$/, '');
		return `${servidor}${ruta.startsWith('/') ? '' : '/'}${ruta}`;
	}
}
