package com.evaluacion.agendamedica.service.impl;

import com.evaluacion.agendamedica.dto.in.FichaClinicaReqDto;
import com.evaluacion.agendamedica.dto.in.FichaClinicaUpdateDto;
import com.evaluacion.agendamedica.dto.out.FichaClinicaResDto;
import com.evaluacion.agendamedica.entity.Cita;
import com.evaluacion.agendamedica.entity.FichaClinica;
import com.evaluacion.agendamedica.error.ConflictException;
import com.evaluacion.agendamedica.error.EntityNotFoundException;
import com.evaluacion.agendamedica.repository.CitaRepository;
import com.evaluacion.agendamedica.repository.FichaClinicaRepository;
import com.evaluacion.agendamedica.service.FichaClinicaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FichaClinicaServiceImpl implements FichaClinicaService {

    private final FichaClinicaRepository fichaRepository;
    private final CitaRepository citaRepository;

    @Override
    @Transactional(readOnly = true)
    public List<FichaClinicaResDto> obtenerTodas() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        boolean isAdmin = esAdmin(auth);

        List<FichaClinica> todas;
        if (isAdmin) {
            todas = fichaRepository.findAll();
        } else {
            todas = citaRepository.findByPacienteUsuarioUsername(username).stream()
                    .map(Cita::getFichaClinica)
                    .filter(f -> f != null)
                    .collect(Collectors.toList());
        }

        return todas.stream().map(this::mapearADto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FichaClinicaResDto obtenerPorId(Integer id) {
        FichaClinica ficha = buscarEntidad(id);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!esAdmin(auth) && !esDuenoDeLaFicha(ficha, auth.getName())) {
            throw new AccessDeniedException("No tiene permiso para acceder a esta ficha clínica");
        }
        return mapearADto(ficha);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FichaClinicaResDto> obtenerPorUsername(String username) {
        return citaRepository.findByPacienteUsuarioUsername(username).stream()
                .map(Cita::getFichaClinica)
                .filter(f -> f != null)
                .map(this::mapearADto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public FichaClinicaResDto crear(FichaClinicaReqDto dto) {
        if (fichaRepository.existsByCitaId(dto.getCitaId())) {
            throw new ConflictException("Esta cita ya posee una ficha clínica asociada.");
        }

        Cita cita = citaRepository.findById(dto.getCitaId())
                .orElseThrow(() -> new EntityNotFoundException("Cita con id " + dto.getCitaId() + " no encontrada"));

        if (!cita.getEstado().equals("ATENDIDA")) {
            throw new ConflictException("No se puede emitir una ficha clínica para una cita que no está en estado ATENDIDA.");
        }

        FichaClinica ficha = new FichaClinica();
        ficha.setDiagnostico(dto.getDiagnostico());
        ficha.setPrescripcion(dto.getPrescripcion());
        ficha.setFechaCreacion(LocalDate.now());
        ficha.setCita(cita);

        return mapearADto(fichaRepository.save(ficha));
    }

    @Override
    @Transactional
    public FichaClinicaResDto actualizar(Integer id, FichaClinicaUpdateDto dto) {
        FichaClinica ficha = buscarEntidad(id);
        ficha.setDiagnostico(dto.getDiagnostico());
        ficha.setPrescripcion(dto.getPrescripcion());

        return mapearADto(fichaRepository.save(ficha));
    }

    @Override
    @Transactional
    public void eliminar(Integer id) {
        fichaRepository.delete(buscarEntidad(id));
    }

    private FichaClinica buscarEntidad(Integer id) {
        return fichaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Ficha clínica con id " + id + " no encontrada"));
    }

    private boolean esAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private boolean esDuenoDeLaFicha(FichaClinica ficha, String username) {
        return ficha.getCita() != null
                && ficha.getCita().getPaciente() != null
                && ficha.getCita().getPaciente().getUsuario() != null
                && username.equals(ficha.getCita().getPaciente().getUsuario().getUsername());
    }

    private FichaClinicaResDto mapearADto(FichaClinica ficha) {
        return new FichaClinicaResDto(
                ficha.getId(),
                ficha.getDiagnostico(),
                ficha.getPrescripcion(),
                ficha.getFechaCreacion(),
                ficha.getCita().getId(),
                ficha.getCita().getPaciente().getNombreCompleto(),
                ficha.getCita().getDoctor().getNombreCompleto()
        );
    }
}