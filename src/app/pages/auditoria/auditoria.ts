import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuditoriaDto, AuditoriaService } from '../../core/services/auditoria.service';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auditoria.html',
  styleUrl: './auditoria.css'
})
export class Auditoria implements OnInit {
  registros: AuditoriaDto[] = [];
  cargando = false;
  error = '';
  busqueda = '';
  modulo = '';
  seleccionado: AuditoriaDto | null = null;

  constructor(
    private auditoriaService: AuditoriaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.auditoriaService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: data => {
          this.registros = data ?? [];
          this.cdr.detectChanges();
        },
        error: err => {
          this.error = err?.error?.message || 'No se pudo cargar auditoria';
          this.cdr.detectChanges();
        }
      });
  }

  registrosFiltrados(): AuditoriaDto[] {
    const texto = this.busqueda.trim().toLowerCase();
    return this.registros.filter(item => {
      const coincideTexto = !texto
        || (item.usuario || '').toLowerCase().includes(texto)
        || (item.nombreCuenta || '').toLowerCase().includes(texto)
        || (item.accion || '').toLowerCase().includes(texto)
        || (item.entidad || '').toLowerCase().includes(texto);
      const coincideModulo = !this.modulo || item.modulo === this.modulo;
      return coincideTexto && coincideModulo;
    });
  }

  modulos(): string[] {
    return Array.from(new Set(this.registros.map(r => r.modulo).filter(Boolean))).sort();
  }

  verDetalle(item: AuditoriaDto): void {
    this.seleccionado = item;
  }

  cerrarDetalle(): void {
    this.seleccionado = null;
  }

  trackById(_: number, item: AuditoriaDto): number {
    return item.idAuditoria;
  }
}
