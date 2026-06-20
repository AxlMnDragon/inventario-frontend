import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  nombreUsuario = '';
  password = '';
  mostrarPassword = false;
  cargando = false;
  mensaje = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  togglePassword() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  iniciarSesion() {
    if (!this.nombreUsuario.trim() || !this.password.trim()) {
      this.mensaje = 'Completar los campos vacíos';
      return;
    }

    if (this.cargando) return;

    this.cargando = true;
    this.mensaje = '';
    this.cdr.detectChanges();

    this.authService.login(this.nombreUsuario, this.password).subscribe({
      next: (res) => {
        this.authService.guardarSesion(res);
        this.cargando = false;
        this.cdr.detectChanges();
        this.router.navigate(['/app/dashboard']);
      },
      error: (err) => {
        this.mensaje = err.error?.message || 'Credenciales incorrectas';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }
}