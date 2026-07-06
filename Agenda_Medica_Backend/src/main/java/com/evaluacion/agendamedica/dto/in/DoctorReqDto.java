package com.evaluacion.agendamedica.dto.in;

import com.evaluacion.agendamedica.validation.ValidRut;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DoctorReqDto {
    @NotBlank(message = "El nombre completo es obligatorio")
    private String nombreCompleto;

    @NotBlank(message = "La matrícula es obligatoria")
    private String matricula;

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "El email no es válido")
    private String email;

    @Size(max = 20, message = "El telefono no puede tener mas de 20 caracteres")
    private String telefono;

    @NotBlank(message = "El RUT es obligatorio")
    @ValidRut
    private String rut;

    @NotNull(message = "La especialidad es obligatoria")
    private Integer especialidadId;
}
