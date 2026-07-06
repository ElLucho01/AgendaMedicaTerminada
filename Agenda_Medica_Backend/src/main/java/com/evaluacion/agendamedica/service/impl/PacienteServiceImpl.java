package com.evaluacion.agendamedica.service.impl;

import com.evaluacion.agendamedica.dto.in.PacienteReqDto;
import com.evaluacion.agendamedica.dto.out.PacienteResDto;
import com.evaluacion.agendamedica.entity.Paciente;
import com.evaluacion.agendamedica.entity.Role;
import com.evaluacion.agendamedica.entity.Usuario;
import com.evaluacion.agendamedica.error.ConflictException;
import com.evaluacion.agendamedica.error.EntityNotFoundException;
import com.evaluacion.agendamedica.repository.PacienteRepository;
import com.evaluacion.agendamedica.repository.RoleRepository;
import com.evaluacion.agendamedica.repository.UsuarioRepository;
import com.evaluacion.agendamedica.service.PacienteService;
import com.evaluacion.agendamedica.validation.RutValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PacienteServiceImpl implements PacienteService {

    private final PacienteRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<PacienteResDto> obtenerTodos() {
        return repository.findAll().stream().map(this::mapearADto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PacienteResDto obtenerPorId(Integer id) {
        return mapearADto(buscarEntidad(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PacienteResDto obtenerPorUsername(String username) {
        Paciente p = repository.findByUsuarioUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("No existe perfil de paciente para el usuario: " + username));
        return mapearADto(p);
    }

    @Override
    @Transactional
    public PacienteResDto crear(PacienteReqDto dto) {
        Paciente p = new Paciente();
        actualizarDatos(p, dto);
        return mapearADto(repository.save(p));
    }

    @Override
    @Transactional
    public PacienteResDto actualizar(Integer id, PacienteReqDto dto) {
        Paciente p = buscarEntidad(id);
        actualizarDatos(p, dto);
        return mapearADto(repository.save(p));
    }

    @Override
    @Transactional
    public void eliminar(Integer id) {
        repository.delete(buscarEntidad(id));
    }

    private void actualizarDatos(Paciente p, PacienteReqDto dto) {
        p.setNombreCompleto(dto.getNombreCompleto());
        p.setRut(RutValidator.normalizar(dto.getRut()));
        p.setFechaNacimiento(dto.getFechaNacimiento());
        p.setTelefono(dto.getTelefono());

        if (dto.getUsername() != null && !dto.getUsername().isBlank()) {
            if (p.getUsuario() == null) {
                if (usuarioRepository.existsByUsername(dto.getUsername())) {
                    throw new ConflictException("El username ya existe");
                }
                Usuario u = new Usuario();
                u.setUsername(dto.getUsername());
                u.setEmail(dto.getEmail() != null ? dto.getEmail() : dto.getUsername() + "@agenda.local");
                u.setPassword(passwordEncoder.encode(
                        dto.getPassword() != null && !dto.getPassword().isBlank()
                                ? dto.getPassword()
                                : "changeme123"
                ));
                Role rol = roleRepository.findByNombre("ROLE_USER")
                        .orElseThrow(() -> new RuntimeException("Rol ROLE_USER no existe en la BD"));
                Set<Role> roles = new HashSet<>();
                roles.add(rol);
                u.setRoles(roles);
                p.setUsuario(usuarioRepository.save(u));
            }
        }
    }

    private Paciente buscarEntidad(Integer id) {
        return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("Paciente no encontrado con ID: " + id));
    }

    private PacienteResDto mapearADto(Paciente p) {
        String username = (p.getUsuario() != null) ? p.getUsuario().getUsername() : null;
        return new PacienteResDto(
                p.getId(),
                p.getNombreCompleto(),
                p.getRut(),
                p.getFechaNacimiento(),
                p.getTelefono(),
                username
        );
    }
}
