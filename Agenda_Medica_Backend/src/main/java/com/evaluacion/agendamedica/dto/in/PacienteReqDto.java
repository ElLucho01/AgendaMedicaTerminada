package com.evaluacion.agendamedica.dto.in;

import com.evaluacion.agendamedica.validation.ValidRut;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PacienteReqDto {
    @NotBlank(message = "El nombre completo es obligatorio")
    private String nombreCompleto;

    @NotBlank(message = "El RUT es obligatorio")
    @ValidRut
    private String rut;

    @NotNull(message = "La fecha de nacimiento es obligatoria")
    private LocalDate fechaNacimiento;

    private String telefono;
    private String username;
    private String password;
    private String email;
}
