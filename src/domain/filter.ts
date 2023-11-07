export interface FilterModel {
  id?: string
  _id: string
  nome_edicao: string
  base: string
  analytics: boolean
  ativa: boolean
  consumo_fixo: boolean
  cortada: boolean
  gss: boolean
  hidrometrado: boolean
  leitura: boolean
  nao_enviado: boolean
  pendente: boolean
  reambulacao_adrcv: boolean
  reambulacao_vcg: boolean
  baseOriginalName: string
  retorno: boolean
  roteirizado: boolean
  dados_coletores: string
  lig_ref: string
  qt_coletores: number
  qt_notas: number
  qty_filtered: number
  qty_roteiro: number
  createdAt: Date
  createdBy: string
}
