import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Utils } from '../../../core/utils';
import { PresupuestoCambioAuditoria } from '../../../models/presupuesto';

export interface HistorialCambioDialogData {
  idPresupuesto: number;
  accion: string;
  usuario: string;
  fecha: string;
  auditoria: PresupuestoCambioAuditoria;
}

@Component({
  selector: 'app-presupuesto-historial-cambio-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './presupuesto-historial-cambio-dialog.component.html',
  styleUrl: './presupuesto-historial-cambio-dialog.component.css'
})
export class PresupuestoHistorialCambioDialogComponent {

  public utils = inject(Utils);
  displayedColumnsSnapshot: string[] = ['material', 'cantidad'];

  constructor(
    public dialogRef: MatDialogRef<PresupuestoHistorialCambioDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: HistorialCambioDialogData
  ) {}

  get totalCambios(): number {
    const a = this.data.auditoria;
    return (
      (a.cambiosCabecera?.length || 0) +
      (a.materialesAgregados?.length || 0) +
      (a.materialesModificados?.length || 0) +
      (a.materialesEliminados?.length || 0)
    );
  }

  getDiferencia(antes: number, despues: number): string {
    const diff = despues - antes;
    return diff > 0 ? `+${diff}` : `${diff}`;
  }

  cerrar(): void {
    this.dialogRef.close();
  }
}
