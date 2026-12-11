package pe.gob.grtc.comunicador.auth.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.auth.dto.CambiarPasswordRequest;
import pe.gob.grtc.comunicador.auth.dto.LoginRequest;
import pe.gob.grtc.comunicador.auth.dto.LoginResponse;
import pe.gob.grtc.comunicador.auth.dto.LogoutRequest;
import pe.gob.grtc.comunicador.auth.dto.RefreshRequest;
import pe.gob.grtc.comunicador.auth.dto.RefreshResponse;
import pe.gob.grtc.comunicador.auth.service.AuthService;

import java.security.Principal;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/refresh")
    public RefreshResponse refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.refresh(request.refreshToken());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request.refreshToken());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/password")
    public ResponseEntity<Void> cambiarPassword(@Valid @RequestBody CambiarPasswordRequest request,
                                                Principal principal) {
        authService.cambiarPassword(principal.getName(), request);
        return ResponseEntity.ok().build();
    }
}
