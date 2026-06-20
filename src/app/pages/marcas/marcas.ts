import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MarcaDto, MarcasService } from '../../core/services/marcas.service';

@Component({
  selector: 'app-marcas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './marcas.html',
  styleUrl: './marcas.css'
})
export class Marcas implements OnInit {
  marcas: MarcaDto[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  editando = false;
  form = { idMarca: null as number | null, nombre: '', estado: true };

  constructor(
    private marcasService: MarcasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.marcasService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data) => {
          this.marcas = data ?? [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'No se pudo cargar las marcas';
          this.cdr.detectChanges();
        }
      });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = { idMarca: null, nombre: '', estado: true };
    this.cdr.detectChanges();
  }

  editar(item: MarcaDto): void {
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idMarca: item.idMarca,
      nombre: item.nombre,
      estado: item.estado
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = { idMarca: null, nombre: '', estado: true };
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

    const request$ = this.editando && this.form.idMarca
      ? this.marcasService.actualizar(this.form.idMarca, this.form)
      : this.marcasService.crear(this.form);

    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Marca actualizada' : 'Marca creada';
        this.cargar();
        this.cancelar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo guardar';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(item: MarcaDto): void {
    if (!confirm(`Eliminar ${item.nombre}?`)) return;

    this.marcasService.eliminar(item.idMarca).subscribe({
      next: () => {
        this.mensaje = 'Marca eliminada';
        this.cargar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo eliminar';
        this.cdr.detectChanges();
      }
    });
  }

  marcasFiltradas(): MarcaDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.marcas;
    return this.marcas.filter(m =>
      m.nombre.toLowerCase().includes(texto)
    );
  }

  trackById(_: number, item: MarcaDto): number {
    return item.idMarca;
  }
}