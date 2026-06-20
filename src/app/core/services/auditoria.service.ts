import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuditoriaDto {
  idAuditoria: number;
  idUsuario: number | null;
  usuario: string;
  nombreCuenta: string;
  rolUsuario: string;
  accion: string;
  entidad: string;
  entidadId: string;
  valorAnterior: string | null;
  valorNuevo: string | null;
  modulo: string;
  descripcion: string;
  fecha: string;
}

@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private readonly apiUrl = 'http://localhost:8080/api/auditoria';

  constructor(private http: HttpClient) {}

  listar(): Observable<AuditoriaDto[]> {
    return this.http.get<AuditoriaDto[]>(this.apiUrl);
  }
}
