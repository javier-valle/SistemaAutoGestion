package com.autogestion.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Rechaza etiquetas HTML en campos de texto libre.
 *
 * <p>Se aplica en los DTO de entrada, así que el rechazo ocurre antes de
 * guardar y devuelve 400 con el campo culpable. El escapado al pintar sigue
 * existiendo como segunda barrera.</p>
 */
@Documented
@Constraint(validatedBy = SinHtmlValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface SinHtml {

    String message() default "El texto no puede contener etiquetas HTML";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
