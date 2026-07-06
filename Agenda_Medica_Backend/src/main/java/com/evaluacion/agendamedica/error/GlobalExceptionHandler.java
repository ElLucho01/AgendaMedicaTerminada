package com.evaluacion.agendamedica.error;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ErrorInfo> handleConflict(ConflictException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorInfo(409, ex.getMessage(), LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErrorInfo> handleNotFound(EntityNotFoundException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorInfo(404, ex.getMessage(), LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler({BadCredentialsException.class, AuthenticationException.class})
    public ResponseEntity<ErrorInfo> handleAuth(Exception ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorInfo(401, "Credenciales inválidas o sesión expirada", LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorInfo> handleAccessDenied(AccessDeniedException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ErrorInfo(403, ex.getMessage(), LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorInfo> handleValidation(MethodArgumentNotValidException ex, WebRequest req) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
                .findFirst()
                .orElse("Datos inválidos");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorInfo(400, msg, LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorInfo> handleBadRequest(IllegalArgumentException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorInfo(400, ex.getMessage(), LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorInfo> handleNotReadable(HttpMessageNotReadableException ex, WebRequest req) {
        log.warn("JSON malformado en {}: {}", req.getDescription(false), ex.getMostSpecificCause().getMessage());
        String detalle = ex.getMostSpecificCause().getMessage();
        String msg;
        if (detalle != null && (detalle.contains("LocalDate") || detalle.contains("LocalTime"))) {
            msg = "Formato de fecha u hora invalido. Use el formato YYYY-MM-DD para fechas y HH:MM para horas.";
        } else if (detalle != null && detalle.contains("Could not read JSON")) {
            msg = "JSON malformado. Verifique la sintaxis de los datos enviados.";
        } else {
            msg = "Cuerpo de la solicitud invalido o malformado.";
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorInfo(400, msg, LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorInfo> handleDataIntegrity(DataIntegrityViolationException ex, WebRequest req) {
        log.warn("Violacion de integridad en {}: {}", req.getDescription(false), ex.getMostSpecificCause().getMessage());
        String msg = "Datos duplicados o referencia invalida. Verifique que el RUT, email o username no esten en uso.";
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorInfo(409, msg, LocalDateTime.now(), req.getDescription(false)));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorInfo> handleGeneric(Exception ex, WebRequest req) {
        log.error("Error no manejado en {}: {}", req.getDescription(false), ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorInfo(500, "Error interno del servidor", LocalDateTime.now(), req.getDescription(false)));
    }
}
