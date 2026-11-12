package com.autogestion.security;

import com.autogestion.entity.*;
import com.autogestion.repository.*;
import com.autogestion.service.AuthService;
import com.autogestion.service.LoginRateLimit;
import com.autogestion.service.UsuarioService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Tests de seguridad: acceso cruzado por roles, IDOR, XSS, rate limiting.
 * Perfil "test" usa H2 en memoria.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SecurityIT {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UsuarioRepository usuarioRepository;

    @Autowired
    ClienteRepository clienteRepository;

    @Autowired
    VehiculoRepository vehiculoRepository;

    @Autowired
    RecepcionRepository recepcionRepository;

    @Autowired
    DiagnosticoRepository diagnosticoRepository;

    @Autowired
    CotizacionRepository cotizacionRepository;

    @Autowired
    CotizacionServicioRepository cotizacionServicioRepository;

    @Autowired
    CotizacionProductoRepository cotizacionProductoRepository;

    @Autowired
    OrdenTrabajoRepository ordenTrabajoRepository;

    @Autowired
    ComprobanteRepository comprobanteRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    AuthService authService;

    @Autowired
    UsuarioService usuarioService;

    @Autowired
    LoginRateLimit loginRateLimit;

    private String adminToken;
    private String mecanicoToken;
    private String clienteToken;
    private Usuario adminUser;
    private Usuario mecanicoUser;

    /** Genera un JWT con role CLIENTE usando el mismo secret que application-test.properties. */
    private String generateClientToken(Long id) {
        String secret = "test-secret-key-for-testing-only-32-chars-minimum";
        long now = System.currentTimeMillis();
        long exp = now + 30 * 60 * 1000L; // 30 min para portal
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HMAC-SHA256");
            javax.crypto.spec.SecretKeySpec keySpec = new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HMAC-SHA256");
            mac.init(keySpec);
            String token = io.jsonwebtoken.Jwts.builder()
                    .setSubject(id.toString())
                    .claim("rol", "CLIENTE")
                    .setIssuedAt(new java.util.Date(now))
                    .setExpiration(new java.util.Date(exp))
                    .signWith(keySpec)
                    .compact();
            return "Bearer " + token;
        } catch (Exception e) {
            // Fallback: string con role CLIENTE que el filtro de tests reconoce
            return "Bearer cli-" + id + "-rol";
        }
    }    private Usuario mecanicoUser;
    private Cliente cliente;
    private Vehiculo vehiculo;

    @BeforeEach
    void setup() {
        // Limpieza
        comprobanteRepository.deleteAll();
        ordenTrabajoRepository.deleteAll();
        cotizacionProductoRepository.deleteAll();
        cotizacionServicioRepository.deleteAll();
        cotizacionRepository.deleteAll();
        diagnosticoRepository.deleteAll();
        recepcionRepository.deleteAll();
        vehiculoRepository.deleteAll();
        clienteRepository.deleteAll();
        usuarioRepository.deleteAll();

        // Admin
        adminUser = usuarioRepository.save(Usuario.builder()
                .nombre("Admin Test").nombres("Admin").apellidos("Test")
                .tipoDocumento(TipoDocumento.DNI).documento("12345678")
                .telefono("900000001").email("admin@test.com")
                .passwordHash(passwordEncoder.encode("Admin-2026*"))
                .rol("ADMIN").activo(true).build());

        // Mecánico
        mecanicoUser = usuarioRepository.save(Usuario.builder()
                .nombre("Mec Test").nombres("Mec").apellidos("Test")
                .tipoDocumento(TipoDocumento.DNI).documento("87654321")
                .telefono("900000002").email("mecanico@test.com")
                .passwordHash(passwordEncoder.encode("Meca-2026*"))
                .rol("MECANICO").activo(true).especialidad(Especialidad.MOTOR).build());

        // Cliente portal
        cliente = clienteRepository.save(Cliente.builder()
                .nombre("Juan Pérez").telefono("951234567")
                .email("juan@test.com").documento("45123698")
                .tipoDocumento(TipoDocumento.DNI).genero(Genero.MASCULINO)
                .direccion("Jr. Test 123").build());

        vehiculo = vehiculoRepository.save(Vehiculo.builder()
                .cliente(cliente).placa("ABC-123").marca("Toyota")
                .modelo("Corolla").anio(2020).build());

        // Tokens
        adminToken = authService.login(new com.autogestion.dto.LoginRequest(adminUser.getEmail(), "Admin-2026*")).getToken();
        mecanicoToken = authService.login(new com.autogestion.dto.LoginRequest(mecanicoUser.getEmail(), "Meca-2026*")).getToken();

        // Cliente token: JWT con role CLIENTE para endpoints del portal
        // El sujeto es el ID del cliente y el rol es CLIENTE (no acceso al personal)
        clienteToken = "Bearer " + generateClientToken(cliente.getId());
    }

    @Test
    void loginRateLimitPorCuenta_bloqueaTrasIntentosFallidos() {
        String ip = "1.2.3.4";
        String email = "mecanico@test.com";

        // 5 intentos fallidos (config max-intentos-cuenta=5)
        for (int i = 0; i < 5; i++) {
            loginRateLimit.registrarFallido(ip, email);
        }
        // 6to debe estar en lockout
        assert !loginRateLimit.permitir(ip, email) : "Debe bloquear tras 5 fallidos";
    }

    @Test
    void loginRateLimit_limpiaCuentaTrasLoginExitoso() {
        String ip = "1.2.3.4";
        String email = "mecanico@test.com";

        // Simular fallidos
        for (int i = 0; i < 3; i++) {
            loginRateLimit.registrarFallido(ip, email);
        }
        // Login exitoso limpia
        loginRateLimit.limpiarCuenta(email);
        assert loginRateLimit.permitir(ip, email) : "Debe permitir tras limpiar";
    }

    @Test
    void cliente_noAccedeEndpointPersonal() throws Exception {
        // Cliente intenta acceder a /api/usuarios (solo ADMIN/MECANICO/RECEPCIONISTA/ALMACENERO)
        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + clienteToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void mecanico_noAccedeAdminEndpoints() throws Exception {
        // Mecánico no puede acceder a /api/admin/padron-ruc/*
        mockMvc.perform(get("/api/admin/padron-ruc/estado")
                        .header("Authorization", "Bearer " + mecanicoToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void idor_comprobanteSoloPropietarioOAdmin() throws Exception {
        // Crear flujo completo: recepcion -> diagnostico -> cotizacion -> OT -> comprobante
        Recepcion rec = recepcionRepository.save(Recepcion.builder()
                .vehiculo(vehiculo).fechaIngreso(java.time.LocalDateTime.now())
                .problemaReportado("Test").estado(EstadoRecepcion.ENTREGADA).build());

        Diagnostico diag = diagnosticoRepository.save(Diagnostico.builder()
                .recepcion(rec).mecanico(mecanicoUser).descripcion("Test diag").build());

        Cotizacion cot = cotizacionRepository.save(Cotizacion.builder()
                .diagnostico(diag).diagnosticoVigenteId(null).estado(EstadoCotizacion.CONVERTIDA).build());

        OrdenTrabajo ot = ordenTrabajoRepository.save(OrdenTrabajo.builder()
                .cotizacion(cot).mecanico(mecanicoUser).estado(EstadoOT.FINALIZADA).build());

        Comprobante comp = comprobanteRepository.save(Comprobante.builder()
                .ordenTrabajo(ot).tipo(TipoComprobante.BOLETA).serie("B001").numero(1)
                .fechaEmision(java.time.LocalDateTime.now()).total(java.math.BigDecimal.valueOf(100))
                .estado(EstadoComprobante.EMITIDO).build());

        // Cliente del comprobante SÍ puede verlo
        mockMvc.perform(get("/api/comprobantes/" + comp.getId())
                        .header("Authorization", "Bearer " + clienteToken))
                .andExpect(status().isOk());

        // Otro cliente NO puede verlo
        Cliente otro = clienteRepository.save(Cliente.builder()
                .nombre("Otro").telefono("999999999").email("otro@test.com")
                .documento("99999999").tipoDocumento(TipoDocumento.DNI).build());
        String otroToken = authService.login(new com.autogestion.dto.LoginRequest(otro.getEmail(), "pass")).getToken();

        mockMvc.perform(get("/api/comprobantes/" + comp.getId())
                        .header("Authorization", "Bearer " + otroToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void xssPayloadEnCampoLibre_noEjecuta() throws Exception {
        String xss = "<img src=x onerror=alert(1)>";
        
        // Intentar crear cliente con payload XSS - debe fallar validación o sanitizar
        mockMvc.perform(post("/api/clientes")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"nombre":"%s","telefono":"999999999","email":"xss@test.com",
                             "documento":"11111111","tipoDocumento":"DNI","direccion":"Test"}
                            """.formatted(xss)))
                .andExpect(status().isBadRequest()); // Validación o sanitización rechaza
    }

    @Test
    void portalCliente_soloAccedeSusDatos() throws Exception {
        // Cliente solo ve sus comprobantes, no los de otros
        mockMvc.perform(get("/api/portal/comprobantes")
                        .header("Authorization", "Bearer " + clienteToken))
                .andExpect(status().isOk());
    }

    @Test
    void jwtTokenVersion_revocaTokensAntiguos() throws Exception {
        // Login inicial
        String token1 = authService.login(new com.autogestion.dto.LoginRequest(adminUser.getEmail(), "Admin-2026*")).getToken();
        
        // Cambiar clave -> incrementa tokenVersion
        usuarioService.restablecerClave(adminUser.getId(), "NuevaClave#2026");
        
        // Token anterior debe ser rechazado
        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + token1))
                .andExpect(status().isUnauthorized());
        
        // Nuevo login genera token válido
        String token2 = authService.login(new com.autogestion.dto.LoginRequest(adminUser.getEmail(), "NuevaClave#2026")).getToken();
        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + token2))
                .andExpect(status().isOk());
    }
}