package com.sistemainventario.inventario.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MaterialConsultaDTO {
    private Integer idProducto;
    private String sku;
    private String nombreGenerico;
    private List<String> marcas = new ArrayList<>();
    private String unidadMedida;
    private Integer totalStockGlobal = 0;
    private List<BodegaCantidadDTO> desglosePorBodega = new ArrayList<>();

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class BodegaCantidadDTO {
        private String nombreBodega;
        private Integer cantidad;
    }
}