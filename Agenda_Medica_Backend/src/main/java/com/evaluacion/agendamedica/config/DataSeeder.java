package com.evaluacion.agendamedica.config;

import com.evaluacion.agendamedica.entity.Role;
import com.evaluacion.agendamedica.entity.Usuario;
import com.evaluacion.agendamedica.repository.RoleRepository;
import com.evaluacion.agendamedica.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        seedRoles();
        seedAdminDefault();
        runMigrations();
    }

    private void seedRoles() {
        List<String> rolesRequeridos = List.of("ROLE_USER", "ROLE_ADMIN", "ROLE_MEDICO");
        for (String nombre : rolesRequeridos) {
            if (roleRepository.findByNombre(nombre).isEmpty()) {
                roleRepository.save(new Role(null, nombre));
            }
        }
    }

    private void seedAdminDefault() {
        String adminUser = "admin";
        Role adminRole = roleRepository.findByNombre("ROLE_ADMIN").orElseThrow();

        if (usuarioRepository.existsByUsername(adminUser)) {
            usuarioRepository.findByUsername(adminUser).ifPresent(u -> {
                u.setPassword(passwordEncoder.encode("admin123"));
                usuarioRepository.save(u);
            });
            return;
        }

        Set<Role> roles = new HashSet<>();
        roles.add(adminRole);

        Usuario admin = new Usuario();
        admin.setUsername(adminUser);
        admin.setEmail("admin@agenda.local");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRoles(roles);
        usuarioRepository.save(admin);
    }


    private void runMigrations() {
        try {
            int deletedDoctores = jdbcTemplate.update(
                "DELETE FROM doctores d1 USING doctores d2 " +
                "WHERE d1.id > d2.id AND d1.rut IS NOT NULL AND d1.rut = d2.rut"
            );
            if (deletedDoctores > 0) {
                log.info("Migracion: eliminados {} doctores duplicados por RUT", deletedDoctores);
            }

            int deletedPacientes = jdbcTemplate.update(
                "DELETE FROM pacientes p1 USING pacientes p2 " +
                "WHERE p1.id > p2.id AND p1.rut IS NOT NULL AND p1.rut = p2.rut"
            );
            if (deletedPacientes > 0) {
                log.info("Migracion: eliminados {} pacientes duplicados por RUT", deletedPacientes);
            }

            int deletedUsuarios = jdbcTemplate.update(
                "DELETE FROM usuarios u1 USING usuarios u2 " +
                "WHERE u1.id > u2.id AND u1.email IS NOT NULL AND u1.email = u2.email"
            );
            if (deletedUsuarios > 0) {
                log.info("Migracion: eliminados {} usuarios duplicados por email", deletedUsuarios);
            }

            ensureUniqueConstraint("doctores", "doctores_rut_key", "rut");

            ensureUniqueConstraint("usuarios", "usuarios_email_key", "email");
        } catch (Exception e) {
            log.error("Error en migraciones de schema: {}", e.getMessage());
        }
    }


    private void ensureUniqueConstraint(String tabla, String constraintName, String columna) {
        try {
            Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM pg_constraint " +
                "WHERE conname = ?",
                Integer.class,
                constraintName
            );
            if (count != null && count == 0) {
                jdbcTemplate.execute(
                    "ALTER TABLE " + tabla + " ADD CONSTRAINT " + constraintName +
                    " UNIQUE (" + columna + ")"
                );
                log.info("Migracion: agregado UNIQUE en {}.{}", tabla, columna);
            }
        } catch (Exception e) {
            log.debug("No se pudo agregar UNIQUE en {}.{}: {}", tabla, columna, e.getMessage());
        }
    }
}
