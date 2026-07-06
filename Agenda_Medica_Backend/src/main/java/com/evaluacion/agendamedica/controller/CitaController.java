package com.evaluacion.agendamedica.controller;

import com.evaluacion.agendamedica.dto.in.CitaEstadoUpdateDto;
import com.evaluacion.agendamedica.dto.in.CitaReqDto;
import com.evaluacion.agendamedica.dto.out.CitaResDto;
import com.evaluacion.agendamedica.service.CitaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/citas")
@RequiredArgsConstructor
public class CitaController {

    private final CitaService service;

    @GetMapping
    public ResponseEntity<List<CitaResDto>> listar() {
        return ResponseEntity.ok(service.obtenerTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CitaResDto> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(service.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<CitaResDto> crear(@Valid @RequestBody CitaReqDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CitaResDto> actualizar(@PathVariable Integer id, @Valid @RequestBody CitaReqDto dto) {
        return ResponseEntity.ok(service.actualizar(id, dto));
    }


    @PatchMapping("/{id}/estado")
    public ResponseEntity<CitaResDto> cambiarEstado(@PathVariable Integer id,
                                                   @Valid @RequestBody CitaEstadoUpdateDto dto) {
        return ResponseEntity.ok(service.actualizarEstado(id, dto.getEstado()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
