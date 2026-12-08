import {Routes} from '@angular/router';
import {DashboardComponent} from './components/dashboard/dashboard.component';
import {LoginComponent} from './components/auth/login/login.component';

import {CatalogoComponent} from './components/catalogo/catalogo.component';
import {CategoriaComponent} from './components/categoria/categoria-list/categoria.component';
import {ProveedorListComponent} from './components/proveedor/proveedor-list/proveedor-list.component';
import {BodegaListComponent} from './components/bodega/bodega-list/bodega-list.component';
import {
  UnidadesMedidasListComponent
} from './components/unidades-medidas/unidades-medidas-list/unidades-medidas-list.component';
import {ProductoListComponent} from './components/producto/producto-list/producto-list.component';
import {UsuarioListComponent} from './components/usuario/usuario-list/usuario-list.component';
import {SolicitudFormComponent} from './components/solicitud-compra/solicitud-form/solicitud-form.component';
import {SolicitudListComponent} from './components/solicitud-compra/solicitud-list/solicitud-list.component';
import {InventarioListComponent} from './components/inventario/inventario-list/inventario-list.component';
import {InventarioDetalleComponent} from './components/inventario/inventario-detalle/inventario-detalle.component';
import {MainLayoutComponent} from './components/layout/main-layout/main-layout.component';
import {UnderConstructionComponent} from './components/under-construction/under-construction.component';
import {PresupuestoFormComponent} from './components/presupuesto/presupuesto-form/presupuesto-form.component';
import {
  PresupuestoRevisionComponent
} from './components/presupuesto/presupuesto-revision/presupuesto-revision.component';
import {PresupuestoListComponent} from './components/presupuesto/presupuesto-list/presupuesto-list.component';
import {
  InventarioMovimientoComponent
} from './components/inventario/inventario-movimiento/inventario-movimiento.component';
import {
  InventarioMovimientoStockComponent
} from './components/inventario/inventario-movimiento-stock/inventario-movimiento-stock.component';
import {InventarioDescargoComponent} from './components/inventario/inventario-descargo/inventario-descargo.component';
import {MarcaListComponent} from './components/catalogos/marca/marca-list/marca-list.component';
import {ModeloListComponent} from './components/catalogos/modelo/modelo-list/modelo-list.component';
import {permisosGuard} from './guards/permisos-guard';
import {authGuard} from './guards/auth-guard';
import {ProductoDiccionarioComponent} from './components/producto/producto-diccionario/producto-diccionario.component';
import {
  SugerenciasListComponent
} from './components/producto/producto-sugerencia/sugerencia-list/sugerencia-list.component';
import {UbicacionListComponent} from './components/catalogos/ubicacion/ubicacion-list/ubicacion-list.component';
import {
  InventarioMovimientoHistorialComponent
} from './components/inventario/inventario-movimiento-historial/inventario-movimiento-historial.component';
import {
  InventarioSnapshotDiarioComponent
} from './components/inventario/inventario-snapshot-diario/inventario-snapshot-diario.component';

import { roles } from './core/roles';
import {
  PresupuestoDespachoComponent
} from './components/presupuesto/presupuesto-despacho/presupuesto-despacho.component';
import {InventarioConsultaComponent} from './components/inventario/inventario-consulta/inventario-consulta.component';
import { AsignacionListComponent } from './components/asignacion/asignacion-list/asignacion-list.component';
import { AsignacionFormComponent } from './components/asignacion/asignacion-form/asignacion-form.component';
import { AsignacionTrazabilidadComponent } from './components/asignacion/asignacion-trazabilidad/asignacion-trazabilidad.component';
import {cambiosSinGuardarGuard} from './guards/cambios-guard';

