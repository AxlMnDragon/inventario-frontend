import { Component } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  logout() {

    const ok = confirm('¿Seguro que quieres cerrar sesión?');

    if (ok) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }

  }
}