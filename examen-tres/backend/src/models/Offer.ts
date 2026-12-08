//se añadio offer
import { DataTypes, Model } from "sequelize";
import sequelizeConnection from "../conf/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

interface IOffer extends Model {
  id: number
  name: string
  code: string
  discountPercentage: number
  isUsed: boolean
}

const Offer = sequelize.define<IOffer>(
  "Offer",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [1, 255],
      },
      set(value: string) {
        //se limpian los espacios antes de guardar el nombre
        this.setDataValue("name", value.trim())
      },
    },
    code: {
      type: DataTypes.STRING(6),
      allowNull: false,
      //evita que dos cupones tengan el mismo codigo
      unique: true,
      validate: {
        is: /^\d{6}$/,
      },
    },
    discountPercentage: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: true,
        min: 1,
        max: 100,
      },
    },
    isUsed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      //los cupones nuevos quedan disponibles
      defaultValue: false,
    },
  },
  { timestamps: true },
);

export default Offer;