export const routes: Routes = [

  /****************************************************************
              Rutas Login no se necesita authGuardian
   *****************************************************************/
  {
    path: 'login',
    component: LoginComponent,
    title: 'Bodegas UTDI'
  },

  /****************************************************************
              Rutas Protegidas (Debe haber iniciado Sesion )
   *****************************************************************/
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard], // SEGURIDAD A TODO EL BLOQUE
    children: [

      /**********************************
                    DashBoard
       ***********************************/
      {
        path: 'dashboard',
        component: DashboardComponent,
        title: 'Dashboard | Bodegas UTDI',
        data: {breadcrumb: 'Dashboard'}
      },

      /*********************************
                   Catalogos
       **********************************/
      {
        path: 'catalogos',
        canActivate: [permisosGuard],
        data: {
          breadcrumb: 'Catálogos',
          roles: roles.INVENTARIO2
        },
        children: [
          {
            path: '',
            component: CatalogoComponent
          },
          {
            path: 'categorias',
            component: CategoriaComponent,
            title: 'Categorías',
            data: {breadcrumb: 'Categorías'}
          },
          {
            path: 'proveedores',
            component: ProveedorListComponent,
            title: 'Proveedores',
            data: {breadcrumb: 'Proveedores'}
          },
          {
            path: 'bodegas',
            component: BodegaListComponent,
            title: 'Bodegas',
            data: {breadcrumb: 'Bodegas'}
          },
          {
            path: 'unidades',
            component: UnidadesMedidasListComponent,
            title: 'Unidades de Medida',
            data: {breadcrumb: 'Unidades de Medida'}
          },
          {
            path: 'productos',
            component: ProductoListComponent,
            title: 'Materiales y Equipo',
            data: {breadcrumb: 'Materiales y Equipo'}
          },
          {
            path: 'marcas',
            component: MarcaListComponent,
            title: 'Marcas',
            data: {breadcrumb: 'Marcas'}
          },
          {
            path: 'modelos',
            component: ModeloListComponent,
            title: 'Modelos',
            data: {breadcrumb: 'Modelos'}
          },
          {
            path: 'ubicaciones',
            component: UbicacionListComponent,
            title: 'Ubicaciones',
            data: {breadcrumb: 'Ubicaciones'}
          },

        ]
      },

      /*********************************
                    Usuarios
       ***********************************/
      {
        path: 'usuarios',
        canActivate: [permisosGuard],
        component: UsuarioListComponent,
        title: 'Usuarios',
        data: {
          breadcrumb: 'Usuarios',
          roles: roles.ADMIN
        }
      },

      /**********************************
                  Presupuesto
       ***********************************/
      {
        path: 'presupuesto',
        data: {breadcrumb: 'Presupuestos'},
        children: [
          {
            path: '',
            component: PresupuestoListComponent,
            title: 'Presupuestos',
          },
          {
            path: 'nuevo_presupuesto',
            component: PresupuestoFormComponent,
            canDeactivate: [cambiosSinGuardarGuard],
            title: 'Nuevo Presupuesto',
            data: {breadcrumb: 'Nuevo Presupuesto'}
          },
          {
            path: 'editar_presupuesto/:id',
            component: PresupuestoFormComponent,
            canDeactivate: [cambiosSinGuardarGuard],
            title: ' Editar Presupuesto',
            data: {breadcrumb: 'Editar Presupuesto'}
          },
          {
            path: 'revision/:id',
            component: PresupuestoRevisionComponent,
            title: 'Revisión Presupuestos',
            data: {breadcrumb: 'Revisión de Stock'}
          },
          {
            path: 'despachar/:id',
            component: PresupuestoDespachoComponent,
            title: 'Presupuesto Despacho',
            data: {breadcrumb: 'Despacho Presupuesto'}
          }
        ]
      },

      /**********************************
                    Proyectos
       ***********************************/
      {
        path: 'proyecto',
        component: UnderConstructionComponent,
        title: 'Proyectos',
        data: {breadcrumb: 'Proyectos'}
      },

      /**********************************
            Diccionario de Materiales
       ***********************************/

      {
        path: 'diccionario-materiales',
        component: ProductoDiccionarioComponent,
        title: 'Diccionario de Materiales',
        data: {breadcrumb: 'Diccionario de Materiales y equipos'}

      },

      /**********************************
              Sugerencia de Materiales
       ***********************************/
      {
        path: 'sugerencia-materiales',
        component: SugerenciasListComponent,
        title: 'Sugerencia de Materiales',
        data: {breadcrumb: 'Sugerencia de Materiales'}

      },

      /**********************************
       Consulta de Materiales
       ***********************************/
      {
        path: 'inventario-consulta',
        component: InventarioConsultaComponent,
        title: 'Consulta de Materiales',
        data: {breadcrumb: 'Consulta de Materiales'}

      },



      /*********************************
              Solicitudes de Compra
       **********************************/
      {
        path: 'solicitud-compra',
        canActivate: [permisosGuard],
        data: {
          breadcrumb: 'Solicitudes de Compra',
          roles: roles.INVENTARIO
        },
        children: [
          {
            path: '',
            component: SolicitudListComponent,
            title: 'Solicitud de Compra',
          },
          {
            path: 'nueva_solicitud_compra',
            component: SolicitudFormComponent,
            title: 'Nueva solicitud de Compra',
            data: {breadcrumb: 'Nueva Solicitud de Compra'}
          },
          {
            path: 'editar_solicitud_compra/:id',
            component: SolicitudFormComponent,
            title: 'Editar solicitud de Compra',
            data: {breadcrumb: 'Editar Solicitud de Compra'}
          },
        ]
      },

      /*********************************
                  Inventario
       **********************************/
      {
        path: 'inventario',
        canActivate: [permisosGuard],
        data: {
          breadcrumb: 'Inventarios',
          roles: roles.INVENTARIO
        },
        children: [
          {
            path: '',
            component: InventarioListComponent,
            title: 'Inventarios',
          },
          {
            path: 'bodega/:id',
            component: InventarioDetalleComponent,
            title: 'Inventario Detalle',
            data: {breadcrumb: 'Existencias'}
          },
        ]
      },

      /******************************************
        Movimiento de Inventario como lista
       *******************************************/
      {
        path: 'movimientos',
        canActivate: [permisosGuard],
        component: InventarioMovimientoStockComponent,
        title: 'Movimientos de Inventario',
        data: {
          breadcrumb: 'Movimientos de Inventario',
          roles: roles.INVENTARIO2
        }
      },

      /*******************************************
            Movimiento de Inventario individual
       ********************************************/
      {
        path: 'movimientoindividual',
        canActivate: [permisosGuard],
        component: InventarioMovimientoComponent,
        data: {
          breadcrumb: 'Asignacion de Equipos',
          roles: roles.INVENTARIO2
        }
      },

      /*********************************
                      Descargo
       **********************************/
      {
        path: 'descargo',
        canActivate: [permisosGuard],
        component: InventarioDescargoComponent,
        title: 'Descargo de Inventario',
        data: {
          breadcrumb: 'Descargo de Materiales',
          roles: roles.INVENTARIO2
        }
      },

      /*********************************
                Asignaciones
       **********************************/
      {
        path: 'asignaciones',
        canActivate: [permisosGuard],
        data: {
          breadcrumb: 'Asignaciones',
          roles: roles.INVENTARIO
        },
        children: [
          { path: '',
            component: AsignacionListComponent,
            title: 'Asignaciones',
            data: { breadcrumb: 'Asignaciones' }
          },
          { path: 'nueva',
            component: AsignacionFormComponent,
            title: 'Nueva Asignacion',
            data: { breadcrumb: 'Nueva Asignación' }
          },
          { path: 'editar/:id',
            component: AsignacionFormComponent,
            title: 'Editar Asignacion',
            data: { breadcrumb: 'Editar Asignación' }
          },
          { path: 'trazabilidad',
            title: 'Historial de Asignaciones',
            component: AsignacionTrazabilidadComponent,
            data: { breadcrumb: 'Trazabilidad de Equipos' }
          }
        ]
      },

      {
        path: 'movimientos-historial',
        canActivate: [permisosGuard],
        component: InventarioMovimientoHistorialComponent,
        title: 'Historial de Movimientos',
        data: {
          breadcrumb: 'Historial de Movimientos',
          roles: roles.INVENTARIO
        }
      },

      {
        path: 'snapshots',
        canActivate: [permisosGuard],
        component: InventarioSnapshotDiarioComponent,
        title: 'Cierre de Inventario',
        data: {
          breadcrumb: 'Snapshot Diario',
          roles: roles.INVENTARIO
        }
      },


      /*********************************
       Url Inicial
       ***********************************/
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'}
    ]
  },

  /***************************************************************
   Rutas que no existen, redirigen a login
   *****************************************************************/
  {path: '**', redirectTo: 'login'}
];
