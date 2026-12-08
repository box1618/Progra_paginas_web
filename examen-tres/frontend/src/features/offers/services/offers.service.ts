//este archivo es el que contiene la funcion de getOffers, se conecta con el
// backend para que este pueda mostrar las ofertas y crear nuevas
import { api } from "../../../conf/Api"
import type { Offer } from "../types"

export async function getOffers(): Promise<Offer[]> {
  const { data } = await api.get<Offer[]>("/offers")
  return data
}
