import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ProveedorDto, ProveedoresService } from '../../core/services/proveedores.service';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './proveedores.html',
  styleUrl: './proveedores.css'
})
export class Proveedores implements OnInit {
  proveedores: ProveedorDto[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  editando = false;
  form = { idProveedor: null as number | null, nombreProveedor: '', ruc: '', telefono: '', correo: '', direccion: '', estado: true };

  constructor(
    private proveedoresService: ProveedoresService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.proveedoresService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data) => {
          this.proveedores = data ?? [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'No se pudo cargar los proveedores';
          this.cdr.detectChanges();
        }
      });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = { idProveedor: null, nombreProveedor: '', ruc: '', telefono: '', correo: '', direccion: '', estado: true };
    this.cdr.detectChanges();
  }

  editar(item: ProveedorDto): void {
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idProveedor: item.idProveedor,
      nombreProveedor: item.nombreProveedor,
      ruc: item.ruc || '',
      telefono: item.telefono || '',
      correo: item.correo || '',
      direccion: item.direccion || '',
      estado: item.estado
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = { idProveedor: null, nombreProveedor: '', ruc: '', telefono: '', correo: '', direccion: '', estado: true };
    this.cdr.detectChanges();
  }

  guardar(): void {
    if (this.guardando) return;
    if (!this.form.nombreProveedor.trim()) {
      this.error = 'El nombre es requerido';
      this.cdr.detectChanges();
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';
    this.cdr.detectChanges();

    const request$ = this.editando && this.form.idProveedor
      ? this.proveedoresService.actualizar(this.form.idProveedor, this.form)
      : this.proveedoresService.crear(this.form);

    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Proveedor actualizado' : 'Proveedor creado';
        this.cargar();
        this.cancelar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo guardar';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(item: ProveedorDto): void {
    if (!confirm(`Eliminar ${item.nombreProveedor}?`)) return;

    this.proveedoresService.eliminar(item.idProveedor).subscribe({
      next: () => {
        this.mensaje = 'Proveedor eliminado';
        this.cargar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo eliminar';
        this.cdr.detectChanges();
      }
    });
  }

  proveedoresFiltrados(): ProveedorDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.proveedores;
    return this.proveedores.filter(p =>
      p.nombreProveedor.toLowerCase().includes(texto) ||
      (p.ruc || '').toLowerCase().includes(texto)
    );
  }

  trackById(_: number, item: ProveedorDto): number {
    return item.idProveedor;
  }
}