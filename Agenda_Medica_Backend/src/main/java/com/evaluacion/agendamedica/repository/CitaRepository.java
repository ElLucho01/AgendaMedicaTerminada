package com.evaluacion.agendamedica.repository;

import com.evaluacion.agendamedica.entity.Cita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CitaRepository extends JpaRepository<Cita, Integer> {
    List<Cita> findByPacienteUsuarioUsername(String username);
    List<Cita> findByEstado(String estado);
}
