package com.autogestion.util;

import java.util.Locale;

/**
 * Reglas de texto libre compartidas por la validación de entrada.
 *
 * <p>El sistema escapa al pintar (api.js / portalEsc), pero eso es la segunda
 * capa: si un campo acepta marcado HTML, el dato queda guardado y cualquier
 * consumidor futuro (PDF, Excel, correo, otra pantalla) tiene que acordarse de
 * escaparlo. Rechazarlo al guardar elimina la clase de problema en el origen.</p>
 */
public final class TextoPlano {

    private TextoPlano() {
    }

    /**
     * true si el texto contiene marcado o caracteres de control.
     * Se permiten saltos de línea, retorno y tabulador (descripciones).
     */
    public static boolean contieneMarcado(String texto) {
        if (texto == null || texto.isEmpty()) return false;
        for (int i = 0; i < texto.length(); i++) {
            char c = texto.charAt(i);
            if (c == '<' || c == '>') return true;
            if (c < 32 && c != '\n' && c != '\r' && c != '\t') return true;
        }
        return texto.toLowerCase(Locale.ROOT).contains("javascript:");
    }
}
