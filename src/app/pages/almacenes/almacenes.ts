import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AlmacenDto, AlmacenesService } from '../../core/services/almacenes.service';
import { ProductoDto } from '../../core/services/productos.service';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-almacenes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './almacenes.html',
  styleUrl: './almacenes.css'
})
export class Almacenes implements OnInit {
  almacenes: AlmacenDto[] = [];
  productos: ProductoDto[] = [];
  almacenSeleccionado: AlmacenDto | null = null;
  cargando = false;
  cargandoProductos = false;
  guardando = false;
  error = '';
  mensaje = '';
  mostrarFormulario = false;
  editando = false;
  form = this.formVacio();

  constructor(
    private almacenesService: AlmacenesService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  formVacio() {
    return {
      idAlmacen: null as number | null,
      nombre: '',
      ubicacion: '',
      descripcion: '',
      estado: true
    };
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.almacenesService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: data => {
          this.almacenes = data ?? [];
          this.cdr.detectChanges();
        },
        error: err => {
          this.error = err?.error?.message || 'No se pudo cargar almacenes';
          this.cdr.detectChanges();
        }
      });
  }

  abrirNuevo(): void {
    if (!this.esAdministrador) return;
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = this.formVacio();
  }

  editar(almacen: AlmacenDto): void {
    if (!this.esAdministrador) return;
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idAlmacen: almacen.idAlmacen,
      nombre: almacen.nombre,
      ubicacion: almacen.ubicacion ?? '',
      descripcion: almacen.descripcion ?? '',
      estado: almacen.estado
    };
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = this.formVacio();
  }

  guardar(): void {
    if (this.guardando) return;
    if (!this.form.nombre.trim()) {
      this.error = 'Ingrese el nombre del almacen';
      return;
    }

    const payload = {
      nombre: this.form.nombre.trim(),
      ubicacion: this.form.ubicacion,
      descripcion: this.form.descripcion,
      estado: this.form.estado
    };
    const request$ = this.editando && this.form.idAlmacen
      ? this.almacenesService.actualizar(this.form.idAlmacen, payload)
      : this.almacenesService.crear(payload);

    this.guardando = true;
    this.error = '';
    this.mensaje = '';
    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Almacen actualizado' : 'Almacen creado';
        this.cancelar();
        this.cargar();
      },
      error: err => {
        this.error = err?.error?.message || 'No se pudo guardar el almacen';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(almacen: AlmacenDto): void {
    if (!this.esAdministrador) return;
    if (!confirm(`Eliminar almacen ${almacen.nombre}?`)) return;
    this.almacenesService.eliminar(almacen.idAlmacen).subscribe({
      next: () => {
        this.mensaje = 'Almacen eliminado';
        if (this.almacenSeleccionado?.idAlmacen === almacen.idAlmacen) {
          this.almacenSeleccionado = null;
          this.productos = [];
        }
        this.cargar();
      },
      error: err => {
        this.error = err?.error?.message || 'No se pudo eliminar el almacen';
        this.cdr.detectChanges();
      }
    });
  }

  verProductos(almacen: AlmacenDto): void {
    this.almacenSeleccionado = almacen;
    this.cargandoProductos = true;
    this.error = '';
    this.almacenesService.productos(almacen.idAlmacen)
      .pipe(finalize(() => {
        this.cargandoProductos = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: data => {
          this.productos = data ?? [];
          this.cdr.detectChanges();
        },
        error: err => {
          this.error = err?.error?.message || 'No se pudo cargar productos del almacen';
          this.cdr.detectChanges();
        }
      });
  }

  trackById(_: number, item: AlmacenDto): number {
    return item.idAlmacen;
  }

  get esAdministrador(): boolean {
    return this.authService.getRol() === 'ADMINISTRADOR';
  }
}
