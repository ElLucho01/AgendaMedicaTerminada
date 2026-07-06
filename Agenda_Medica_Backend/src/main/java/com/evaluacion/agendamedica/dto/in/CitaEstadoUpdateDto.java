package com.evaluacion.agendamedica.dto.in;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

/**
 * DTO para actualizar SOLO el estado de una cita.
 * Se usa en el endpoint PATCH /api/citas/{id}/estado.
 *
 * Evita tener que enviar todos los campos de la cita (fecha, hora, doctorId, pacienteId)
 * cuando solo se quiere cambiar el estado.
 */
@Data
public class CitaEstadoUpdateDto {

    @NotBlank(message = "El estado es obligatorio")
    @Pattern(regexp = "AGENDADA|ATENDIDA|CANCELADA",
             message = "El estado debe ser AGENDADA, ATENDIDA o CANCELADA")
    private String estado;
}
