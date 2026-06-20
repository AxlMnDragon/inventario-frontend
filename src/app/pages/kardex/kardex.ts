import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { KardexService, KardexDto } from '../../core/services/kardex.service';

@Component({
  selector: 'app-kardex',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kardex.html',
  styleUrl: './kardex.css'
})
export class Kardex implements OnInit {
  kardex: KardexDto[] = [];
  cargando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  fechaInicio = '';
  fechaFin = '';
  productoId: number | null = null;

  constructor(
    private kardexService: KardexService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.kardexService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: KardexDto[]) => {
          this.kardex = data ?? [];
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al cargar kardex:', err);
          this.error = 'No se pudo cargar el kardex';
          this.cdr.detectChanges();
        }
      });
  }

  buscar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.kardexService.buscar(this.fechaInicio, this.fechaFin)
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: KardexDto[]) => {
          this.kardex = data ?? [];
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al buscar:', err);
          this.error = 'No se pudo buscar';
          this.cdr.detectChanges();
        }
      });
  }

  filtrados(): KardexDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.kardex;
    return this.kardex.filter(k =>
      (k.nombreProducto || '').toLowerCase().includes(texto) ||
      (k.tipoMovimiento || '').toLowerCase().includes(texto) ||
      (k.usuario || '').toLowerCase().includes(texto)
    );
  }

  exportar(formato: string): void {
    this.cargando = true;
    this.cdr.detectChanges();

    this.kardexService.exportar(formato, this.fechaInicio, this.fechaFin)
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `kardex.${this.extension(formato)}`;
          a.click();
          window.URL.revokeObjectURL(url);
          this.mensaje = `Exportado a ${formato.toUpperCase()}`;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al exportar:', err);
          this.error = 'No se pudo exportar';
          this.cdr.detectChanges();
        }
      });
  }

  trackById(_: number, item: KardexDto): number {
    return item.idKardex;
  }

  private extension(formato: string): string {
    if (formato === 'excel') return 'csv';
    return formato;
  }
}
