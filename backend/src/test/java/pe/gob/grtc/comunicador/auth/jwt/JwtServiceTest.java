package pe.gob.grtc.comunicador.auth.jwt;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRETO_PRUEBA = "clave-ficticia-solo-para-pruebas-unitarias";
    private static final String OTRO_SECRETO = "otra-clave-ficticia-distinta-para-pruebas";

    private final JwtService jwtService = new JwtService(SECRETO_PRUEBA, 480);

    @Test
    @DisplayName("RNF-12: genera un token y lo reconoce como válido")
    void generaYValidaToken() {
        String token = jwtService.generarToken("admin", Rol.ADMINISTRADOR);

        assertThat(token).isNotBlank();
        assertThat(jwtService.esValido(token)).isTrue();
    }

    @Test
    @DisplayName("RNF-12: del token se extraen el nombre de usuario y el rol")
    void extraeUsernameYRol() {
        String token = jwtService.generarToken("operador", Rol.USUARIO);

        assertThat(jwtService.extraerUsername(token)).isEqualTo("operador");
        assertThat(jwtService.extraerRol(token)).isEqualTo(Rol.USUARIO);
    }

    @Test
    @DisplayName("RNF-12: un token firmado con otra clave no es válido")
    void tokenDeOtraClaveNoEsValido() {
        String tokenAjeno = new JwtService(OTRO_SECRETO, 480).generarToken("admin", Rol.ADMINISTRADOR);

        assertThat(jwtService.esValido(tokenAjeno)).isFalse();
    }

    @Test
    @DisplayName("RNF-12: un token vencido no es válido")
    void tokenVencidoNoEsValido() {
        String tokenVencido = new JwtService(SECRETO_PRUEBA, -1).generarToken("admin", Rol.ADMINISTRADOR);

        assertThat(jwtService.esValido(tokenVencido)).isFalse();
    }

    @Test
    @DisplayName("RNF-12: un texto que no es un token no es válido")
    void textoCualquieraNoEsValido() {
        assertThat(jwtService.esValido("esto-no-es-un-token")).isFalse();
        assertThat(jwtService.esValido("")).isFalse();
    }

    @Test
    @DisplayName("RNF-12: no arranca con una clave secreta de menos de 32 caracteres")
    void rechazaSecretoCorto() {
        assertThatThrownBy(() -> new JwtService("corta", 480))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("32 caracteres");
    }
}
