package com.evaluacion.agendamedica.service;
import com.evaluacion.agendamedica.dto.in.CitaReqDto;
import com.evaluacion.agendamedica.dto.out.CitaResDto;
import java.util.List;

public interface CitaService {
    List<CitaResDto> obtenerTodas();
    CitaResDto obtenerPorId(Integer id);
    List<CitaResDto> obtenerPorUsername(String username);
    CitaResDto crear(CitaReqDto dto);
    CitaResDto actualizar(Integer id, CitaReqDto dto);
    CitaResDto actualizarEstado(Integer id, String nuevoEstado);
    void eliminar(Integer id);
}
