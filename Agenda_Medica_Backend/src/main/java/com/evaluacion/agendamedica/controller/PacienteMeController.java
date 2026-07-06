package com.evaluacion.agendamedica.controller;

import com.evaluacion.agendamedica.dto.out.CitaResDto;
import com.evaluacion.agendamedica.dto.out.FichaClinicaResDto;
import com.evaluacion.agendamedica.dto.out.PacienteResDto;
import com.evaluacion.agendamedica.service.CitaService;
import com.evaluacion.agendamedica.service.FichaClinicaService;
import com.evaluacion.agendamedica.service.PacienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pacientes")
@RequiredArgsConstructor
public class PacienteMeController {

    private final PacienteService pacienteService;
    private final CitaService citaService;
    private final FichaClinicaService fichaClinicaService;

    @GetMapping("/me")
    public ResponseEntity<PacienteResDto> me(Authentication auth) {
        return ResponseEntity.ok(pacienteService.obtenerPorUsername(auth.getName()));
    }

    @GetMapping("/me/citas")
    public ResponseEntity<List<CitaResDto>> misCitas(Authentication auth) {
        return ResponseEntity.ok(citaService.obtenerPorUsername(auth.getName()));
    }

    @GetMapping("/me/fichas")
    public ResponseEntity<List<FichaClinicaResDto>> misFichas(Authentication auth) {
        return ResponseEntity.ok(fichaClinicaService.obtenerPorUsername(auth.getName()));
    }
}
