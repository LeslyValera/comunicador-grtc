package pe.gob.grtc.comunicador.ingresos.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class ResultadoIngresoConverter implements AttributeConverter<ResultadoIngreso, String> {

    @Override
    public String convertToDatabaseColumn(ResultadoIngreso valor) {
        return valor == null ? null : valor.name();
    }

    @Override
    public ResultadoIngreso convertToEntityAttribute(String valor) {
        return valor == null ? null : ResultadoIngreso.valueOf(valor);
    }
}
