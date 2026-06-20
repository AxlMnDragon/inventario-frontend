import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const permisoGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const permisoRequerido = route.data?.['permiso'] as string;

  if (!permisoRequerido) {
    return true;
  }

  const opciones = authService.getOpciones();
  console.log('permisoGuard - Permiso requerido:', permisoRequerido);
  console.log('permisoGuard - Opciones del usuario:', opciones);

  if (opciones.includes(permisoRequerido)) {
    console.log('permisoGuard - Acceso permitido');
    return true;
  }

  console.log('permisoGuard - Acceso denegado');
  router.navigate(['/app/dashboard']);
  return false;
};