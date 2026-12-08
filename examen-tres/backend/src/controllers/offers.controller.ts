//archivo de offers del que faltaba
//su funcion es la de crear y obtener ofertas se conecta con el 
// frontend para que este pueda mostrar las ofertas y crear nuevas

import type { Request, Response } from "express"
import { UniqueConstraintError } from "sequelize"
import { Offer } from "../models/index.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"

export class OfferController {
  //el generador se recibe para poder controlar como se crean los codigos
  constructor(private readonly generateCode: () => string = generateSixDigitCode) {}

  public async getOffers(_req: Request, res: Response) {
    try {
      //se muestran solo los cupones disponibles y en orden de creacion
      const offers = await Offer.findAll({
        attributes: ["id", "name", "code", "discountPercentage", "isUsed"],
        where: { isUsed: false },
        order: [["id", "ASC"]],
      })

      return res.status(200).json(offers)
    } catch (er) {
      console.log ("internal server error" + er)
      return res.status(500).json({ message: "internal server error" })
    }
  }

  public async createOffer(req: Request, res: Response) {
    try {
      const { name, discountPercentage } = req.body ?? {}
      //se quitan espacios del nombre antes de revisar que sea valido
      const trimmedName = typeof name === "string" ? name.trim() : ""

      //se revisa que el porcentaje sea entero y este dentro del rango permitido
      if (
        trimmedName.length < 1
        || trimmedName.length > 255
        || typeof discountPercentage !== "number"
        || !Number.isInteger(discountPercentage)
        || discountPercentage < 1
        || discountPercentage > 100
      ) {
        return res.status(400).json({ message: "invalid offer" })
      }

      //si mysql encuentra un codigo repetido, se intenta generar otro
      const maxCodeAttempts = 5
      for (let attempt = 0; attempt < maxCodeAttempts; attempt++) {
        try {
          const offer = await Offer.create({
            name: trimmedName,
            code: this.generateCode(),
            discountPercentage,
            isUsed: false,
          })

          return res.status(201).json({
            id: offer.id,
            name: offer.name,
            code: offer.code,
            discountPercentage: offer.discountPercentage,
            isUsed: offer.isUsed,
          })
        } catch (er) {
          console.log ("internal server error" + er)
          if (!(er instanceof UniqueConstraintError)) {
            throw er
          }
          if (attempt === maxCodeAttempts - 1) {
            return res.status(409).json({ message: "could not generate a unique offer code" })
          }
        }
      }

      return res.status(409).json({ message: "could not generate a unique offer code" })
    } catch (er) {
      console.log ("internal server error" + er)
      return res.status(500).json({ message: "internal server error" })
    }
  }
}
