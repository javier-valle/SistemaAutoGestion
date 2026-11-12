package com.autogestion.service;

import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

/**
 * Límite de intentos de login del personal por IP y por cuenta.
 * Incluye lockout temporal tras N intentos fallidos consecutivos.
 */
@Component
public class LoginRateLimit {

    private static final int MAX_IPS_EN_MEMORIA = 10_000;
    private static final int MAX_CUENTAS_EN_MEMORIA = 5_000;

    private final int maxPorVentana;
    private final int maxIntentosCuenta;
    private final long ventanaMs;
    private final long lockoutMs;
    private final Cache<String, Deque<Long>> accesosPorIp;
    private final Cache<String, Deque<Long>> accesosPorCuenta;
    private final Cache<String, Long> lockouts; // cuenta -> tiempo fin lockout

    public LoginRateLimit(
            @Value("${auth.login.max-por-ventana:10}") int maxPorVentana,
            @Value("${auth.login.ventana-minutos:10}") long ventanaMinutos,
            @Value("${auth.login.max-intentos-cuenta:5}") int maxIntentosCuenta,
            @Value("${auth.login.lockout-minutos:15}") long lockoutMinutos) {
        this.maxPorVentana = Math.max(1, maxPorVentana);
        this.maxIntentosCuenta = Math.max(1, maxIntentosCuenta);
        long minutos = Math.max(1, Math.min(ventanaMinutos, 24 * 60));
        this.ventanaMs = minutos * 60_000;
        this.lockoutMs = Math.max(1, lockoutMinutos) * 60_000;

        this.accesosPorIp = CacheBuilder.newBuilder()
                .maximumSize(MAX_IPS_EN_MEMORIA)
                .expireAfterAccess(minutos, TimeUnit.MINUTES)
                .build();
        this.accesosPorCuenta = CacheBuilder.newBuilder()
                .maximumSize(MAX_CUENTAS_EN_MEMORIA)
                .expireAfterAccess(minutos * 2, TimeUnit.MINUTES)
                .build();
        this.lockouts = CacheBuilder.newBuilder()
                .maximumSize(MAX_CUENTAS_EN_MEMORIA)
                .expireAfterWrite(lockoutMinutos * 2, TimeUnit.MINUTES)
                .build();
    }

    /** true = puede intentar; false = superó límite IP o cuenta, o está en lockout. */
    public boolean permitir(String ip, String username) {
        String claveIp = StringUtils.defaultIfBlank(ip, "desconocida");
        String claveCuenta = StringUtils.defaultIfBlank(username, "desconocida").toLowerCase();
        long ahora = System.currentTimeMillis();

        // Verificar lockout por cuenta
        Long finLockout = lockouts.getIfPresent(claveCuenta);
        if (finLockout != null && finLockout > ahora) {
            return false;
        }

        // Límite por IP
        if (!permitirClave(accesosPorIp, claveIp, ahora)) {
            return false;
        }

        // Límite por cuenta
        if (!permitirClave(accesosPorCuenta, claveCuenta, ahora)) {
            // Activar lockout
            lockouts.put(claveCuenta, ahora + lockoutMs);
            return false;
        }

        return true;
    }

    private boolean permitirClave(Cache<String, Deque<Long>> cache, String clave, long ahora) {
        Deque<Long> marcas;
        try {
            marcas = cache.get(clave, ArrayDeque::new);
        } catch (ExecutionException e) {
            return false;
        }
        synchronized (marcas) {
            while (!marcas.isEmpty() && marcas.peekFirst() <= ahora - ventanaMs) {
                marcas.pollFirst();
            }
            if (marcas.size() >= (cache == accesosPorIp ? maxPorVentana : maxIntentosCuenta)) {
                return false;
            }
            marcas.addLast(ahora);
            return true;
        }
    }

    /** Registra intento fallido (para activar lockout si corresponde). */
    public void registrarFallido(String ip, String username) {
        String claveCuenta = StringUtils.defaultIfBlank(username, "desconocida").toLowerCase();
        long ahora = System.currentTimeMillis();
        Deque<Long> marcas;
        try {
            marcas = accesosPorCuenta.get(claveCuenta, ArrayDeque::new);
        } catch (ExecutionException e) {
            return;
        }
        synchronized (marcas) {
            while (!marcas.isEmpty() && marcas.peekFirst() <= ahora - ventanaMs) {
                marcas.pollFirst();
            }
            marcas.addLast(ahora);
            // Si supera umbral, activar lockout
            if (marcas.size() >= maxIntentosCuenta) {
                lockouts.put(claveCuenta, ahora + lockoutMs);
            }
        }
    }

    /** Limpia contadores de una cuenta (ej. tras login exitoso). */
    public void limpiarCuenta(String username) {
        String claveCuenta = StringUtils.defaultIfBlank(username, "desconocida").toLowerCase();
        accesosPorCuenta.invalidate(claveCuenta);
        lockouts.invalidate(claveCuenta);
    }
}
