import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProveedorDto } from './proveedores.service';

export interface FacturaDto {
  idFactura: number;
  proveedor: ProveedorDto;
  referencia: string;
  fechaFactura: string;
  total: number;
  nombreArchivo: string;
  tipoArchivo: string;
  tamanoBytes: number;
  estado: boolean;
  fechaRegistro: string;
  usuario: string;
}

@Injectable({ providedIn: 'root' })
export class FacturasService {
  private readonly apiUrl = 'http://localhost:8080/api/facturas';

  constructor(private http: HttpClient) {}

  listar(): Observable<FacturaDto[]> {
    return this.http.get<FacturaDto[]>(this.apiUrl);
  }

  crear(data: FormData): Observable<FacturaDto> {
    return this.http.post<FacturaDto>(this.apiUrl, data);
  }

  desactivar(id: number): Observable<FacturaDto> {
    return this.http.delete<FacturaDto>(`${this.apiUrl}/${id}`);
  }
}
