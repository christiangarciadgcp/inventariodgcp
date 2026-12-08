import { Component, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { PresupuestoService } from '../../../services/presupuesto.service';
import { ProductoService } from '../../../services/producto.service';
import { AuthService } from '../../../services/auth.service';
import { Producto } from '../../../models/producto';
import { DetalleItemDTO, PresupuestoCreacionDTO } from '../../../models/presupuesto';
import { Mensaje } from '../../../core/mensaje';
import { Utils } from '../../../core/utils';
import { UbicacionService } from '../../../services/ubicacion.service';
import { Ubicacion } from '../../../models/ubicacion';
import { MayusculasDirective } from '../../../core/directives/mayusculas.directive';
import { ComponenteConCambiosSinGuardar } from '../../../guards/cambios-guard';
import { ConfirmDialogComponent } from '../../confirm-dialog/confirm-dialog.component';

interface DetalleVista {
  producto: Producto;
  cantidad: number;
  cantidadDespachada?: number;
}

@Component({
  selector: 'app-presupuesto-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSelectModule, MatIconModule, MatTableModule,
    MatDividerModule, MatTooltipModule, MatAutocompleteModule,
    MatDialogModule, MayusculasDirective
  ],
  templateUrl: './presupuesto-form.component.html',
  styleUrl: './presupuesto-form.component.css'
})
export class PresupuestoFormComponent implements OnInit, ComponenteConCambiosSinGuardar {

  private fb = inject(FormBuilder);
  private presupuestoService = inject(PresupuestoService);
  private productoService = inject(ProductoService);
  private ubicacionService = inject(UbicacionService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private mensaje = inject(Mensaje);
  private dialog = inject(MatDialog);
  public sn = inject(Utils);
  private route = inject(ActivatedRoute);

  private guardadoExitoso = false;
  private detallesModificados = signal<boolean>(false);
  guardando = signal<boolean>(false);

  mensajeSalida = {
    titulo: 'Presupuesto en proceso',
    mensaje: 'Tienes un presupuesto en proceso sin guardar. ¿Estás de acuerdo en abandonar el trabajo para ir a otra ubicación?'
  };

  @HostListener('window:beforeunload', ['$event'])
  prevenirCierreNavegador(event: BeforeUnloadEvent): void {
    if (this.tieneCambiosSinGuardar()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  tieneCambiosSinGuardar(): boolean {
    if (this.guardadoExitoso) {
      return false;
    }

    if (this.esModoEdicion()) {
      return this.formCabecera.dirty || this.detallesModificados();
    }

    const { nombresolicitud, idUbicacion, observaciones } = this.formCabecera.value;
    const hayDatosEnCabecera = Boolean(
      nombresolicitud?.trim() ||
      idUbicacion ||
      observaciones?.trim()
    );

    return hayDatosEnCabecera || this.detallesAgregados().length > 0;
  }

  esModoEdicion = signal<boolean>(false);
  idPresupuestoEdicion = signal<number | null>(null);
  tabRetorno: number = 0;
  listaProductos = signal<Producto[]>([]);
  listaUbicaciones = signal<Ubicacion[]>([]);
  productosFiltrados = signal<Producto[]>([]);
  detallesAgregados = signal<DetalleVista[]>([]);

  formCabecera = this.fb.group({
    nombresolicitud: ['', Validators.required],
    idUbicacion: [null as number | null, Validators.required],
    observaciones: ['']
  });

  productoSeleccionado: Producto | null = null;
  busquedaTexto: any = '';
  cantidadSeleccionada: number = 0;

  displayedColumns: string[] = ['producto', 'cantidad', 'acciones'];

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['returnTab']) {
        this.tabRetorno = +params['returnTab'];
      }
    });

    this.productoService.getProductosGenericos().subscribe(data => {
      const dataOrdenada = data.sort((a, b) =>
        a.nombreproducto.localeCompare(b.nombreproducto, 'es', { sensitivity: 'base' })
      );

      this.listaProductos.set(dataOrdenada);
      this.productosFiltrados.set(dataOrdenada);
    });

    this.ubicacionService.getUbicacionesActivas().subscribe(data => {
      this.listaUbicaciones.set(data);
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esModoEdicion.set(true);
      this.idPresupuestoEdicion.set(Number(idParam));
      this.cargarDatosPresupuesto(this.idPresupuestoEdicion()!);
    }
  }

