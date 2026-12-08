import type { Routes } from '@angular/router';

import { authGuard, noAuthGuard } from './servicios/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () => import('./paginas/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'principal',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/principal/principal.page').then((m) => m.PrincipalPage),
  },
  {
    path: 'clientes',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/clientes/clientes.page').then((m) => m.ClientesPage),
  },
  {
    path: 'productos',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/productos/productos.page').then((m) => m.ProductosPage),
  },
  {
    path: 'catalogo',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/catalogo/catalogo.page').then((m) => m.CatalogoPage),
  },
  {
    path: 'pedidos',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/pedidos/pedidos.page').then((m) => m.PedidosPage),
  },
  { path: '', redirectTo: 'principal', pathMatch: 'full' },
  { path: '**', redirectTo: 'principal' },
];
