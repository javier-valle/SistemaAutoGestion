package com.autogestion.validation;

import com.autogestion.util.TextoPlano;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/** Implementación de {@link SinHtml}: nulo o vacío es válido; el marcado no. */
public class SinHtmlValidator implements ConstraintValidator<SinHtml, String> {

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext context) {
        return !TextoPlano.contieneMarcado(valor);
    }
}
