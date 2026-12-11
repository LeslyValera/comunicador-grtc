package pe.gob.grtc.comunicador.ingresos.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class MotivoIngresoConverter implements AttributeConverter<MotivoIngreso, String> {

    @Override
    public String convertToDatabaseColumn(MotivoIngreso valor) {
        return valor == null ? null : valor.name();
    }

    @Override
    public MotivoIngreso convertToEntityAttribute(String valor) {
        return valor == null ? null : MotivoIngreso.valueOf(valor);
    }
}
