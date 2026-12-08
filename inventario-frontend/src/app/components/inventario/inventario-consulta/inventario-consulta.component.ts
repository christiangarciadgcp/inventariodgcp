import { Component, OnInit, inject, signal, effect, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { InventarioService } from '../../../services/inventario.service';
import { Mensaje } from '../../../core/mensaje';

export interface MaterialConsulta {
  idProducto: number;
  sku: string;
  nombreGenerico: string;
  marcas: string[];
  unidadMedida: string;
  totalStockGlobal: number;
  desglosePorBodega: { nombreBodega: string, cantidad: number }[];
}

@Component({
  selector: 'app-inventario-consulta',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule,
    RouterLink, MatProgressSpinnerModule
  ],
  templateUrl: './inventario-consulta.component.html',
  styleUrl: './inventario-consulta.component.css'
})
export class InventarioConsultaComponent implements OnInit {

  private inventarioService = inject(InventarioService);
  private mensaje = inject(Mensaje);

  cargando = signal<boolean>(true);
  displayedColumns: string[] = ['producto', 'marca', 'stockGlobal', 'desglose'];
  dataSource = new MatTableDataSource<MaterialConsulta>([]);

  paginator = viewChild(MatPaginator);
  sort = viewChild(MatSort);

  constructor() {
    effect(() => {
      const paginadorActual = this.paginator();
      const sortActual = this.sort();

      if (paginadorActual) {
        this.dataSource.paginator = paginadorActual;
      }
      if (sortActual) {
        this.dataSource.sort = sortActual;
      }
    });

    this.dataSource.filterPredicate = (data: MaterialConsulta, filter: string) => {
      const marcasStr = (data.marcas || []).join(' ');
      const bodegasStr = (data.desglosePorBodega || []).map(b => b.nombreBodega).join(' ');
      const searchStr = (data.sku + ' ' + data.nombreGenerico + ' ' + marcasStr + ' ' + bodegasStr).toLowerCase();
      return searchStr.includes(filter);
    };
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos() {
    this.cargando.set(true);

    this.inventarioService.consultarDisponibilidadMateriales().subscribe({
      next: (data: MaterialConsulta[]) => {
        this.dataSource.data = data;
        this.cargando.set(false);
      },
      error: (err) => {
        const msg = err.error?.mensaje || err.error?.message || 'Error al cargar la consulta de materiales';
        this.mensaje.open(msg, 'error');
        this.cargando.set(false);
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
