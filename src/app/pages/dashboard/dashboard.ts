import { Component, OnInit, AfterViewInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, DashboardResponse } from '../../core/services/dashboard.service';
import { finalize } from 'rxjs';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {
  data: DashboardResponse | null = null;
  cargando = false;
  error = '';
  private charts: Chart[] = [];

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.crearGraficos();
    }, 500);
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.dashboardService.obtener()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (res) => {
          this.data = res;
          this.cdr.detectChanges();
          setTimeout(() => this.crearGraficos(), 300);
        },
        error: (err) => {
          console.error('Error al cargar dashboard:', err);
          this.error = 'No se pudo cargar el dashboard';
          this.cdr.detectChanges();
        }
      });
  }

  get tieneAlertas(): boolean {
    return this.data?.alertasStock !== undefined && 
           this.data?.alertasStock !== null && 
           this.data.alertasStock.length > 0;
  }

  get alertasStock(): any[] {
    return this.data?.alertasStock || [];
  }

  crearGraficos(): void {
    this.destroyCharts();

    if (!this.data) return;

    const ctx1 = document.getElementById('movimientosChart') as HTMLCanvasElement;
    const ctx2 = document.getElementById('productosChart') as HTMLCanvasElement;

    if (ctx1) {
      this.charts.push(new Chart(ctx1, {
        type: 'doughnut',
        data: {
          labels: ['Entradas', 'Salidas', 'Devoluciones'],
          datasets: [{
            data: [
              this.data.entradasDelDia || 0,
              this.data.salidasDelDia || 0,
              this.data.devolucionesDelDia || 0
            ],
            backgroundColor: ['#28a745', '#dc3545', '#ffc107'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 15,
                usePointStyle: true
              }
            }
          }
        }
      }));
    }

    if (ctx2) {
      this.charts.push(new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: ['Activos', 'Inactivos'],
          datasets: [{
            label: 'Productos',
            data: [
              this.data.productosActivos || 0,
              this.data.productosInactivos || 0
            ],
            backgroundColor: ['#28a745', '#dc3545'],
            borderRadius: 6,
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1
              }
            }
          }
        }
      }));
    }
  }

  destroyCharts(): void {
    this.charts.forEach(chart => chart.destroy());
    this.charts = [];
  }
}