import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from './config';
import { LoginResponse, Menu, Rol, Usuario } from '../interfaces/api.models';

const CLAVE_SESION = 'appPedidos.sesion';

interface Sesion {
  token: string;
  usuario: Usuario;
  rol: Rol;
  menus: Menu[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // La sesión se restaura al abrir la app (si el token sigue vigente)
  private sesion = signal<Sesion | null>(this.leerSesion());

  readonly usuario = computed(() => this.sesion()?.usuario ?? null);
  readonly rol = computed(() => this.sesion()?.rol ?? null);
  readonly menus = computed(() => this.sesion()?.menus ?? []);

  get token(): string | null {
    return this.sesion()?.token ?? null;
  }

  // POST /api/login -> guarda token, usuario, rol y menús
  login(usuario: string, clave: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_URL}/login`, { usuario, clave }).pipe(
      tap((r) => this.guardarSesion({ token: r.token, usuario: r.usuario, rol: r.rol, menus: r.menus }))
    );
  }

  logout(): void {
    this.limpiarSesion();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  estaAutenticado(): boolean {
    const token = this.token;
    if (!token) return false;
    if (this.tokenVencido(token)) {
      this.limpiarSesion();
      return false;
    }
    return true;
  }

  // ---- privados ----
  private guardarSesion(s: Sesion): void {
    this.sesion.set(s);
    try {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
      localStorage.setItem('token', s.token);   // el mismo nombre que se usa en clase
    } catch {
      /* si el almacenamiento falla, la sesión queda solo en memoria */
    }
  }

  private limpiarSesion(): void {
    this.sesion.set(null);
    try {
      localStorage.removeItem(CLAVE_SESION);
      localStorage.removeItem('token');
    } catch {
      /* nada */
    }
  }

  private leerSesion(): Sesion | null {
    try {
      const guardada = localStorage.getItem(CLAVE_SESION);
      if (!guardada) return null;
      const s = JSON.parse(guardada) as Sesion;
      return s?.token && !this.tokenVencido(s.token) ? s : null;
    } catch {
      return null;
    }
  }

  // Lee la fecha de expiración (exp) que la API puso dentro del JWT
  private tokenVencido(token: string): boolean {
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }
}
