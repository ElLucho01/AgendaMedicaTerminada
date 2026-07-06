package com.evaluacion.agendamedica.validation;

import java.util.regex.Pattern;

public final class RutValidator {

    private static final Pattern SOLO_DV = Pattern.compile("^[0-9K]$");

    private static final Pattern FORMATO_CON_GUION = Pattern.compile("^(\\d{7,8})-[0-9K]$");
    private static final Pattern FORMATO_PEGADO = Pattern.compile("^(\\d{7,8})([0-9K])$");
    private static final Pattern FORMATO_CON_PUNTOS = Pattern.compile("^(\\d{1,2})\\.(\\d{3})\\.(\\d{3})-([0-9K])$");

    private RutValidator() {
    }

    public static String normalizar(String rut) {
        if (rut == null) return null;
        String limpio = rut.trim().toUpperCase().replace(".", "").replace(" ", "");
        if (limpio.isEmpty()) return null;

        var mConGuion = FORMATO_CON_GUION.matcher(limpio);
        if (mConGuion.matches()) {
            return limpio; 
        }

        var mPegado = FORMATO_PEGADO.matcher(limpio);
        if (mPegado.matches()) {
            return limpio.substring(0, limpio.length() - 1) + "-" + limpio.substring(limpio.length() - 1);
        }

        var mPuntos = FORMATO_CON_PUNTOS.matcher(rut.trim());
        if (mPuntos.matches()) {
            return limpio;  
        }

        return null;
    }

    /**
     * Valida que el RUT sea estructuralmente correcto Y que su digito
     * verificador coincida con el algoritmo modulo 11.
     *
     * @param rut RUT en cualquier formato (con o sin puntos/guion)
     * @return true si el RUT es valido
     */
    public static boolean esValido(String rut) {
        String normalizado = normalizar(rut);
        if (normalizado == null) return false;

        int guion = normalizado.indexOf('-');
        if (guion < 1 || guion == normalizado.length() - 1) return false;

        String cuerpo = normalizado.substring(0, guion);
        String dv = normalizado.substring(guion + 1);

        if (!cuerpo.matches("\\d+")) return false;
        if (!SOLO_DV.matcher(dv).matches()) return false;

        try {
            String dvCalculado = calcularDigitoVerificador(cuerpo);
            return dvCalculado.equals(dv);
        } catch (NumberFormatException e) {
            return false;
        }
    }

    /**
     * Calcula el digito verificador de un RUT dado su cuerpo (sin DV).
     * @param cuerpo secuencia de digitos, ej. "12345678"
     * @return digito verificador como String ("0"-"9" o "K")
     */
    public static String calcularDigitoVerificador(String cuerpo) {
        if (cuerpo == null || cuerpo.isEmpty()) {
            throw new IllegalArgumentException("El cuerpo del RUT no puede estar vacio");
        }
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            int digito = Character.getNumericValue(cuerpo.charAt(i));
            suma += digito * multiplicador;
            multiplicador++;
            if (multiplicador > 7) multiplicador = 2;
        }
        int resto = suma % 11;
        int dv = 11 - resto;
        if (dv == 11) return "0";
        if (dv == 10) return "K";
        return String.valueOf(dv);
    }

    public static String formatear(String rut) {
        String normalizado = normalizar(rut);
        if (normalizado == null) return rut;

        int guion = normalizado.indexOf('-');
        String cuerpo = normalizado.substring(0, guion);
        String dv = normalizado.substring(guion + 1);

        // Insertar puntos cada 3 digitos desde la derecha
        StringBuilder sb = new StringBuilder();
        int contador = 0;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            if (contador > 0 && contador % 3 == 0) {
                sb.append('.');
            }
            sb.append(cuerpo.charAt(i));
            contador++;
        }
        return sb.reverse().toString() + "-" + dv;
    }
}
