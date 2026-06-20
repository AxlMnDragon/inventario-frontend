import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { permisoGuard } from './core/guards/permiso-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.Login)
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./app-layout').then(m => m.AppLayout),
    children: [
      {
        path: 'dashboard',
        canActivate: [permisoGuard],
        data: { permiso: 'DASHBOARD' },
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'productos',
        canActivate: [permisoGuard],
        data: { permiso: 'PRODUCTOS' },
        loadComponent: () => import('./pages/productos/productos').then(m => m.Productos)
      },
      {
        path: 'categorias',
        canActivate: [permisoGuard],
        data: { permiso: 'CATEGORIAS' },
        loadComponent: () => import('./pages/categorias/categorias').then(m => m.Categorias)
      },
      {
        path: 'marcas',
        canActivate: [permisoGuard],
        data: { permiso: 'MARCAS' },
        loadComponent: () => import('./pages/marcas/marcas').then(m => m.Marcas)
      },
      {
        path: 'proveedores',
        canActivate: [permisoGuard],
        data: { permiso: 'PROVEEDORES' },
        loadComponent: () => import('./pages/proveedores/proveedores').then(m => m.Proveedores)
      },
      {
        path: 'movimientos',
        canActivate: [permisoGuard],
        data: { permiso: 'MOVIMIENTOS' },
        loadComponent: () => import('./pages/movimientos/movimientos').then(m => m.Movimientos)
      },
      {
        path: 'almacenes',
        canActivate: [permisoGuard],
        data: { permiso: 'ALMACENES' },
        loadComponent: () => import('./pages/almacenes/almacenes').then(m => m.Almacenes)
      },
      {
        path: 'kardex',
        canActivate: [permisoGuard],
        data: { permiso: 'KARDEX' },
        loadComponent: () => import('./pages/kardex/kardex').then(m => m.Kardex)
      },
      {
        path: 'devoluciones',
        canActivate: [permisoGuard],
        data: { permiso: 'DEVOLUCIONES' },
        loadComponent: () => import('./pages/devoluciones/devoluciones').then(m => m.Devoluciones)
      },
      {
        path: 'auditoria',
        canActivate: [permisoGuard],
        data: { permiso: 'AUDITORIA' },
        loadComponent: () => import('./pages/auditoria/auditoria').then(m => m.Auditoria)
      },
      {
        path: 'usuarios',
        canActivate: [permisoGuard],
        data: { permiso: 'USUARIOS' },
        loadComponent: () => import('./pages/usuarios/usuarios').then(m => m.Usuarios)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
