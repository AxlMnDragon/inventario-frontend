import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardResponse {
  totalProductos: number;
  totalCategorias: number;
  totalMarcas: number;
  totalProveedores: number;
  totalUsuarios: number;
  stockTotal: number;
  productosActivos: number;
  productosInactivos: number;
  movimientosDelDia: number;
  entradasDelDia: number;
  salidasDelDia: number;
  devolucionesDelDia: number;
  productosStockBajo: number;
  productosAgotados: number;
  alertasStock: any[];
  ultimosMovimientos: any[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private apiUrl = 'http://localhost:8080/api/dashboard';

  constructor(private http: HttpClient) {}

  obtener(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.apiUrl);
  }
}