import * as SQLite from "expo-sqlite";
import {
  PARAMETERS_DATABASE,
  OBJECT_INSERT_QUERIES_DATABASE,
} from "./Constants";

export default class Database {
  constructor() {
    this.db = null;
  }

  async init() {
    if (!this.db) {
      this.db = await SQLite.openDatabaseAsync(PARAMETERS_DATABASE.FILE_NAME, {
        useNewConnection: true,
      });
    }
    return this.db;
  }

  async close() {
    if (this.db) {
      try {
        await this.db.closeAsync();
        this.db = null;
      } catch (error) {
        console.error("Error cerrando la DB:", error);
      }
    }
  }

  async runQuery(query, params = []) {
    try {
      const db = await this.init();
      const result = await db.runAsync(query, params);
      return result;
    } catch (error) {
      console.error("Error en runQuery:", error);
      throw error;
    }
  }

  async executeQuery(query, params = []) {
    try {
      const db = await this.init();
      const result = await db.runAsync(query, params);
      return result; // { lastInsertRowId, changes }
    } catch (error) {
      console.error("Error en executeQuery:", error);
      throw error;
    }
  }

  async selectQuery(query, params = []) {
    try {
      const db = await this.init();
      const rows = await db.getAllAsync(query, params);
      return rows;
    } catch (error) {
      console.error("Error en selectQuery:", error);
      return [];
    }
  }

  async createMassiveTable(queries = []) {
    if (!queries.length) return;
    try {
      const db = await this.init();
      await db.execAsync(queries.join(";"));
    } catch (error) {
      console.error("Error creando tablas:", error);
      throw error;
    }
  }

  async dropTable(query) {
    return this.runQuery(query);
  }

  async insertQuery(query, params = []) {
    return this.runQuery(query, params);
  }

  async updateQuery(query, params = []) {
    return this.runQuery(query, params);
  }

  async deleteQuery(query, params = []) {
    return this.runQuery(query, params);
  }

  async insertQueryByArrayOfObject(
    tableName,
    arrOfObjectModel = [],
    batchSize = 50
  ) {
    if (!arrOfObjectModel.length) return;

    const baseQuery =
      tableName.split(" ").length === 1
        ? this.queryCreateSwitch(tableName)
        : tableName;

    const db = await this.init();

    try {
      for (let i = 0; i < arrOfObjectModel.length; i += batchSize) {
        const batch = arrOfObjectModel.slice(i, i + batchSize);

        const values = batch
          .map(
            (obj) =>
              `(${Object.values(obj)
                .map((v) => `'${v}'`)
                .join(",")})`
          )
          .join(",");

        const finalQuery = baseQuery + values;

        await db.execAsync(finalQuery);
      }
    } catch (error) {
      console.error("Error insertando array de objetos:", error);
      throw error;
    }
  }

  async clearTable(tableName) {
    const db = await this.init();
    try {
      await db.runAsync(`DELETE FROM ${tableName};`);

      try {
        await db.runAsync(
          `DELETE FROM sqlite_sequence WHERE name='${tableName}';`
        );
      } catch (e) {
        if (!e.message.includes("no such table")) {
          throw e;
        }
      }
    } catch (error) {
      console.error(`Error limpiando tabla ${tableName}:`, error);
      throw error;
    }
  }

  queryCreateSwitch = (table) =>
    ({
      ctrl_activo: OBJECT_INSERT_QUERIES_DATABASE.ctrl_activo,
      ctrl_usuario: OBJECT_INSERT_QUERIES_DATABASE.ctrl_usuario,
      car_cliente: OBJECT_INSERT_QUERIES_DATABASE.car_cliente,
      car_categoria: OBJECT_INSERT_QUERIES_DATABASE.car_categoria,
      car_sector: OBJECT_INSERT_QUERIES_DATABASE.car_sector,
      car_tramo: OBJECT_INSERT_QUERIES_DATABASE.car_tramo,
      car_medidor: OBJECT_INSERT_QUERIES_DATABASE.car_medidor,
      evidencia: OBJECT_INSERT_QUERIES_DATABASE.evidencia,
    }[table]);
}
