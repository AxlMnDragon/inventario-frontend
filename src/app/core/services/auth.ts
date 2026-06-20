import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(private http: HttpClient) {}

  login(nombreUsuario: string, password: string): Observable<any> {
    return this.http.post<any>('http://localhost:8080/api/auth/login', {
      nombreUsuario,
      password
    });
  }

  obtenerOpciones(): Observable<string[]> {
    return this.http.get<string[]>('http://localhost:8080/api/opciones/me');
  }

  guardarSesion(res: any): void {
    console.log('Respuesta completa:', res);
    
    localStorage.setItem('token', res?.token || '');
    localStorage.setItem('rol', res?.rol || '');
    localStorage.setItem('nombreEmpleado', res?.nombreEmpleado || '');
    localStorage.setItem('nombreUsuario', res?.nombreUsuario || '');
    
    const opciones = Array.isArray(res?.opciones) ? res.opciones : [];
    localStorage.setItem('opciones', JSON.stringify(opciones));
    
    console.log('Opciones guardadas:', localStorage.getItem('opciones'));
    console.log('Rol guardado:', localStorage.getItem('rol'));
  }

  getToken(): string {
    return localStorage.getItem('token') || '';
  }

  getRol(): string {
    const rol = localStorage.getItem('rol') || '';
    console.log('getRol() retorna:', rol);
    return rol;
  }

  getNombreUsuario(): string {
    return localStorage.getItem('nombreUsuario') || '';
  }

  getNombre(): string {
    return localStorage.getItem('nombreEmpleado') || '';
  }

  getOpciones(): string[] {
    const raw = localStorage.getItem('opciones');
    console.log('getOpciones - raw:', raw);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      console.log('getOpciones - parsed:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Error parseando opciones:', e);
      return [];
    }
  }

  actualizarOpciones(opciones: string[]): void {
    localStorage.setItem('opciones', JSON.stringify(Array.isArray(opciones) ? opciones : []));
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.clear();
  }
}
