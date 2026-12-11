package pe.gob.grtc.comunicador.usuarios.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class EstadoUsuarioConverter implements AttributeConverter<EstadoUsuario, String> {

    @Override
    public String convertToDatabaseColumn(EstadoUsuario estado) {
        return estado == null ? null : estado.name();
    }

    @Override
    public EstadoUsuario convertToEntityAttribute(String valor) {
        return valor == null ? null : EstadoUsuario.valueOf(valor);
    }
}
