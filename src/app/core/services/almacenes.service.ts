import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductoDto } from './productos.service';

export interface AlmacenDto {
  idAlmacen: number;
  nombre: string;
  ubicacion: string;
  descripcion: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface AlmacenRequest {
  nombre: string;
  ubicacion: string;
  descripcion: string;
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class AlmacenesService {
  private readonly apiUrl = 'http://localhost:8080/api/almacenes';

  constructor(private http: HttpClient) {}

  listar(): Observable<AlmacenDto[]> {
    return this.http.get<AlmacenDto[]>(this.apiUrl);
  }

  activos(): Observable<AlmacenDto[]> {
    return this.http.get<AlmacenDto[]>(`${this.apiUrl}/activos`);
  }

  productos(id: number): Observable<ProductoDto[]> {
    return this.http.get<ProductoDto[]>(`${this.apiUrl}/${id}/productos`);
  }

  crear(almacen: AlmacenRequest): Observable<AlmacenDto> {
    return this.http.post<AlmacenDto>(this.apiUrl, almacen);
  }

  actualizar(id: number, almacen: AlmacenRequest): Observable<AlmacenDto> {
    return this.http.put<AlmacenDto>(`${this.apiUrl}/${id}`, almacen);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
