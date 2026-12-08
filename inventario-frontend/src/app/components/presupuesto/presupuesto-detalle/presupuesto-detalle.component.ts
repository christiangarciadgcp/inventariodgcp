import { Component, Inject, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Utils } from '../../../core/utils';
import { Mensaje } from '../../../core/mensaje';
import { AuthService } from '../../../services/auth.service';
import { PresupuestoService } from '../../../services/presupuesto.service';
import { Presupuesto, PresupuestoCambioAuditoria, PresupuestoDetalle } from '../../../models/presupuesto';
import { PresupuestoHistorialCambioDialogComponent } from '../presupuesto-historial-cambio-dialog/presupuesto-historial-cambio-dialog.component';

@Component({
  selector: 'app-presupuesto-detalle',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatButtonModule, MatIconModule,
    MatTableModule, MatDividerModule, MatTooltipModule
  ],
  templateUrl: './presupuesto-detalle.component.html',
  styleUrl: './presupuesto-detalle.component.css',
})
export class PresupuestoDetalleComponent implements OnInit {

  private presupuestoService = inject(PresupuestoService);
  private cdr = inject(ChangeDetectorRef);
  public utils = inject(Utils);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private mensaje = inject(Mensaje);

  dataSource = new MatTableDataSource<PresupuestoDetalle>([]);
  displayedColumns: string[] = ['producto', 'cantidad'];

  cargando: boolean = true;
  esJefeUTDI = signal<boolean>(false);

  constructor(
    public dialogRef: MatDialogRef<PresupuestoDetalleComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { presupuesto: Presupuesto }
  ) {}

  ngOnInit(): void {
    const rolActual = this.authService.getRolUsuario();
    this.esJefeUTDI.set(rolActual === 'jefe utdi');

    this.cargarDetalles();
  }

  cargarDetalles() {
    this.cargando = true;
    const id = this.data.presupuesto.idPresupuesto;

    if (id) {
      this.presupuestoService.listarDetalles(id).subscribe({
        next: (detalles) => {
          const detallesOrdenados = [...detalles].sort((a, b) =>
            (a.producto?.nombreproducto || '').localeCompare(
              b.producto?.nombreproducto || '',
              'es',
              { sensitivity: 'base' }
            )
          );

          this.dataSource.data = detallesOrdenados;
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.cargando = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  verCambiosHistorial(historial: any): void {
    if (!historial?.detalleCambio) {
      this.mensaje.open('No hay detalle de cambios registrado para esta edición.', 'info');
      return;
    }

    try {
      const auditoria: PresupuestoCambioAuditoria =
        typeof historial.detalleCambio === 'string'
          ? JSON.parse(historial.detalleCambio)
          : historial.detalleCambio;

      this.dialog.open(PresupuestoHistorialCambioDialogComponent, {
        width: '720px',
        maxWidth: '95vw',
        autoFocus: false,
        data: {
          idPresupuesto: this.data.presupuesto.idPresupuesto,
          accion: historial.accion,
          usuario: historial.usuario?.nombreusuario || 'Usuario',
          fecha: historial.fecha,
          auditoria
        }
      });
    } catch (e) {
      console.error('Error al parsear detalleCambio:', e);
      this.mensaje.open('No se pudo leer el detalle de cambios de esta edición.', 'error');
    }
  }

  cerrar() {
    this.dialogRef.close();
  }
}
