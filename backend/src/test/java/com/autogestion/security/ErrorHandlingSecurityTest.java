package com.autogestion.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Tests para verificar que GlobalExceptionHandler no filtra detalles internos.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ErrorHandlingSecurityTest {

    @Autowired
    MockMvc mockMvc;

    @Test
    void error500_noExponeMensajeInternoNiStacktrace() throws Exception {
        // Llamar a endpoint que cause NullPointerException interna
        mockMvc.perform(post("/api/test/internal-error")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").exists())
                .andExpect(jsonPath("$.referencia").exists())
                // NO debe exponer mensaje técnico
                .andExpect(result -> {
                    String body = result.getResponse().getContentAsString();
                    assert !body.contains("NullPointerException") : "No debe filtrar clase de excepción";
                    assert !body.contains("at ") : "No debe filtrar stacktrace";
                });
    }

    @Test
    void error400_validacionExponeMensajeControlado() throws Exception {
        // Enviar JSON inválido
        mockMvc.perform(post("/api/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists())
                .andExpect(result -> {
                    String body = result.getResponse().getContentAsString();
                    assert body.contains("JSON") || body.contains("válido") : "Debe dar mensaje amigable";
                });
    }
}