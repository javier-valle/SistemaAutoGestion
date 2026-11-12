package com.autogestion.validation;

import com.autogestion.dto.ClienteRequest;
import com.autogestion.dto.PortalRegistroRequest;
import com.autogestion.dto.UsuarioRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * El rechazo de HTML ocurre al guardar, no solo al pintar: un nombre con
 * etiquetas no debe entrar a la base de datos.
 */
class SinHtmlValidatorTest {

    /** Formulario mínimo para ejercitar la anotación sin depender de Lombok. */
    static class Formulario {
        @SinHtml
        String nombre;

        Formulario(String nombre) {
            this.nombre = nombre;
        }
    }

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    private static Set<ConstraintViolation<Formulario>> validar(String nombre) {
        return validator.validate(new Formulario(nombre));
    }

    private static boolean rechaza(String nombre) {
        return validar(nombre).stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("nombre"));
    }

    @Test
    void rechazaEtiquetasHtmlEnElNombre() {
        assertTrue(rechaza("<img src=x onerror=alert(1)>"),
                "El campo nombre debe quedar marcado como inválido");
    }

    @Test
    void rechazaScriptYAbreviaturaDeProtocolo() {
        assertTrue(rechaza("<script>alert(1)</script>"));
        assertTrue(rechaza("javascript:alert(1)"));
    }

    @Test
    void aceptaNombresRealesConAcentosYAmpersand() {
        assertTrue(validar("José Núñez & Hijos S.A.C.").isEmpty(),
                "Los acentos y el ampersand son texto legítimo");
    }

    @Test
    void validadorDirectoSinContexto() {
        SinHtmlValidator validador = new SinHtmlValidator();
        assertTrue(validador.isValid(null, null));
        assertTrue(validador.isValid("Cambio de aceite 10W-40", null));
        assertFalse(validador.isValid("<b>gratis</b>", null));
        assertFalse(validador.isValid("linea\u0000oculta", null));
    }

    @Test
    void losDtoDeTextoLibreDeclaranLaRegla() throws Exception {
        assertTrue(anotado(ClienteRequest.class, "nombre"));
        assertTrue(anotado(ClienteRequest.class, "razonSocial"));
        assertTrue(anotado(ClienteRequest.class, "direccion"));
        assertTrue(anotado(PortalRegistroRequest.class, "nombre"));
        assertTrue(anotado(UsuarioRequest.class, "nombres"));
    }

    private static boolean anotado(Class<?> tipo, String campo) throws Exception {
        Field f = tipo.getDeclaredField(campo);
        return f.isAnnotationPresent(SinHtml.class);
    }
}
