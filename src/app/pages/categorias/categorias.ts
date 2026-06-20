import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { CategoriaDto, CategoriasService } from '../../core/services/categorias.service';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class Categorias implements OnInit {
  categorias: CategoriaDto[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  editando = false;
  form = { idCategoria: null as number | null, nombre: '', estado: true };

  constructor(
    private categoriasService: CategoriasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.categoriasService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data) => {
          this.categorias = data ?? [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'No se pudo cargar las categorias';
          this.cdr.detectChanges();
        }
      });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = { idCategoria: null, nombre: '', estado: true };
    this.cdr.detectChanges();
  }

  editar(item: CategoriaDto): void {
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idCategoria: item.idCategoria,
      nombre: item.nombre,
      estado: item.estado
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = { idCategoria: null, nombre: '', estado: true };
    this.cdr.detectChanges();
  }

  guardar(): void {
    if (this.guardando) return;
    if (!this.form.nombre.trim()) {
      this.error = 'El nombre es requerido';
      this.cdr.detectChanges();
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';
    this.cdr.detectChanges();

    const request$ = this.editando && this.form.idCategoria
      ? this.categoriasService.actualizar(this.form.idCategoria, this.form)
      : this.categoriasService.crear(this.form);

    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Categoria actualizada' : 'Categoria creada';
        this.cargar();
        this.cancelar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo guardar';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(item: CategoriaDto): void {
    if (!confirm(`Eliminar ${item.nombre}?`)) return;

    this.categoriasService.eliminar(item.idCategoria).subscribe({
      next: () => {
        this.mensaje = 'Categoria eliminada';
        this.cargar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo eliminar';
        this.cdr.detectChanges();
      }
    });
  }

  categoriasFiltradas(): CategoriaDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.categorias;
    return this.categorias.filter(c =>
      c.nombre.toLowerCase().includes(texto)
    );
  }

  trackById(_: number, item: CategoriaDto): number {
    return item.idCategoria;
  }
}