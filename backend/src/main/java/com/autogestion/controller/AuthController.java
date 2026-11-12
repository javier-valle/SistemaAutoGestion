package com.autogestion.controller;

import com.autogestion.dto.LoginRequest;
import com.autogestion.dto.LoginResponse;
import com.autogestion.service.AuthService;
import com.autogestion.service.LoginRateLimit;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final LoginRateLimit loginRateLimit;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        String username = request.getEmail();
        String ip = ip(http);
        
        if (!loginRateLimit.permitir(ip, username)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "error", "Demasiados intentos de inicio de sesión. Espera unos minutos e intenta de nuevo."));
        }
        
        try {
            LoginResponse response = authService.login(request);
            // Login exitoso: limpiar contadores de la cuenta
            loginRateLimit.limpiarCuenta(username);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            // Login fallido: registrar intento
            loginRateLimit.registrarFallido(ip, username);
            throw e;
        }
    }

    /**
     * Cierra la sesión del personal. Vive bajo /api/auth/** (permitAll), así que
     * exige un token válido por su cuenta: sin identidad responde 401.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Sesión no válida"));
        }
        final Long id;
        try {
            id = Long.valueOf(auth.getName());
        } catch (NumberFormatException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Sesión no válida"));
        }
        authService.cerrarSesion(id);
        return ResponseEntity.noContent().build();
    }

    private static String ip(HttpServletRequest req) {
        String real = req.getHeader("X-Real-IP");
        if (real != null && !real.isBlank()) return real.trim();
        String xff = req.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            String[] partes = xff.split(",");
            return partes[partes.length - 1].trim();
        }
        return req.getRemoteAddr();
    }
}
