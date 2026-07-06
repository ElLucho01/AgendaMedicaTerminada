package com.evaluacion.agendamedica.controller;

import com.evaluacion.agendamedica.entity.Role;
import com.evaluacion.agendamedica.entity.Usuario;
import com.evaluacion.agendamedica.repository.RoleRepository;
import com.evaluacion.agendamedica.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping
    public ResponseEntity<?> crearUsuario(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String email = body.get("email");
        String password = body.get("password");

        if (usuarioRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest().body("Ya existe un usuario con ese RUT");
        }
        if (usuarioRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body("Ya existe un usuario con ese correo");
        }

        Role rolPaciente = roleRepository.findByNombre("ROLE_USER")
                .orElseThrow(() -> new RuntimeException("No existe el rol ROLE_USER"));

        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setRoles(Collections.singleton(rolPaciente));

        Usuario guardado = usuarioRepository.save(usuario);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "id", guardado.getId(),
            "username", guardado.getUsername(),
            "email", guardado.getEmail()
        ));
    }
}