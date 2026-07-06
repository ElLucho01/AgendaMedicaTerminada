package com.evaluacion.agendamedica.dto.in;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FichaClinicaReqDto {
    @NotBlank(message = "El diagnóstico es obligatorio")
    private String diagnostico;

    @NotBlank(message = "La prescripción es obligatoria")
    private String prescripcion;

    @NotNull(message = "La cita es obligatoria")
    private Integer citaId;
}
