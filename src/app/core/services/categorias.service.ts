import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategoriaDto {
  idCategoria: number;
  nombre: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface CategoriaRequest {
  nombre: string;
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly apiUrl = 'http://localhost:8080/api/categorias';

  constructor(private http: HttpClient) {}

  listar(): Observable<CategoriaDto[]> {
    return this.http.get<CategoriaDto[]>(this.apiUrl);
  }

  crear(categoria: CategoriaRequest): Observable<CategoriaDto> {
    return this.http.post<CategoriaDto>(this.apiUrl, categoria);
  }

  actualizar(id: number, categoria: CategoriaRequest): Observable<CategoriaDto> {
    return this.http.put<CategoriaDto>(`${this.apiUrl}/${id}`, categoria);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
