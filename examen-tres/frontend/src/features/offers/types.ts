//este archivo es el que contiene la interfaz de Offer, se conecta con el
// backend para que este pueda mostrar las ofertas y crear nuevas
export interface Offer {
  id: number
  name: string
  code: string
  discountPercentage: number
  isUsed: boolean
}
