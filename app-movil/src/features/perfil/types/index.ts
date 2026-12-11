export interface Perfil {
  id: number;
  nombres: string;
  apellidos: string;
  username: string;
  area: string;
  rol: 'ADMINISTRADOR' | 'USUARIO';
  estado: 'DISPONIBLE' | 'OCUPADO';
}
