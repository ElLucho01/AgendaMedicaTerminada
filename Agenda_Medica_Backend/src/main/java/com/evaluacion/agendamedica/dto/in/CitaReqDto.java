package com.evaluacion.agendamedica.dto.in;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CitaReqDto {
    @NotNull(message = "La fecha es obligatoria")
    private LocalDate fecha;

    @NotNull(message = "La hora es obligatoria")
    private LocalTime hora;

    private String notas;
    private String estado;
    private String motivo;

    @NotNull(message = "El doctor es obligatorio")
    private Integer doctorId;

    @NotNull(message = "El paciente es obligatorio")
    private Integer pacienteId;
}
