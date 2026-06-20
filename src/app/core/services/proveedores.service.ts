import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProveedorDto {
  idProveedor: number;
  nombreProveedor: string;
  ruc: string;
  telefono: string;
  correo: string;
  direccion: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface ProveedorRequest {
  nombreProveedor: string;
  ruc: string;
  telefono: string;
  correo: string;
  direccion: string;
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  private readonly apiUrl = 'http://localhost:8080/api/proveedores';

  constructor(private http: HttpClient) {}

  listar(): Observable<ProveedorDto[]> {
    return this.http.get<ProveedorDto[]>(this.apiUrl);
  }

  crear(proveedor: ProveedorRequest): Observable<ProveedorDto> {
    return this.http.post<ProveedorDto>(this.apiUrl, proveedor);
  }

  actualizar(id: number, proveedor: ProveedorRequest): Observable<ProveedorDto> {
    return this.http.put<ProveedorDto>(`${this.apiUrl}/${id}`, proveedor);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
