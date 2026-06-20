import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MovimientoDto {
  idMovimiento: number;
  tipoMovimiento: string;
  cantidad: number;
  fecha: string;
  motivo: string;
  producto: { idProducto: number; nombreProducto: string } | null;
}

@Injectable({ providedIn: 'root' })
export class MovimientosService {
  private apiUrl = 'http://localhost:8080/api/movimientos';

  constructor(private http: HttpClient) {}

  listar(): Observable<MovimientoDto[]> {
    return this.http.get<MovimientoDto[]>(this.apiUrl);
  }

  crear(movimiento: any): Observable<MovimientoDto> {
    return this.http.post<MovimientoDto>(this.apiUrl, movimiento);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
