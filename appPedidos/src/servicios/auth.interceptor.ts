import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const esLogin = req.url === `${API_URL}/login`;

  // Agrega "Authorization: JWT <token>" solo a peticiones de nuestra API (menos el login)
  const token = auth.token;
  const peticion =
    token && req.url.startsWith(API_URL) && !esLogin
      ? req.clone({ setHeaders: { Authorization: `JWT ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      // Token vencido o inválido: cerrar sesión y volver al login
      if (error.status === 401 && !esLogin) {
        auth.logout();
      }
      return throwError(() => error);
    })
  );
};
