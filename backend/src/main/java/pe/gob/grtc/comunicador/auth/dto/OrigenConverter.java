package pe.gob.grtc.comunicador.auth.dto;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class OrigenConverter implements AttributeConverter<Origen, String> {

    @Override
    public String convertToDatabaseColumn(Origen valor) {
        return valor == null ? null : valor.name();
    }

    @Override
    public Origen convertToEntityAttribute(String valor) {
        return valor == null ? null : Origen.valueOf(valor);
    }
}
