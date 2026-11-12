package com.autogestion.dto;

import com.autogestion.validation.SinHtml;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class DiagnosticoRequest {
    @NotNull private Long recepcionId;
    @NotNull private Long mecanicoId;
    @NotBlank(message = "La descripción del diagnóstico es obligatoria")
    @SinHtml
    private String descripcion;
}
