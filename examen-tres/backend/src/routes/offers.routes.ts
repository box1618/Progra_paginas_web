//este archivo es el que contiene las rutas de offers, se conecta con el
// backend y frontend para que este pueda mostrar las ofertas y crear nuevas

import { Router } from "express"
import { OfferController } from "../controllers/offers.controller.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"

export class OfferRoutes {
  static get router(): Router {
    const router = Router()
    //se usa el generador del servidor para crear cada codigo
    const offerController = new OfferController(generateSixDigitCode)

    //se conserva el contexto del controlador al pasar sus metodos a express
    router.get("/", offerController.getOffers.bind(offerController))
    router.post("/", offerController.createOffer.bind(offerController))

    return router
  }
}
