package com.evaluacion.agendamedica.controller;

import com.evaluacion.agendamedica.dto.in.LoginReqDto;
import com.evaluacion.agendamedica.dto.in.RegisterReqDto;
import com.evaluacion.agendamedica.dto.out.AuthResDto;
import com.evaluacion.agendamedica.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResDto> register(@Valid @RequestBody RegisterReqDto dto) {
        AuthResDto response = authService.register(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResDto> login(@Valid @RequestBody LoginReqDto dto) {
        AuthResDto response = authService.login(dto);
        return ResponseEntity.ok(response);
    }
}
