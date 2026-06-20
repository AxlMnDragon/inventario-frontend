import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DevolucionDto {
  idDevolucion: number;
  idMovimiento: number | null;
  idProducto: number | null;
  producto: string;
  cantidad: number;
  motivo: string;
  fecha: string;
  usuarioResponsable: string;
  cuentaResponsable: string;
  estado: 'PENDIENTE' | 'RESUELTO' | 'RECHAZADO';
}

@Injectable({ providedIn: 'root' })
export class DevolucionesService {
  private readonly apiUrl = 'http://localhost:8080/api/devoluciones';

  constructor(private http: HttpClient) {}

  listar(): Observable<DevolucionDto[]> {
    return this.http.get<DevolucionDto[]>(this.apiUrl);
  }
}
