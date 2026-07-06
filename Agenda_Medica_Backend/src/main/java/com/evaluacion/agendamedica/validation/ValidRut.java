package com.evaluacion.agendamedica.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = RutValidatorConstraint.class)
public @interface ValidRut {
    String message() default "RUT invalido. Verifique el formato y el digito verificador";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
