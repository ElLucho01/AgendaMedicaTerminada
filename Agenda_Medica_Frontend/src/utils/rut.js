const FORMATO_CON_PUNTOS = /^(\d{1,2})\.(\d{3})\.(\d{3})-([0-9K])$/;
const FORMATO_CON_GUION = /^(\d{7,8})-([0-9K])$/;
const FORMATO_PEGADO = /^(\d{7,8})([0-9K])$/;
const SOLO_DV = /^[0-9K]$/;

export function normalizarRut(rut) {
  if (rut == null) return null;
  const limpio = String(rut).trim().toUpperCase().replace(/\./g, "").replace(/\s/g, "");
  if (!limpio) return null;

  if (FORMATO_CON_GUION.test(limpio)) {
    return limpio;
  }

  if (FORMATO_PEGADO.test(limpio)) {
    const cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);
    return `${cuerpo}-${dv}`;
  }

  if (FORMATO_CON_PUNTOS.test(String(rut).trim())) {
    return limpio;
  }

  return null;
}

export function esRutValido(rut) {
  const normalizado = normalizarRut(rut);
  if (!normalizado) return false;

  const guion = normalizado.indexOf("-");
  if (guion < 1 || guion === normalizado.length - 1) return false;

  const cuerpo = normalizado.substring(0, guion);
  const dv = normalizado.substring(guion + 1);

  if (!/^\d+$/.test(cuerpo)) return false;
  if (!SOLO_DV.test(dv)) return false;

  return calcularDigitoVerificador(cuerpo) === dv;
}

export function calcularDigitoVerificador(cuerpo) {
  if (!cuerpo) {
    throw new Error("El cuerpo del RUT no puede estar vacio");
  }
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    const digito = parseInt(cuerpo.charAt(i), 10);
    suma += digito * multiplicador;
    multiplicador++;
    if (multiplicador > 7) multiplicador = 2;
  }
  const resto = suma % 11;
  const dv = 11 - resto;
  if (dv === 11) return "0";
  if (dv === 10) return "K";
  return String(dv);
}

export function formatearRut(rut) {
  const normalizado = normalizarRut(rut);
  if (!normalizado) return rut;

  const guion = normalizado.indexOf("-");
  const cuerpo = normalizado.substring(0, guion);
  const dv = normalizado.substring(guion + 1);

  let conPuntos = "";
  let contador = 0;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    if (contador > 0 && contador % 3 === 0) conPuntos = "." + conPuntos;
    conPuntos = cuerpo.charAt(i) + conPuntos;
    contador++;
  }
  return `${conPuntos}-${dv}`;
}

export function mensajeErrorRut(rut) {
  if (!rut || !String(rut).trim()) return "El RUT es obligatorio";
  if (!normalizarRut(rut)) return "Formato de RUT invalido (use 12345678-9)";
  if (!esRutValido(rut)) return "Digito verificador incorrecto";
  return null;
}
