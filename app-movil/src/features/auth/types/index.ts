export type Rol = 'ADMINISTRADOR' | 'USUARIO';

export interface SesionUsuario {
  nombres: string;
  rol: Rol;
  debeCambiarPassword: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
  origen: 'APP';
  dispositivo: string;
}

export interface LoginResponse {
  token: string;
  rol: Rol;
  nombres: string;
  debeCambiarPassword: boolean;
  refreshToken: string;
}
