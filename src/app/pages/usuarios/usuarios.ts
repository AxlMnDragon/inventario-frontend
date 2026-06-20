import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { UsuarioDto, UsuariosService } from '../../core/services/usuarios.service';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {
  usuarios: UsuarioDto[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  editando = false;
  form: any = { idUsuario: null, nombreUsuario: '', nombreEmpleado: '', password: '', estado: true };

  constructor(
    private usuariosService: UsuariosService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.usuariosService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: UsuarioDto[]) => {
          this.usuarios = data ?? [];
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al cargar usuarios:', err);
          this.error = 'No se pudo cargar los usuarios';
          this.cdr.detectChanges();
        }
      });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = { idUsuario: null, nombreUsuario: '', nombreEmpleado: '', password: '', estado: true };
    this.cdr.detectChanges();
  }

  editar(item: UsuarioDto): void {
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idUsuario: item.idUsuario,
      nombreUsuario: item.nombreUsuario,
      nombreEmpleado: item.nombreEmpleado || '',
      password: '',
      estado: item.estado
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = { idUsuario: null, nombreUsuario: '', nombreEmpleado: '', password: '', estado: true };
    this.cdr.detectChanges();
  }

  guardar(): void {
    if (this.guardando) return;
    if (!this.form.nombreUsuario.trim() || !this.form.nombreEmpleado.trim()) {
      this.error = 'Completar campos requeridos';
      this.cdr.detectChanges();
      return;
    }
    if (!this.editando && !this.form.password.trim()) {
      this.error = 'La contraseña es requerida';
      this.cdr.detectChanges();
      return;
    }
    const payload = {
      nombreUsuario: this.form.nombreUsuario,
      nombreEmpleado: this.form.nombreEmpleado,
      password: this.form.password,
      estado: this.form.estado
    };

    this.guardando = true;
    this.error = '';
    this.mensaje = '';
    this.cdr.detectChanges();

    const request$ = this.editando && this.form.idUsuario
      ? this.usuariosService.actualizar(this.form.idUsuario, payload)
      : this.usuariosService.crear(payload);

    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Usuario actualizado' : 'Usuario creado';
        this.cargar();
        this.cancelar();
      },
      error: (err: any) => {
        this.error = err?.error?.message || 'No se pudo guardar';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(item: UsuarioDto): void {
    if (!confirm(`¿Eliminar ${item.nombreUsuario}?`)) return;

    this.usuariosService.eliminar(item.idUsuario).subscribe({
      next: () => {
        this.mensaje = 'Usuario eliminado';
        this.cargar();
      },
      error: (err: any) => {
        this.error = err?.error?.message || 'No se pudo eliminar';
        this.cdr.detectChanges();
      }
    });
  }

  puedeEliminar(usuario: UsuarioDto): boolean {
    const usuarioActual = this.authService.getNombreUsuario();
    return usuario.nombreUsuario !== usuarioActual && usuario.rol?.nombreRol !== 'ADMINISTRADOR';
  }

  usuariosFiltrados(): UsuarioDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.usuarios;
    return this.usuarios.filter(u =>
      u.nombreUsuario.toLowerCase().includes(texto) ||
      (u.nombreEmpleado || '').toLowerCase().includes(texto)
    );
  }

  trackById(_: number, item: UsuarioDto): number {
    return item.idUsuario;
  }
}
