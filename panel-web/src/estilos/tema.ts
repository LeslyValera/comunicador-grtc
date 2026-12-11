import type { ConfigProviderProps, ThemeConfig } from 'antd'


const AZUL = '#0f2942'
const AZUL_CLARO = '#15324f'
const NARANJA = '#c2410c'
const FONDO = '#f4f6f8'

export const tema: ThemeConfig = {
  token: {
    colorPrimary: NARANJA,
    colorLink: NARANJA,
    colorBgLayout: FONDO,
    colorTextHeading: AZUL,
    borderRadius: 8,
    fontFamily: "Inter, 'Segoe UI', Roboto, Arial, sans-serif",
  },
  components: {
    Layout: { siderBg: AZUL },
    Menu: {
      activeBarBorderWidth: 0,
      darkItemBg: AZUL,
      darkItemColor: 'rgba(255,255,255,0.75)',
      darkItemHoverBg: AZUL_CLARO,
      darkItemHoverColor: '#ffffff',
      darkItemSelectedBg: AZUL_CLARO,
      darkItemSelectedColor: '#ffffff',
    },
    Table: { headerBg: '#f8f9fb', headerColor: '#5b6573' },
  },
}

export const configTabla: ConfigProviderProps['table'] = {
  styles: {
    header: {
      cell: { textTransform: 'uppercase', fontSize: 12, letterSpacing: '0.04em' },
    },
  },
}
