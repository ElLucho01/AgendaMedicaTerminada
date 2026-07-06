export const ROLES = {
  ADMIN: "administrador",
  MEDICO: "medico",
  PACIENTE: "paciente",
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: "Administrador",
  [ROLES.MEDICO]: "Médico",
  [ROLES.PACIENTE]: "Paciente",
};

export function rolLegible(rol) {
  if (!rol) return "";
  return ROLE_LABELS[rol] || rol;
}

export function esAdmin(rol) {
  return rol === ROLES.ADMIN;
}

export function esMedico(rol) {
  return rol === ROLES.MEDICO;
}

export function esPaciente(rol) {
  return rol === ROLES.PACIENTE;
}

export function mapearRolBackend(rolBackend) {
  if (!rolBackend) return null;
  const normalizado = rolBackend.replace("ROLE_", "").toLowerCase();
  switch (normalizado) {
    case "admin":
      return ROLES.ADMIN;
    case "medico":
      return ROLES.MEDICO;
    case "user":
    case "paciente":
      return ROLES.PACIENTE;
    default:
      return normalizado;
  }
}
