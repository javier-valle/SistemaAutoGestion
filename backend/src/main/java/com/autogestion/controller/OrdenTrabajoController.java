package com.autogestion.controller;

import com.autogestion.dto.OrdenTrabajoCompletaRequest;
import com.autogestion.dto.OrdenTrabajoRequest;
import com.autogestion.dto.OrdenTrabajoResponseDTO;
import com.autogestion.dto.OtProductoUsadoResponseDTO;
import com.autogestion.dto.ProductoUsadoRequest;
import com.autogestion.entity.OrdenTrabajo;
import com.autogestion.exception.BusinessException;
import com.autogestion.service.OrdenTrabajoService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RolesAllowed({"ADMIN", "RECEPCIONISTA", "MECANICO"})
@RestController
@RequestMapping("/api/ordenes-trabajo")
@RequiredArgsConstructor
public class OrdenTrabajoController {

    private final OrdenTrabajoService ordenTrabajoService;

    @RolesAllowed({"ADMIN", "RECEPCIONISTA"})
    @PostMapping
    public ResponseEntity<OrdenTrabajoResponseDTO> crear(@Valid @RequestBody OrdenTrabajoRequest request) {
        OrdenTrabajo ot = ordenTrabajoService.crear(request);
        return ResponseEntity.ok(ordenTrabajoService.obtenerPorId(ot.getId()));
    }

    @RolesAllowed({"ADMIN", "RECEPCIONISTA"})
    @PostMapping("/completa")
    public ResponseEntity<OrdenTrabajoResponseDTO> crearCompleta(@Valid @RequestBody OrdenTrabajoCompletaRequest request) {
        OrdenTrabajo ot = ordenTrabajoService.crearCompleta(request);
        return ResponseEntity.ok(ordenTrabajoService.obtenerPorId(ot.getId()));
    }

    @RolesAllowed({"ADMIN", "MECANICO"})
    @PutMapping("/{id}/estado")
    public ResponseEntity<OrdenTrabajoResponseDTO> cambiarEstado(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        OrdenTrabajo ot = ordenTrabajoService.cambiarEstado(id, body.get("estado"),
                Long.valueOf(auth.getName()), esAdmin(auth));
        return ResponseEntity.ok(ordenTrabajoService.obtenerPorId(ot.getId()));
    }

    @RolesAllowed({"ADMIN", "MECANICO"})
    @PostMapping("/{id}/productos-usados")
    public ResponseEntity<OtProductoUsadoResponseDTO> registrarProductoUsado(
            @PathVariable Long id,
            @Valid @RequestBody ProductoUsadoRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ordenTrabajoService.registrarProductoUsado(
                id, request, Long.valueOf(auth.getName()), esAdmin(auth)));
    }

    @RolesAllowed({"ADMIN", "RECEPCIONISTA"})
    @PutMapping("/{id}/mecanico")
    public ResponseEntity<OrdenTrabajoResponseDTO> reasignarMecanico(
            @PathVariable Long id,
            @RequestBody Map<String, Long> body) {
        return ResponseEntity.ok(ordenTrabajoService.reasignarMecanico(id, body.get("mecanicoId")));
    }

    @GetMapping
    public ResponseEntity<List<OrdenTrabajoResponseDTO>> listar(
            @RequestParam(required = false) String estado,
            Authentication auth) {
        // Un mecánico solo ve su propia carga; el resto de roles ve el tablero completo.
        if (esMecanico(auth)) {
            return ResponseEntity.ok(ordenTrabajoService.listarPorMecanico(Long.valueOf(auth.getName())));
        }
        return ResponseEntity.ok(ordenTrabajoService.listar(estado));
    }

    @GetMapping("/mecanico/{mecanicoId}")
    public ResponseEntity<List<OrdenTrabajoResponseDTO>> listarPorMecanico(@PathVariable Long mecanicoId,
                                                                           Authentication auth) {
        if (esMecanico(auth) && !mecanicoId.equals(Long.valueOf(auth.getName()))) {
            throw new BusinessException("Solo puedes ver tus propias órdenes.", null,
                    "Pide al recepcionista que te asigne la orden.", HttpStatus.FORBIDDEN);
        }
        return ResponseEntity.ok(ordenTrabajoService.listarPorMecanico(mecanicoId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrdenTrabajoResponseDTO> obtener(@PathVariable Long id, Authentication auth) {
        OrdenTrabajoResponseDTO ot = ordenTrabajoService.obtenerPorId(id);
        exigirLecturaPropia(ot, auth);
        return ResponseEntity.ok(ot);
    }

    @GetMapping("/{id}/productos-usados")
    public ResponseEntity<List<OtProductoUsadoResponseDTO>> listarProductosUsados(@PathVariable Long id,
                                                                                  Authentication auth) {
        exigirLecturaPropia(ordenTrabajoService.obtenerPorId(id), auth);
        return ResponseEntity.ok(ordenTrabajoService.listarProductosUsados(id));
    }

    private static boolean esAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private static boolean esMecanico(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_MECANICO".equals(a.getAuthority()));
    }

    /** Un mecánico solo lee las órdenes que tiene asignadas. */
    private static void exigirLecturaPropia(OrdenTrabajoResponseDTO ot, Authentication auth) {
        if (!esMecanico(auth)) return;
        Long propio = Long.valueOf(auth.getName());
        if (ot.getMecanicoId() == null || !propio.equals(ot.getMecanicoId())) {
            throw new BusinessException("Solo puedes ver tus propias órdenes.", null,
                    "Pide al recepcionista que te asigne la orden.", HttpStatus.FORBIDDEN);
        }
    }
}
