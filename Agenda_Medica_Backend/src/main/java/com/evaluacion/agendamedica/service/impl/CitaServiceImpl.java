package com.evaluacion.agendamedica.service.impl;

import com.evaluacion.agendamedica.dto.in.CitaReqDto;
import com.evaluacion.agendamedica.dto.out.CitaResDto;
import com.evaluacion.agendamedica.entity.Cita;
import com.evaluacion.agendamedica.entity.Doctor;
import com.evaluacion.agendamedica.entity.Paciente;
import com.evaluacion.agendamedica.error.ConflictException;
import com.evaluacion.agendamedica.error.EntityNotFoundException;
import com.evaluacion.agendamedica.repository.CitaRepository;
import com.evaluacion.agendamedica.repository.DoctorRepository;
import com.evaluacion.agendamedica.repository.PacienteRepository;
import com.evaluacion.agendamedica.service.CitaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CitaServiceImpl implements CitaService {

    private final CitaRepository citaRepository;
    private final DoctorRepository doctorRepository;
    private final PacienteRepository pacienteRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CitaResDto> obtenerTodas() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        boolean isAdmin = esAdmin(auth);

        List<Cita> todasLasCitas = citaRepository.findAll();

        if (!isAdmin) {
            todasLasCitas = todasLasCitas.stream()
                    .filter(cita -> cita.getPaciente() != null &&
                            cita.getPaciente().getUsuario() != null &&
                            cita.getPaciente().getUsuario().getUsername().equals(username))
                    .collect(Collectors.toList());
        }

        return todasLasCitas.stream().map(this::mapearADto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CitaResDto obtenerPorId(Integer id) {
        Cita cita = buscarEntidad(id);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!esAdmin(auth) && !esDuenoDeLaCita(cita, auth.getName())) {
            throw new AccessDeniedException("No tiene permiso para acceder a esta cita");
        }
        return mapearADto(cita);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CitaResDto> obtenerPorUsername(String username) {
        return citaRepository.findByPacienteUsuarioUsername(username).stream()
                .map(this::mapearADto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CitaResDto crear(CitaReqDto dto) {
        Cita cita = new Cita();
        cita.setFecha(dto.getFecha());
        cita.setHora(dto.getHora());
        cita.setNotas(dto.getNotas());

        cita.setEstado("AGENDADA");

        asignarRelaciones(cita, dto);
        return mapearADto(citaRepository.save(cita));
    }

    @Override
    @Transactional
    public CitaResDto actualizar(Integer id, CitaReqDto dto) {
        Cita cita = buscarEntidad(id);
        cita.setFecha(dto.getFecha());
        cita.setHora(dto.getHora());
        cita.setNotas(dto.getNotas());

        if(dto.getEstado() != null && !dto.getEstado().trim().isEmpty()){
            cita.setEstado(dto.getEstado().toUpperCase());
        }

        asignarRelaciones(cita, dto);
        return mapearADto(citaRepository.save(cita));
    }

    @Override
    @Transactional
    public CitaResDto actualizarEstado(Integer id, String nuevoEstado) {
        Cita cita = buscarEntidad(id);
        String estado = nuevoEstado == null ? "" : nuevoEstado.trim().toUpperCase();
        if (!estado.equals("AGENDADA") && !estado.equals("ATENDIDA") && !estado.equals("CANCELADA")) {
            throw new IllegalArgumentException(
                "Estado invalido. Debe ser AGENDADA, ATENDIDA o CANCELADA");
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!esAdmin(auth) && !esDuenoDeLaCita(cita, auth.getName())) {
            throw new AccessDeniedException("No tiene permiso para modificar esta cita");
        }

        cita.setEstado(estado);
        return mapearADto(citaRepository.save(cita));
    }

    @Override
    @Transactional
    public void eliminar(Integer id) {
        citaRepository.delete(buscarEntidad(id));
    }

    private void asignarRelaciones(Cita cita, CitaReqDto dto) {
        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new EntityNotFoundException("El doctor con ID " + dto.getDoctorId() + " no existe."));

        Paciente paciente = pacienteRepository.findById(dto.getPacienteId())
                .orElseThrow(() -> new EntityNotFoundException("El paciente con ID " + dto.getPacienteId() + " no existe."));

        cita.setDoctor(doctor);
        cita.setPaciente(paciente);
    }

    private Cita buscarEntidad(Integer id) {
        return citaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Cita con id " + id + " no encontrada"));
    }

    private boolean esAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private boolean esDuenoDeLaCita(Cita cita, String username) {
        return cita.getPaciente() != null
                && cita.getPaciente().getUsuario() != null
                && username.equals(cita.getPaciente().getUsuario().getUsername());
    }

    private CitaResDto mapearADto(Cita cita) {
        return new CitaResDto(
                cita.getId(),
                cita.getFecha(),
                cita.getHora(),
                cita.getEstado(),
                cita.getNotas(),
                cita.getDoctor().getNombreCompleto(),
                cita.getPaciente().getNombreCompleto()
        );
    }
}