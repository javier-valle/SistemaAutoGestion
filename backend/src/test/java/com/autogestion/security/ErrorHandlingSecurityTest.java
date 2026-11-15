package com.autogestion.security;

import com.autogestion.entity.TipoDocumento;
import com.autogestion.entity.Usuario;
import com.autogestion.exception.GlobalExceptionHandler;
import com.autogestion.repository.UsuarioRepository;
import com.autogestion.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Verifica que GlobalExceptionHandler responde con códigos correctos y sin filtrar detalles internos.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ErrorHandlingSecurityTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UsuarioRepository usuarioRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    AuthService authService;

    private String token;

    @BeforeEach
    void iniciarSesion() {
        // /api/* exige sesión: la ausencia de ruta o de método no debe revelarse sin autenticarse.
        Usuario admin = usuarioRepository.save(Usuario.builder()
                .nombre("Admin Errores").nombres("Admin").apellidos("Errores")
                .tipoDocumento(TipoDocumento.DNI).documento("11223344")
                .telefono("900000003").email("admin.errores@test.com")
                .passwordHash(passwordEncoder.encode("Admin-2026*"))
                .rol("ADMIN").activo(true).build());
        token = authService.login(
                new com.autogestion.dto.LoginRequest(admin.getEmail(), "Admin-2026*")).getToken();
    }

    @Test
    void error500_noExponeMensajeInternoNiStacktrace() {
        // Se invoca el manejador de errores no controlados con una excepción que
        // contiene datos sensibles: la respuesta no debe reflejarlos.
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        ResponseEntity<Map<String, String>> respuesta =
                handler.handleUnexpected(new IllegalStateException("password=secreto123 en jdbc:postgresql://db"));

        assertEquals(500, respuesta.getStatusCode().value());
        Map<String, String> body = respuesta.getBody();
        assertNotNull(body);
        assertNotNull(body.get("error"));
        assertNotNull(body.get("referencia"));
        String texto = body.toString();
        assertFalse(texto.contains("IllegalStateException"), "No debe filtrar la clase de excepción");
        assertFalse(texto.contains("secreto123"), "No debe filtrar el mensaje interno");
        assertFalse(texto.contains("jdbc:"), "No debe filtrar detalles de infraestructura");
    }

    @Test
    void error400_jsonMalformadoDevuelveMensajeControlado() throws Exception {
        // Endpoint público: no requiere sesión y valida el cuerpo como JSON.
        mockMvc.perform(post("/api/public/portal/identificar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists())
                .andExpect(result -> {
                    String body = result.getResponse().getContentAsString();
                    assert body.contains("JSON") : "Debe dar un mensaje amigable sobre el JSON";
                });
    }

    @Test
    void error404_rutaInexistenteNoSeReportaComoErrorInterno() throws Exception {
        mockMvc.perform(get("/api/ruta-que-no-existe")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void error405_metodoNoPermitidoNoSeReportaComoErrorInterno() throws Exception {
        mockMvc.perform(get("/api/public/portal/identificar")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").exists());
    }
}
