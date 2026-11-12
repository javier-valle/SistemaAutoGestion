package com.autogestion.service;

import com.autogestion.dto.ConsultaDocumentoResponseDTO;
import com.autogestion.entity.TipoDocumento;
import com.autogestion.provider.ProveedorDocumento;
import com.autogestion.util.DocumentoValidator;
import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

/**
 * Consulta de documentos con las fuentes configuradas.
 *
 * Importante: esta clase NO inventa nombres ni usa datos de ejemplo. Si no hay
 * una fuente disponible (por ejemplo, falta el token de RENIEC), responde
 * motivo=SIN_FUENTE y el portal deja que el usuario declare sus datos,
 * marcando el documento como NO verificado.
 *
 * Diferencias que el código respeta:
 *  - formato válido (DocumentoValidator) ≠ documento existente
 *  - documento existente ≠ identidad verificada
 *  - nombre devuelto por una fuente externa ≠ verificación oficial de identidad
 */
@Service
@Slf4j
public class ConsultaDocumentoService {

    private static final int CACHE_MAX = 5000;

    private final List<ProveedorDocumento> proveedores;
    private final Cache<String, Cached> cachePositivo = CacheBuilder.newBuilder()
            .maximumSize(CACHE_MAX)
            .expireAfterWrite(24, TimeUnit.HOURS)
            .build();
    private final Cache<String, Cached> cacheNegativo = CacheBuilder.newBuilder()
            .maximumSize(CACHE_MAX)
            .expireAfterWrite(5, TimeUnit.MINUTES)
            .build();
    private final Cache<String, Cached> cacheError = CacheBuilder.newBuilder()
            .maximumSize(CACHE_MAX)
            .expireAfterWrite(1, TimeUnit.MINUTES)
            .build();
    private final Cache<String, Cached> cacheSinFuente = CacheBuilder.newBuilder()
            .maximumSize(1000)
            .expireAfterWrite(10, TimeUnit.MINUTES)
            .build();

    public ConsultaDocumentoService(List<ProveedorDocumento> proveedores) {
        this.proveedores = proveedores;
    }

    public ConsultaDocumentoResponseDTO consultar(String tipoDocumento, String numero) {
        TipoDocumento tipo = TipoDocumento.desde(tipoDocumento);
        String doc = DocumentoValidator.normalizar(numero);

        if (tipo == null || !DocumentoValidator.valido(tipo, doc)) {
            ConsultaDocumentoResponseDTO invalido = ConsultaDocumentoResponseDTO.vacio(ConsultaDocumentoResponseDTO.MOTIVO_INVALIDO);
            invalido.setTipoDocumento(tipo == null ? null : tipo.name());
            invalido.setDocumento(doc);
            return invalido;
        }

        String clave = tipo + ":" + doc;
        Cached enCache = obtenerCache(clave);
        if (enCache != null) {
            return enCache.respuesta;
        }

        boolean algunaFuenteDisponible = false;
        boolean algunaFuenteFallo = false;

        for (ProveedorDocumento p : proveedores) {
            if (!p.soporta(tipo)) continue;
            if (!p.disponible()) {
                log.debug("Proveedor {} sin configurar para {}", p.getClass().getSimpleName(), tipo);
                continue;
            }
            algunaFuenteDisponible = true;
            try {
                Optional<ConsultaDocumentoResponseDTO> r = p.consultar(tipo, doc);
                if (r.isPresent()) {
                    ConsultaDocumentoResponseDTO dto = r.get();
                    dto.setVerificado(true);
                    dto.setMotivo(ConsultaDocumentoResponseDTO.MOTIVO_OK);
                    dto.setTipoDocumento(tipo.name());
                    dto.setDocumento(doc);
                    cachePositivo.put(clave, new Cached(dto));
                    log.info("Documento {} resuelto por {}", enmascarar(doc), p.getClass().getSimpleName());
                    return dto;
                }
            } catch (Exception e) {
                algunaFuenteFallo = true;
                log.warn("Proveedor {} falló con documento {}: {}",
                        p.getClass().getSimpleName(), enmascarar(doc), e.getMessage());
            }
        }

        if (!algunaFuenteDisponible) {
            ConsultaDocumentoResponseDTO r = ConsultaDocumentoResponseDTO.vacio(ConsultaDocumentoResponseDTO.MOTIVO_SIN_FUENTE);
            r.setTipoDocumento(tipo.name());
            r.setDocumento(doc);
            cacheSinFuente.put(clave, new Cached(r));
            log.info("Documento {}: no hay fuente configurada para {} (modo manual)", enmascarar(doc), tipo);
            return r;
        }

        ConsultaDocumentoResponseDTO r = ConsultaDocumentoResponseDTO.vacio(
                algunaFuenteFallo ? ConsultaDocumentoResponseDTO.MOTIVO_ERROR : ConsultaDocumentoResponseDTO.MOTIVO_NO_ENCONTRADO);
        r.setTipoDocumento(tipo.name());
        r.setDocumento(doc);
        (algunaFuenteFallo ? cacheError : cacheNegativo).put(clave, new Cached(r));
        log.info("Documento {} sin datos ({}); el usuario deberá declararlos", enmascarar(doc), r.getMotivo());
        return r;
    }

    private Cached obtenerCache(String clave) {
        Cached c = cachePositivo.getIfPresent(clave);
        if (c != null) return c;
        c = cacheNegativo.getIfPresent(clave);
        if (c != null) return c;
        c = cacheError.getIfPresent(clave);
        if (c != null) return c;
        return cacheSinFuente.getIfPresent(clave);
    }

    private static String enmascarar(String doc) {
        return doc == null || doc.length() <= 3 ? "***" : doc.substring(0, 3) + "****";
    }

    private record Cached(ConsultaDocumentoResponseDTO respuesta) { }
}
