import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoriaDto } from './categorias.service';
import { MarcaDto } from './marcas.service';
import { ProveedorDto } from './proveedores.service';

export interface AlmacenResumenDto {
  idAlmacen: number;
  nombre: string;
  ubicacion: string;
  descripcion: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface ProductoDto {
  idProducto: number;
  sku: string;
  nombreProducto: string;
  precioVenta: number;
  precioCompra: number;
  stock: number;
  stockMinimo: number;
  stockMaximo: number;
  descripcion: string;
  observaciones: string;
  imagenUrl: string;
  margen: number;
  rentabilidad: number;
  estado: boolean;
  fechaRegistro: string;
  proveedor: ProveedorDto | null;
  categoria: CategoriaDto | null;
  marca: MarcaDto | null;
  almacen: AlmacenResumenDto | null;
}

export interface ProductoRequest {
  nombreProducto: string;
  precioVenta: number;
  precioCompra: number;
  idProveedor: number | null;
  idCategoria: number | null;
  idMarca: number | null;
  idAlmacen: number | null;
  stock: number;
  stockMinimo: number;
  stockMaximo: number | null;
  descripcion: string;
  observaciones: string;
  imagenUrl: string;
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly apiUrl = 'http://localhost:8080/api/productos';

  constructor(private http: HttpClient) {}

  listar(): Observable<ProductoDto[]> {
    return this.http.get<ProductoDto[]>(this.apiUrl);
  }

  crear(producto: ProductoRequest): Observable<ProductoDto> {
    return this.http.post<ProductoDto>(this.apiUrl, producto);
  }

  actualizar(id: number, producto: ProductoRequest): Observable<ProductoDto> {
    return this.http.put<ProductoDto>(`${this.apiUrl}/${id}`, producto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
