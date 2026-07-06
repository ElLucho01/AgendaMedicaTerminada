package com.evaluacion.agendamedica.dto.in;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EspecialidadReqDto {
    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    private String descripcion;
}
