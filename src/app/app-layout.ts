import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from './core/services/auth';

interface MenuItem {
  code: string;
  label: string;
  route: string;
  icon: string;
  permiso: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout implements OnInit {
  mostrarMenu = false;
  menuItems: MenuItem[] = [];
  opcionesUsuario: string[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.opcionesUsuario = this.authService.getOpciones();
    this.construirMenu();
    this.authService.obtenerOpciones().subscribe({
      next: opciones => {
        this.opcionesUsuario = opciones ?? [];
        this.authService.actualizarOpciones(this.opcionesUsuario);
        this.construirMenu();
      },
      error: () => {
        this.construirMenu();
      }
    });
  }

  construirMenu(): void {
    const todosLosItems: MenuItem[] = [
      { code: 'dashboard', label: 'Dashboard', route: '/app/dashboard', icon: 'fa-solid fa-chart-pie', permiso: 'DASHBOARD' },
      { code: 'productos', label: 'Productos', route: '/app/productos', icon: 'fa-solid fa-box', permiso: 'PRODUCTOS' },
      { code: 'categorias', label: 'Categorias', route: '/app/categorias', icon: 'fa-solid fa-tags', permiso: 'CATEGORIAS' },
      { code: 'marcas', label: 'Marcas', route: '/app/marcas', icon: 'fa-solid fa-tag', permiso: 'MARCAS' },
      { code: 'proveedores', label: 'Proveedores', route: '/app/proveedores', icon: 'fa-solid fa-truck', permiso: 'PROVEEDORES' },
      { code: 'movimientos', label: 'Movimientos', route: '/app/movimientos', icon: 'fa-solid fa-arrows-left-right', permiso: 'MOVIMIENTOS' },
      { code: 'almacenes', label: 'Almacen', route: '/app/almacenes', icon: 'fa-solid fa-warehouse', permiso: 'ALMACENES' },
      { code: 'devoluciones', label: 'Devolucion', route: '/app/devoluciones', icon: 'fa-solid fa-rotate-left', permiso: 'DEVOLUCIONES' },
      { code: 'kardex', label: 'Kardex', route: '/app/kardex', icon: 'fa-solid fa-clock-rotate-left', permiso: 'KARDEX' },
      { code: 'auditoria', label: 'Auditoria', route: '/app/auditoria', icon: 'fa-solid fa-shield-halved', permiso: 'AUDITORIA' },
      { code: 'usuarios', label: 'Usuarios', route: '/app/usuarios', icon: 'fa-solid fa-users', permiso: 'USUARIOS' }
    ];

    this.menuItems = todosLosItems.filter(item => {
      const tienePermiso = this.opcionesUsuario.includes(item.permiso);
      return tienePermiso;
    });
  }

  get nombreEmpleado(): string {
    return this.authService.getNombre() || 'Usuario';
  }

  get rol(): string {
    return this.authService.getRol();
  }

  get nombreCompletoConRol(): string {
    return this.nombreEmpleado + ' (' + this.rol + ')';
  }

  logout(): void {
    if (confirm('¿Estas seguro de que deseas cerrar sesion?')) {
      this.authService.logout();
      window.location.href = '/login';
    }
  }
}
