import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MarcaDto {
  idMarca: number;
  nombre: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface MarcaRequest {
  nombre: string;
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class MarcasService {
  private readonly apiUrl = 'http://localhost:8080/api/marcas';

  constructor(private http: HttpClient) {}

  listar(): Observable<MarcaDto[]> {
    return this.http.get<MarcaDto[]>(this.apiUrl);
  }

  crear(marca: MarcaRequest): Observable<MarcaDto> {
    return this.http.post<MarcaDto>(this.apiUrl, marca);
  }

  actualizar(id: number, marca: MarcaRequest): Observable<MarcaDto> {
    return this.http.put<MarcaDto>(`${this.apiUrl}/${id}`, marca);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
