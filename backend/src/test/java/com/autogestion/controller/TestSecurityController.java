package com.autogestion.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints solo para tests de seguridad (profil "test"). */
@RestController
@RequestMapping("/api/test")
public class TestSecurityController {

    @PostMapping("/internal-error")
    public void internalError() {
        throw new NullPointerException("Error interno simulado para test");
    }
}