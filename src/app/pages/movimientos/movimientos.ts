import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MovimientoDto, MovimientosService } from '../../core/services/movimientos.service';
import { ProductosService } from '../../core/services/productos.service';

@Component({
  selector: 'app-movimientos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movimientos.html',
  styleUrl: './movimientos.css'
})
export class Movimientos implements OnInit {
  movimientos: MovimientoDto[] = [];
  productos: any[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  form: any = {
    idProducto: null,
    tipoMovimiento: 'ENTRADA',
    cantidad: 1,
    motivo: ''
  };

  tiposMovimiento = ['ENTRADA', 'SALIDA', 'DEVOLUCION'];

  constructor(
    private movimientosService: MovimientosService,
    private productosService: ProductosService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.cargarProductos();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.movimientosService.listar()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: MovimientoDto[]) => {
          this.movimientos = data ?? [];
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al cargar movimientos:', err);
          this.error = 'No se pudo cargar los movimientos';
          this.cdr.detectChanges();
        }
      });
  }

  cargarProductos(): void {
    this.productosService.listar().subscribe({
      next: (data: any[]) => {
        this.productos = data ?? [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error al cargar productos:', err);
      }
    });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.form = {
      idProducto: null,
      tipoMovimiento: 'ENTRADA',
      cantidad: 1,
      motivo: ''
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.cdr.detectChanges();
  }

  registrar(): void {
    if (this.guardando) return;
    if (!this.form.idProducto || !this.form.cantidad || this.form.cantidad <= 0 || !this.form.motivo?.trim()) {
      this.error = 'Seleccione producto, cantidad valida y motivo';
      this.cdr.detectChanges();
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';
    this.cdr.detectChanges();

    this.movimientosService.crear(this.form)
      .pipe(finalize(() => {
        this.guardando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.mensaje = 'Movimiento registrado';
          this.cargar();
          this.cancelar();
        },
        error: (err: any) => {
          this.error = err?.error?.message || 'No se pudo guardar';
          this.cdr.detectChanges();
        }
      });
  }

  eliminar(item: MovimientoDto): void {
    if (!confirm('¿Eliminar este movimiento?')) return;

    this.movimientosService.eliminar(item.idMovimiento).subscribe({
      next: () => {
        this.mensaje = 'Movimiento eliminado';
        this.cargar();
      },
      error: (err: any) => {
        this.error = err?.error?.message || 'No se pudo eliminar';
        this.cdr.detectChanges();
      }
    });
  }

  movimientosFiltrados(): MovimientoDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.movimientos;
    return this.movimientos.filter(m =>
      (m.producto?.nombreProducto || '').toLowerCase().includes(texto) ||
      (m.tipoMovimiento || '').toLowerCase().includes(texto)
    );
  }

  tipos(): string[] {
    return this.tiposMovimiento;
  }

  trackById(_: number, item: MovimientoDto): number {
    return item.idMovimiento;
  }
}
