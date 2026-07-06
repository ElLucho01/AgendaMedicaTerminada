package com.evaluacion.agendamedica.dto.in;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO para actualizar una ficha clinica existente.
 *
 * NO incluye citaId porque la cita ya esta asignada a la ficha y no debe
 * cambiar. Solo se pueden modificar diagnostico y prescripcion.
 */
@Data
public class FichaClinicaUpdateDto {

    @NotBlank(message = "El diagnostico es obligatorio")
    @Size(max = 5000, message = "El diagnostico es demasiado largo")
    private String diagnostico;

    @NotBlank(message = "La prescripcion es obligatoria")
    @Size(max = 5000, message = "La prescripcion es demasiado larga")
    private String prescripcion;
}
