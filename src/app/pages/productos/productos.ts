import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CategoriaDto, CategoriasService } from '../../core/services/categorias.service';
import { MarcaDto, MarcasService } from '../../core/services/marcas.service';
import { ProductoDto, ProductoRequest, ProductosService } from '../../core/services/productos.service';
import { ProveedorDto, ProveedoresService } from '../../core/services/proveedores.service';
import { AlmacenDto, AlmacenesService } from '../../core/services/almacenes.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {
  productos: ProductoDto[] = [];
  proveedores: ProveedorDto[] = [];
  categorias: CategoriaDto[] = [];
  marcas: MarcaDto[] = [];
  almacenes: AlmacenDto[] = [];
  cargando = false;
  guardando = false;
  procesandoId: number | null = null;
  error = '';
  mensaje = '';
  busqueda = '';
  mostrarFormulario = false;
  editando = false;
  form = this.formVacio();

  constructor(
    private productosService: ProductosService,
    private proveedoresService: ProveedoresService,
    private categoriasService: CategoriasService,
    private marcasService: MarcasService,
    private almacenesService: AlmacenesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  formVacio() {
    return {
      idProducto: null as number | null,
      nombreProducto: '',
      precioVenta: 0,
      precioCompra: 0,
      idProveedor: null as number | null,
      idCategoria: null as number | null,
      idMarca: null as number | null,
      idAlmacen: null as number | null,
      stock: 0,
      stockMinimo: 0,
      stockMaximo: 999 as number | null,
      descripcion: '',
      observaciones: '',
      imagenUrl: '',
      estado: true
    };
  }

  cargarDatos(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    forkJoin({
      productos: this.productosService.listar().pipe(catchError(() => of([]))),
      proveedores: this.proveedoresService.listar().pipe(catchError(() => of([]))),
      categorias: this.categoriasService.listar().pipe(catchError(() => of([]))),
      marcas: this.marcasService.listar().pipe(catchError(() => of([]))),
      almacenes: this.almacenesService.activos().pipe(catchError(() => of([])))
    })
    .pipe(finalize(() => {
      this.cargando = false;
      this.cdr.detectChanges();
    }))
    .subscribe({
      next: ({ productos, proveedores, categorias, marcas, almacenes }) => {
        this.productos = productos ?? [];
        this.proveedores = proveedores ?? [];
        this.categorias = categorias ?? [];
        this.marcas = marcas ?? [];
        this.almacenes = almacenes ?? [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudo cargar la informacion de productos.';
        this.cdr.detectChanges();
      }
    });
  }

  abrirNuevo(): void {
    this.mostrarFormulario = true;
    this.editando = false;
    this.form = this.formVacio();
    this.cdr.detectChanges();
  }

  editar(producto: ProductoDto): void {
    this.mostrarFormulario = true;
    this.editando = true;
    this.form = {
      idProducto: producto.idProducto,
      nombreProducto: producto.nombreProducto,
      precioVenta: Number(producto.precioVenta ?? 0),
      precioCompra: Number(producto.precioCompra ?? 0),
      idProveedor: producto.proveedor?.idProveedor ?? null,
      idCategoria: producto.categoria?.idCategoria ?? null,
      idMarca: producto.marca?.idMarca ?? null,
      idAlmacen: producto.almacen?.idAlmacen ?? null,
      stock: Number(producto.stock ?? 0),
      stockMinimo: Number(producto.stockMinimo ?? 0),
      stockMaximo: producto.stockMaximo ?? 999,
      descripcion: producto.descripcion ?? '',
      observaciones: producto.observaciones ?? '',
      imagenUrl: producto.imagenUrl ?? '',
      estado: producto.estado
    };
    this.cdr.detectChanges();
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.form = this.formVacio();
    this.cdr.detectChanges();
  }

  guardar(): void {
    if (this.guardando) return;
    this.mensaje = '';
    this.error = '';

    if (!this.form.nombreProducto.trim() || !this.form.idProveedor || !this.form.idCategoria || !this.form.idMarca || !this.form.idAlmacen ||
        this.form.precioCompra <= 0 || this.form.precioVenta <= 0 || this.form.stock < 0 || this.form.stockMinimo < 0) {
      this.error = 'Registro invalido, completar campos';
      this.cdr.detectChanges();
      return;
    }
    if (this.form.stock > 999 || Number(this.form.stockMaximo ?? 999) > 999) {
      this.error = 'El stock maximo permitido es 999';
      this.cdr.detectChanges();
      return;
    }
    if (this.form.stock > Number(this.form.stockMaximo ?? 999)) {
      this.error = 'El stock no puede superar el stock maximo';
      this.cdr.detectChanges();
      return;
    }
    const payload: ProductoRequest = {
      nombreProducto: this.form.nombreProducto,
      precioVenta: Number(this.form.precioVenta),
      precioCompra: Number(this.form.precioCompra),
      idProveedor: this.form.idProveedor,
      idCategoria: this.form.idCategoria,
      idMarca: this.form.idMarca,
      idAlmacen: this.form.idAlmacen,
      stock: Number(this.form.stock),
      stockMinimo: Number(this.form.stockMinimo),
      stockMaximo: this.form.stockMaximo === null ? 999 : Number(this.form.stockMaximo),
      descripcion: this.form.descripcion,
      observaciones: this.form.observaciones,
      imagenUrl: this.form.imagenUrl,
      estado: this.form.estado
    };

    const request$ = this.editando && this.form.idProducto
      ? this.productosService.actualizar(this.form.idProducto, payload)
      : this.productosService.crear(payload);

    this.guardando = true;
    this.cdr.detectChanges();

    request$.pipe(finalize(() => {
      this.guardando = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = this.editando ? 'Producto actualizado correctamente.' : 'Producto registrado correctamente.';
        this.cargarDatos();
        this.cancelar();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo guardar el producto';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(producto: ProductoDto): void {
    const ok = confirm(`Seguro que quieres eliminar el producto ${producto.nombreProducto}?`);
    if (!ok) return;

    this.procesandoId = producto.idProducto;
    this.cdr.detectChanges();

    this.productosService.eliminar(producto.idProducto).pipe(finalize(() => {
      this.procesandoId = null;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.mensaje = 'Producto eliminado correctamente.';
        this.cargarDatos();
      },
      error: (err) => {
        this.error = err?.error?.message || 'No se pudo eliminar el producto';
        this.cdr.detectChanges();
      }
    });
  }

  productosFiltrados(): ProductoDto[] {
    const texto = this.busqueda.toLowerCase();
    if (!texto) return this.productos;
    return this.productos.filter(p =>
      (p.nombreProducto ?? '').toLowerCase().includes(texto) ||
      (p.sku ?? '').toLowerCase().includes(texto) ||
      (p.proveedor?.nombreProveedor ?? '').toLowerCase().includes(texto) ||
      (p.categoria?.nombre ?? '').toLowerCase().includes(texto) ||
      (p.marca?.nombre ?? '').toLowerCase().includes(texto) ||
      (p.almacen?.nombre ?? '').toLowerCase().includes(texto)
    );
  }

  proveedoresActivos(): ProveedorDto[] {
    return this.proveedores.filter(p => p.estado);
  }

  categoriasActivas(): CategoriaDto[] {
    return this.categorias.filter(c => c.estado);
  }

  marcasActivas(): MarcaDto[] {
    return this.marcas.filter(m => m.estado);
  }

  almacenesActivos(): AlmacenDto[] {
    return this.almacenes.filter(a => a.estado);
  }

  margen(producto: ProductoDto): number {
    return Number(producto.precioVenta ?? 0) - Number(producto.precioCompra ?? 0);
  }

  stockClase(producto: ProductoDto): string {
    const stock = Number(producto.stock ?? 0);
    const minimo = Number(producto.stockMinimo ?? 0);
    if (stock <= 0) return 'stock agotado';
    if (minimo > 0 && stock <= minimo) return 'stock bajo';
    return 'stock disponible';
  }

  trackById(_: number, item: ProductoDto): number {
    return item.idProducto;
  }
}

