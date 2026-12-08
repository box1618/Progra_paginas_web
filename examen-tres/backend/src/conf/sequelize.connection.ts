import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Sequelize } from "sequelize";
import dotenv from "dotenv";

//se busca el .env local o el de la raiz del proyecto
const localEnvPath = resolve(process.cwd(), ".env");
const rootEnvPath = resolve(process.cwd(), "../.env");
dotenv.config({ path: existsSync(localEnvPath) ? localEnvPath : rootEnvPath });

const { DB_USER, DB_PORT, DB_HOST, DB_PASSWORD, DB_NAME, DB_SERVER_PUBLIC_KEY_PATH, ENVIRONMENT } = process.env;

export class SequelizeConnection {
  private readonly sequelize: Sequelize;

  constructor() {
    this.sequelize = new Sequelize(DB_NAME!, DB_USER!, DB_PASSWORD, {
      host: DB_HOST!,
      port: Number(DB_PORT),
      dialect: "mysql",
      //para que se pueda conectar
      dialectOptions: DB_SERVER_PUBLIC_KEY_PATH
        ? { serverPublicKey: readFileSync(DB_SERVER_PUBLIC_KEY_PATH) }
        : undefined,
      logging: ENVIRONMENT === "DEVELOPMENT" ? console.log : false,
    });
  }

  public getSequelize(): Sequelize {
    return this.sequelize;
  }

  public async connect(): Promise<void> {
    await this.sequelize.authenticate();
    await this.sequelize.sync();
  
  }

  public async disconnect(): Promise<void> {
    await this.sequelize.close();
  }
}

const sequelizeConnection = new SequelizeConnection();

export default sequelizeConnection;
