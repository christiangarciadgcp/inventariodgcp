package com.sistemainventario.inventario.repository;

import com.sistemainventario.inventario.model.Producto;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;


import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Integer>{

    @Query("SELECT DISTINCT p FROM Producto p " +
           "LEFT JOIN FETCH p.categoria " +
           "LEFT JOIN FETCH p.proveedor " +
           "LEFT JOIN FETCH p.unidadMedida " +
           "LEFT JOIN FETCH p.modelo m " +
           "LEFT JOIN FETCH m.marca " +
           "LEFT JOIN FETCH p.productoPadre pad " +
           "LEFT JOIN FETCH pad.categoria " +
           "LEFT JOIN FETCH pad.unidadMedida " +
           "LEFT JOIN FETCH p.usuarioCreacion uc " +
           "LEFT JOIN FETCH uc.rol " +
           "ORDER BY p.idProducto ASC")
    List<Producto> findAllOptimizado(Sort sort);

    @Query("SELECT DISTINCT p FROM Producto p " +
           "LEFT JOIN FETCH p.categoria " +
           "LEFT JOIN FETCH p.proveedor " +
           "LEFT JOIN FETCH p.unidadMedida " +
           "LEFT JOIN FETCH p.modelo m " +
           "LEFT JOIN FETCH m.marca " +
           "LEFT JOIN FETCH p.productoPadre pad " +
           "LEFT JOIN FETCH pad.categoria " +
           "LEFT JOIN FETCH pad.unidadMedida " +
           "LEFT JOIN FETCH p.usuarioCreacion uc " +
           "LEFT JOIN FETCH uc.rol " +
           "WHERE p.activo = true " +
           "ORDER BY p.idProducto ASC")
    List<Producto> findByActivoTrueOptimizado(Sort sort);

    List<Producto> findByNombreproductoContainingIgnoreCase(String nombreproducto);

    Optional<Producto> findFirstByNombreproductoIgnoreCaseAndEsGenericoTrue(String nombreproducto);

    Optional<Producto> findByskuproducto(String skuproducto);

    Iterable<Producto> findByCategoria_IdCategoria(Integer idCategoria);

    //PRODUCTOS SOLAMENTE ACTIVOS
    List<Producto> findByActivoTrue(Sort sort);

    // Llena el selector de padres en el formulario
    @Query("SELECT DISTINCT p FROM Producto p " +
           "LEFT JOIN FETCH p.categoria " +
           "LEFT JOIN FETCH p.unidadMedida " +
           "LEFT JOIN FETCH p.imagenes " +
           "LEFT JOIN FETCH p.usuarioCreacion uc " +
           "LEFT JOIN FETCH uc.rol " +
           "WHERE p.esGenerico = true AND p.activo = true " +
           "ORDER BY p.nombreproducto ASC")
    List<Producto> findByEsGenericoTrueAndActivoTrue();

    // Busca sustitutos físicos cuando se despacha un genérico
    List<Producto> findByProductoPadre_IdProductoAndActivoTrue(Integer idProductoPadre);

    List<Producto> findByEsAsignableTrue(Sort sort);

    Long countByEsGenericoFalse();

    @EntityGraph(attributePaths = {
            "categoria",
            "proveedor",
            "unidadMedida",
            "modelo",
            "modelo.marca",
            "productoPadre",
            "productoPadre.categoria",
            "productoPadre.unidadMedida",
            "usuarioCreacion",
            "usuarioCreacion.rol"
    })
    @Query(value = "SELECT p FROM Producto p " +
            "LEFT JOIN p.categoria c " +
            "LEFT JOIN p.modelo m " +
            "LEFT JOIN m.marca ma " +
            "LEFT JOIN p.proveedor pr " +
            "WHERE p.esGenerico = :esGenerico " +
            "AND (:filtro = '' OR " +
            "  LOWER(p.nombreproducto) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(p.skuproducto) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(p.serieproducto, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(p.inventarioproducto, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(c.nombrecategoria, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(ma.nombremarca, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(m.nombremodelo, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(pr.nombreproveedor, '')) LIKE LOWER(CONCAT('%', :filtro, '%'))" +
            ")",
            countQuery = "SELECT COUNT(p) FROM Producto p " +
            "LEFT JOIN p.categoria c " +
            "LEFT JOIN p.modelo m " +
            "LEFT JOIN m.marca ma " +
            "LEFT JOIN p.proveedor pr " +
            "WHERE p.esGenerico = :esGenerico " +
            "AND (:filtro = '' OR " +
            "  LOWER(p.nombreproducto) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(p.skuproducto) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(p.serieproducto, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(p.inventarioproducto, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(c.nombrecategoria, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(ma.nombremarca, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(m.nombremodelo, '')) LIKE LOWER(CONCAT('%', :filtro, '%')) OR " +
            "  LOWER(COALESCE(pr.nombreproveedor, '')) LIKE LOWER(CONCAT('%', :filtro, '%'))" +
            ")")
    Page<Producto> buscarPaginado(
            @Param("esGenerico") Boolean esGenerico,
            @Param("filtro") String filtro,
            Pageable pageable);


       @Query("SELECT p.idProducto, p.skuproducto, p.nombreproducto, COALESCE(u.abreviaturaunidadmedida, 'U') " +
       "FROM Producto p " +
       "LEFT JOIN p.unidadMedida u " +
       "WHERE p.activo = true " +
       "AND (COALESCE(p.esGenerico, false) = true OR p.productoPadre IS NULL) " +
       "ORDER BY LOWER(p.nombreproducto) ASC")
    List<Object[]> findResumenBaseYStandaloneActivos();

}