package com.evaluacion.agendamedica.error;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ErrorInfo {
    private int status;
    private String message;
    private LocalDateTime timestamp;
    private String path;
}
