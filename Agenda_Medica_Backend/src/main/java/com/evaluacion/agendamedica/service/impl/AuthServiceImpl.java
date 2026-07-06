package com.evaluacion.agendamedica.service.impl;

import com.evaluacion.agendamedica.dto.in.LoginReqDto;
import com.evaluacion.agendamedica.dto.in.RegisterReqDto;
import com.evaluacion.agendamedica.dto.out.AuthResDto;
import com.evaluacion.agendamedica.entity.Paciente;
import com.evaluacion.agendamedica.entity.Role;
import com.evaluacion.agendamedica.entity.Usuario;
import com.evaluacion.agendamedica.error.ConflictException;
import com.evaluacion.agendamedica.repository.PacienteRepository;
import com.evaluacion.agendamedica.repository.RoleRepository;
import com.evaluacion.agendamedica.repository.UsuarioRepository;
import com.evaluacion.agendamedica.service.AuthService;
import com.evaluacion.agendamedica.validation.RutValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final PacienteRepository pacienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final com.evaluacion.agendamedica.security.JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    @Transactional
    public AuthResDto register(RegisterReqDto dto) {
        if (usuarioRepository.existsByUsername(dto.getUsername())) {
            throw new ConflictException("El nombre de usuario ya está en uso");
        }

        String nombreRol = "ROLE_USER";

        Role role = roleRepository.findByNombre(nombreRol)
                .orElseThrow(() -> new RuntimeException("Error interno: El rol " + nombreRol + " no existe en la base de datos"));

        Set<Role> roles = new HashSet<>();
        roles.add(role);

        Usuario nuevoUsuario = new Usuario();
        nuevoUsuario.setUsername(dto.getUsername());
        nuevoUsuario.setEmail(dto.getEmail());
        nuevoUsuario.setPassword(passwordEncoder.encode(dto.getPassword()));
        nuevoUsuario.setRoles(roles);

        Usuario usuarioGuardado = usuarioRepository.save(nuevoUsuario);

        if ("ROLE_USER".equals(nombreRol)) {
            Paciente paciente = new Paciente();
            paciente.setNombreCompleto(
                    dto.getNombreCompleto() != null && !dto.getNombreCompleto().isBlank()
                            ? dto.getNombreCompleto()
                            : dto.getUsername()
            );
            paciente.setRut(dto.getRut() != null && !dto.getRut().isBlank()
                    ? RutValidator.normalizar(dto.getRut())
                    : "PENDIENTE-" + usuarioGuardado.getId());
            paciente.setFechaNacimiento(dto.getFechaNacimiento() != null
                    ? dto.getFechaNacimiento()
                    : LocalDate.of(1900, 1, 1));
            paciente.setTelefono(dto.getTelefono() != null ? dto.getTelefono() : "");
            paciente.setUsuario(usuarioGuardado);
            pacienteRepository.save(paciente);
        }

        return new AuthResDto(
                usuarioGuardado.getUsername(),
                usuarioGuardado.getEmail(),
                nombreRol,
                null
        );
    }

    @Override
    public AuthResDto login(LoginReqDto dto) {
        authenticationManager.authenticate(
                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        dto.getUsername(),
                        dto.getPassword()
                )
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(dto.getUsername());
        String token = jwtUtil.generateToken(userDetails);

        Usuario usuario = usuarioRepository.findByUsername(dto.getUsername()).orElseThrow();
        String nombreRol = usuario.getRoles().iterator().next().getNombre();

        return new AuthResDto(
                usuario.getUsername(),
                usuario.getEmail(),
                nombreRol,
                token
        );
    }
}
