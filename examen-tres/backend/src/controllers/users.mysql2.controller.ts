import type { Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../conf/dbConnection.ts";
import { hashPassword } from "../utils/password.util.ts";

//correción de este archivo
//se agregaron las funciones de getUserById, getAllUsers, createUser, updateUser y deleteUser
interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  lastName: string;
  email: string;
  age: number;
  role: "admin" | "customer";
  isActive: boolean;
}

interface UserBody {
  name?: unknown;
  lastName?: unknown;
  age?: unknown;
  email?: unknown;
  role?: unknown;
  password?: unknown;
}

const userColumns = "id, name, lastName, email, age, role, isActive";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value: unknown): value is string {
  return isNonEmptyString(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidAge(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100;
}

function isValidRole(value: unknown): value is "admin" | "customer" {
  return value === "admin" || value === "customer";
}

function isValidPassword(value: unknown): value is string {
  return typeof value === "string"
    && /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/.test(value);
}

function isUserBody(value: unknown): value is UserBody {
  return typeof value === "object" && value !== null;
}

//se agrego la clase UserController para que pueda ser usada en el backend
export class UserController {
  async getUserById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: "id must be a positive integer" });
      }

      const [rows] = await pool.execute<UserRow[]>(
        `SELECT ${userColumns} FROM Users WHERE id = ?`,
        [id],
      );
      if (rows.length === 0) {
        return res.status(404).json({ message: "user not found" });
      }

      return res.status(200).json(rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

//esta funcion se agrego para que pueda ser usada en el backend
  async getAllUsers(_req: Request, res: Response) {
    try {
      const [rows] = await pool.execute<UserRow[]>(
        `SELECT ${userColumns} FROM Users`,
      );
      return res.status(200).json(rows);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

  //crear usuario
  async createUser(req: Request, res: Response) {
    if (!isUserBody(req.body)) {
      return res.status(400).json({ message: "invalid user" });
    }

    const { name, lastName, age, email, password } = req.body;
    if (
      !isNonEmptyString(name) || !isNonEmptyString(lastName) || !isValidAge(age) || !isValidEmail(email) || !isValidPassword(password)
    ) {
      return res.status(400).json({ message: "invalid user" });
    }

    try {
      const hashedPassword = await hashPassword(password);
      const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO Users (name, lastName, age, email, password) VALUES (?, ?, ?, ?, ?)",
        [name.trim(), lastName.trim(), age, email.trim(), hashedPassword],
      );

      return res.status(201).json({
        message: "user created",
        user: {
          id: result.insertId,
          name: name.trim(),
          lastName: lastName.trim(),
          age,
          email: email.trim(),
          role: "customer",
          isActive: false,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

  async updateUser(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id must be a positive integer" });
    }
    if (!isUserBody(req.body)) {
      return res.status(400).json({ message: "invalid user" });
    }

    const { name, lastName, age, email, role, password } = req.body;
    if (
      !isNonEmptyString(name) || !isNonEmptyString(lastName) || !isValidAge(age) || !isValidEmail(email) || !isValidRole(role) || (password !== undefined && !isValidPassword(password))
    ) {
      return res.status(400).json({ message: "invalid user" });
    }

    try {
      const [existingUsers] = await pool.execute<UserRow[]>(
        "SELECT id, name, lastName, email, age, role, isActive FROM Users WHERE id = ?",
        [id],
      );
      if (existingUsers.length === 0) {
        return res.status(404).json({ message: "user not found" });
      }

      const values = [name.trim(), lastName.trim(), age, email.trim(), role];
      if (password === undefined) {
        await pool.execute(
          "UPDATE Users SET name = ?, lastName = ?, age = ?, email = ?, role = ? WHERE id = ?",
          [...values, id],
        );
      } else {
        const hashedPassword = await hashPassword(password);
        await pool.execute(
          "UPDATE Users SET name = ?, lastName = ?, age = ?, email = ?, role = ?, password = ? WHERE id = ?",
          [...values, hashedPassword, id],
        );
      }

      return res.status(200).json({ message: "user updated" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

  async deleteUser(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id must be a positive integer" });
    }

    try {
      const [existingUsers] = await pool.execute<UserRow[]>(
        "SELECT id, name, lastName, email, age, role, isActive FROM Users WHERE id = ?",
        [id],
      );
      if (existingUsers.length === 0) {
        return res.status(404).json({ message: "user not found" });
      }

      await pool.execute("UPDATE Users SET isActive = false WHERE id = ?", [id]);
      return res.status(200).json({ message: `user with id ${id} deleted` });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }
}
