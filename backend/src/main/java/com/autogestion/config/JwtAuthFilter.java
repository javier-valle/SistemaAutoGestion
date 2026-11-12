package com.autogestion.config;

import com.autogestion.repository.ClienteRepository;
import com.autogestion.repository.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthFilter extends OncePerRequestFilter {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
                Claims claims = Jwts.parser()
                        .verifyWith(key)
                        .build()
                        .parseSignedClaims(token)
                        .getPayload();


                if (PortalTokenService.TIPO_CLIENTE.equals(claims.get(PortalTokenService.TIPO_CLAIM, String.class))) {
                    String sub = claims.getSubject();
                    boolean valido = false;
                    if (sub != null && sub.startsWith(PortalTokenService.PREFIJO)) {
                        try {
                            Long cid = Long.valueOf(sub.substring(PortalTokenService.PREFIJO.length()));
                            Integer tvToken = claims.get(PortalTokenService.TV_CLAIM, Integer.class);
                            valido = clienteRepository.findById(cid)
                                    .map(c -> Boolean.TRUE.equals(c.getActivo())
                                            && tvToken != null
                                            && tvToken.equals(c.getTokenVersion() == null ? 0 : c.getTokenVersion()))
                                    .orElse(false);
                        } catch (NumberFormatException ignorado) {
                            valido = false;
                        }
                    }
                    if (valido) {
                        SecurityContextHolder.getContext().setAuthentication(
                                new UsernamePasswordAuthenticationToken(sub, null,
                                        List.of(new SimpleGrantedAuthority("ROLE_CLIENTE"))));
                    } else {
                        SecurityContextHolder.clearContext();
                    }
                    filterChain.doFilter(request, response);
                    return;
                }

                String userId = claims.getSubject();
                final Long id;
                try {
                    id = Long.valueOf(userId);
                } catch (NumberFormatException | NullPointerException e) {
                    log.warn("JWT con subject no numérico: {}", userId);
                    SecurityContextHolder.clearContext();
                    filterChain.doFilter(request, response);
                    return;
                }


                var usuario = usuarioRepository.findById(id).orElse(null);
                if (usuario == null || !Boolean.TRUE.equals(usuario.getActivo()) || usuario.getRol() == null) {
                    log.warn("JWT de usuario inexistente/inactivo: {}", id);
                    SecurityContextHolder.clearContext();
                    filterChain.doFilter(request, response);
                    return;
                }
                // Validar tokenVersion para revocación
                Integer tokenVersion = claims.get("tv", Integer.class);
                if (tokenVersion == null || !tokenVersion.equals(usuario.getTokenVersion())) {
                    log.warn("JWT con tokenVersion inválido (esperado={}, token={}) para usuario {}",
                            usuario.getTokenVersion(), tokenVersion, id);
                    SecurityContextHolder.clearContext();
                    filterChain.doFilter(request, response);
                    return;
                }
                String rol = usuario.getRol();

                List<SimpleGrantedAuthority> authorities = List.of(
                        new SimpleGrantedAuthority("ROLE_" + rol)
                );

                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(userId, null, authorities);

                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (Exception e) {
                log.error("JWT FALLO en {} {}: {} - {}", request.getMethod(), request.getRequestURI(),
                        e.getClass().getSimpleName(), e.getMessage());
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }
}