  cargarDatosPresupuesto(id: number) {
    this.presupuestoService.obtenerPorId(id).subscribe(presupuesto => {
      this.formCabecera.patchValue({
        nombresolicitud: presupuesto.nombre_presupuesto,
        idUbicacion: presupuesto.ubicacion?.idUbicacion,
        observaciones: presupuesto.observaciones || null
      });
      this.formCabecera.markAsPristine();
    });

    this.presupuestoService.listarDetalles(id).subscribe(detalles => {
      const itemsMapeados = detalles.map(d => ({
        producto: d.producto,
        cantidad: d.cantidad_solicitada,
        cantidadDespachada: d.cantidad_despachada || 0
      }));

      itemsMapeados.sort((a, b) =>
        a.producto.nombreproducto.localeCompare(b.producto.nombreproducto, 'es', { sensitivity: 'base' })
      );

      this.detallesAgregados.set(itemsMapeados);
      this.detallesModificados.set(false);
    });
  }

  filtrar(event: Event) {
    const input = event.target as HTMLInputElement;
    const valor = input.value.toLowerCase();

    if (this.productoSeleccionado) {
      this.productoSeleccionado = null;
    }

    const filtrados = this.listaProductos().filter(p => {
      return p.nombreproducto.toLowerCase().includes(valor) ||
        (p.skuproducto && p.skuproducto.toLowerCase().includes(valor));
    });

    this.productosFiltrados.set(filtrados);
  }

  seleccionarProducto(evento: any) {
    const producto = evento.option.value;
    this.productoSeleccionado = producto;
  }

  displayFn(producto: Producto): string {
    return (producto && producto.nombreproducto) ? producto.nombreproducto : '';
  }

  limpiarInputsProducto() {
    this.productoSeleccionado = null;
    this.busquedaTexto = '';
    this.cantidadSeleccionada = 0;
    this.productosFiltrados.set([...this.listaProductos()]);
  }

  agregarProducto() {
    if (!this.productoSeleccionado) {
      this.mensaje.open('Agregue un material a la lista', 'warning');
      return;
    }

    if (this.cantidadSeleccionada <= 0 || !this.cantidadSeleccionada) {
      this.mensaje.open('Ingrese una cantidad mayor a cero', 'warning');
      return;
    }

    const itemsActuales = this.detallesAgregados();
    const existe = itemsActuales.find(d => d.producto.idProducto === this.productoSeleccionado?.idProducto);

    let nuevaLista: DetalleVista[];

    if (existe) {
      nuevaLista = itemsActuales.map(item => {
        if (item.producto.idProducto === this.productoSeleccionado?.idProducto) {
          return { ...item, cantidad: item.cantidad + this.cantidadSeleccionada };
        }
        return item;
      });
    } else {
      const nuevoDetalle: DetalleVista = {
        producto: this.productoSeleccionado,
        cantidad: this.cantidadSeleccionada,
        cantidadDespachada: 0
      };
      nuevaLista = [...itemsActuales, nuevoDetalle];
    }

    nuevaLista.sort((a, b) =>
      a.producto.nombreproducto.localeCompare(b.producto.nombreproducto, 'es', { sensitivity: 'base' })
    );

    this.detallesAgregados.set(nuevaLista);
    this.detallesModificados.set(true);
    this.limpiarInputsProducto();
  }

  // ==========================================
  // CONTROLES DE CANTIDAD TIPO CARRITO
  // ==========================================

  tieneEntregasDespachadas(item: DetalleVista): boolean {
    return (item.cantidadDespachada || 0) > 0;
  }

  obtenerCantidadMinima(item: DetalleVista): number {
    return Math.max(1, item.cantidadDespachada || 0);
  }

  aumentarCantidad(itemTarget: DetalleVista): void {
    this.detallesAgregados.update(lista =>
      lista.map(item =>
        item.producto.idProducto === itemTarget.producto.idProducto
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      )
    );
    this.detallesModificados.set(true);
  }

  disminuirCantidad(itemTarget: DetalleVista): void {
    const minimo = this.obtenerCantidadMinima(itemTarget);
    if (itemTarget.cantidad <= minimo) {
      if (this.tieneEntregasDespachadas(itemTarget)) {
        this.mensaje.open(`No puede ser menor a lo ya despachado (${minimo})`, 'warning');
      }
      return;
    }

    this.detallesAgregados.update(lista =>
      lista.map(item =>
        item.producto.idProducto === itemTarget.producto.idProducto
          ? { ...item, cantidad: item.cantidad - 1 }
          : item
      )
    );
    this.detallesModificados.set(true);
  }

