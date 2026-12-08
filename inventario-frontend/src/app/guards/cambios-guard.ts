import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { map } from 'rxjs/operators';
import {AuthService} from '../services/auth.service';
import {ConfirmDialogComponent} from '../components/confirm-dialog/confirm-dialog.component';


export interface ComponenteConCambiosSinGuardar {
  tieneCambiosSinGuardar(): boolean;
  mensajeSalida?: {
    titulo?: string;
    mensaje?: string;
  };
}

export const cambiosSinGuardarGuard: CanDeactivateFn<ComponenteConCambiosSinGuardar> = (component) => {
  const authService = inject(AuthService);

  // Si la sesión expiró o se cerró, permitir salir sin mostrar confirmación
  if (!authService.isLoggedIn()) {
    return true;
  }

  if (!component || typeof component.tieneCambiosSinGuardar !== 'function' || !component.tieneCambiosSinGuardar()) {
    return true;
  }

  const dialog = inject(MatDialog);
  const dialogRef = dialog.open(ConfirmDialogComponent, {
    width: '440px',
    disableClose: true,
    data: {
      titulo: component.mensajeSalida?.titulo || 'Trabajo en proceso',
      mensaje: component.mensajeSalida?.mensaje || 'Tienes cambios sin guardar. ¿Estás de acuerdo en abandonar el trabajo para ir a otra sección?',
      textoBoton: 'Sí, abandonar',
      colorBoton: 'primary'
    }
  });

  return dialogRef.afterClosed().pipe(
    map(confirmado => Boolean(confirmado))
  );
};
