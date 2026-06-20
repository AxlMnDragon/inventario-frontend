import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const rol = authService.getRol();

  if (!rol) {
    router.navigate(['/login']);
    return false;
  }

  if (rol === 'ADMINISTRADOR') {
    return true;
  }

  router.navigate(['/app/dashboard']);
  return false;
};