import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { DevolucionDto, DevolucionesService } from '../../core/services/devoluciones.service';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './devoluciones.html',
  styleUrl: './devoluciones.css'
})
export class Devoluciones implements OnInit {
  devoluciones: DevolucionDto[] = [];
  cargando = false;
  error = '';
  busqueda = '';
  estado = '';

  constructor(
    private devolucionesService: DevolucionesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.devolucionesService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: data => {
          this.devoluciones = data ?? [];
          this.cdr.detectChanges();
        },
        error: err => {
          this.error = err?.error?.message || 'No se pudo cargar las devoluciones';
          this.cdr.detectChanges();
        }
      });
  }

  devolucionesFiltradas(): DevolucionDto[] {
    const texto = this.busqueda.trim().toLowerCase();
    return this.devoluciones.filter(item => {
      const coincideTexto = !texto
        || (item.producto || '').toLowerCase().includes(texto)
        || (item.usuarioResponsable || '').toLowerCase().includes(texto)
        || (item.cuentaResponsable || '').toLowerCase().includes(texto);
      const coincideEstado = !this.estado || item.estado === this.estado;
      return coincideTexto && coincideEstado;
    });
  }

  claseEstado(estado: string): string {
    return 'estado ' + estado.toLowerCase();
  }

  trackById(_: number, item: DevolucionDto): number {
    return item.idDevolucion;
  }
}
