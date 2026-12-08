package com.sistemainventario.inventario.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PresupuestoCambioAuditoriaDTO {

    private List<CambioCabeceraDTO> cambiosCabecera = new ArrayList<>();
    private List<CambioMaterialDTO> materialesAgregados = new ArrayList<>();
    private List<CambioMaterialDTO> materialesEliminados = new ArrayList<>();
    private List<CambioMaterialDTO> materialesModificados = new ArrayList<>();
    private EstadoAnteriorDTO estadoAnterior;

    public boolean tieneCambios() {
        return !cambiosCabecera.isEmpty()
                || !materialesAgregados.isEmpty()
                || !materialesEliminados.isEmpty()
                || !materialesModificados.isEmpty();
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CambioCabeceraDTO {
        private String campo;
        private String antes;
        private String despues;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CambioMaterialDTO {
        private Integer idProducto;
        private String nombreProducto;
        private String unidadMedida;
        private Integer cantidadAntes;
        private Integer cantidadDespues;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class EstadoAnteriorDTO {
        private String destino;
        private String nombreProyecto;
        private String observaciones;
        private List<ItemSnapshotDTO> items = new ArrayList<>();
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ItemSnapshotDTO {
        private Integer idProducto;
        private String nombreProducto;
        private String unidadMedida;
        private Integer cantidad;
    }
}