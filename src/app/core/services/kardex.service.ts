import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface KardexDto {
  idKardex: number;
  productoId: number;
  sku: string;
  nombreProducto: string;
  tipoMovimiento: string;
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  fecha: string;
  usuario: string;
  motivo: string;
}

@Injectable({
  providedIn: 'root'
})
export class KardexService {
  private apiUrl = 'http://localhost:8080/api/kardex';

  constructor(private http: HttpClient) {}

  listar(): Observable<KardexDto[]> {
    return this.http.get<KardexDto[]>(this.apiUrl);
  }

  buscar(fechaInicio?: string, fechaFin?: string): Observable<KardexDto[]> {
    const url = `${this.apiUrl}/buscar`;
    const params: any = {};
    if (fechaInicio) params.fechaInicio = fechaInicio;
    if (fechaFin) params.fechaFin = fechaFin;
    return this.http.get<KardexDto[]>(url, { params });
  }

  exportar(formato: string, fechaInicio?: string, fechaFin?: string): Observable<Blob> {
    const url = `${this.apiUrl}/exportar/${formato}`;
    const params: any = {};
    if (fechaInicio) params.fechaInicio = fechaInicio;
    if (fechaFin) params.fechaFin = fechaFin;
    return this.http.get(url, { params, responseType: 'blob' });
  }
}