  actualizarCantidadManual(itemTarget: DetalleVista, event: Event): void {
    const input = event.target as HTMLInputElement;
    const minimo = this.obtenerCantidadMinima(itemTarget);
    const valorIngresado = parseInt(input.value, 10);

    let cantidadFinal = valorIngresado;

    if (isNaN(valorIngresado) || valorIngresado < minimo) {
      cantidadFinal = minimo;
      if (this.tieneEntregasDespachadas(itemTarget) && !isNaN(valorIngresado) && valorIngresado < minimo) {
        this.mensaje.open(`La cantidad mínima permitida es ${minimo} (ya despachado)`, 'warning');
      }
    }

    input.value = String(cantidadFinal);

    if (cantidadFinal !== itemTarget.cantidad) {
      this.detallesAgregados.update(lista =>
        lista.map(item =>
          item.producto.idProducto === itemTarget.producto.idProducto
            ? { ...item, cantidad: cantidadFinal }
            : item
        )
      );
      this.detallesModificados.set(true);
    }
  }

  eliminarDetalle(itemTarget: DetalleVista): void {
    if (this.tieneEntregasDespachadas(itemTarget)) {
      this.mensaje.open('No se puede eliminar un material que ya tiene entregas despachadas.', 'warning');
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      disableClose: true,
      data: {
        titulo: '¿Quitar material?',
        mensaje: `¿Está seguro de quitar "${itemTarget.producto.nombreproducto}" de la lista del presupuesto?`,
        textoBoton: 'Quitar',
        colorBoton: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.detallesAgregados.update(prev =>
          prev.filter(item =>
            itemTarget.producto.idProducto !== undefined
              ? item.producto.idProducto !== itemTarget.producto.idProducto
              : item !== itemTarget
          )
        );
        this.detallesModificados.set(true);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/presupuesto'], { queryParams: { tab: this.tabRetorno } });
  }

  guardarSolicitud() {
    if (this.guardando()) return;

    if (this.formCabecera.invalid) {
      this.formCabecera.markAllAsTouched();
      this.mensaje.open('Por favor, complete los campos obligatorios', 'warning');
      return;
    }

    if (this.detallesAgregados().length === 0) {
      this.mensaje.open('Debe agregar al menos un producto a la lista.', 'warning');
      return;
    }

    this.guardando.set(true);

    const itemsDTO: DetalleItemDTO[] = this.detallesAgregados().map(d => ({
      idProducto: d.producto.idProducto!,
      cantidad: d.cantidad
    }));

    const dto: PresupuestoCreacionDTO = {
      nombrePresupuesto: this.formCabecera.value.nombresolicitud!,
      idUsuario: this.authService.getIdUsuarioActual(),
      idUbicacion: this.formCabecera.value.idUbicacion!,
      observaciones: this.formCabecera.value.observaciones!,
      items: itemsDTO
    };

    if (this.esModoEdicion()) {
      this.presupuestoService.actualizarPresupuesto(this.idPresupuestoEdicion()!, dto).subscribe({
        next: () => {
          this.guardadoExitoso = true;
          this.guardando.set(false);
          this.mensaje.open('Presupuesto actualizado exitosamente', 'exito');
          this.router.navigate(['/presupuesto'], { queryParams: { tab: this.tabRetorno } });
        },
        error: (err) => {
          this.guardando.set(false);
          const msg = err.error?.mensaje || err.error?.message || 'Error al actualizar Presupuesto';
          this.mensaje.open(msg, 'error');
        }
      });
    } else {
      this.presupuestoService.crearPresupuesto(dto).subscribe({
        next: () => {
          this.guardadoExitoso = true;
          this.guardando.set(false);
          this.mensaje.open('Solicitud creada exitosamente', 'exito');
          this.router.navigate(['/presupuesto'], { queryParams: { tab: 0 } });
        },
        error: (err) => {
          this.guardando.set(false);
          const msg = err.error?.mensaje || err.error?.message || 'Error al guardar';
          this.mensaje.open(msg, 'error');
        }
      });
    }
  }
}
