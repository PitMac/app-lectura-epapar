const PARAMETERS_DATABASE = {
  FILE_NAME: "epapar.db",
  FILE_LOCATION: "default",
  FILE_CREATE_FROM_LOCATION: "~www/epapar.db",
};
const TABLES_CONTROL = [
  [
    `CREATE TABLE ctrl_activo (
    codigo VARCHAR(3) NOT NULL,
    nperiodo VARCHAR(10) NULL,
    ndetalle VARCHAR(60) NULL,
    PRIMARY KEY (codigo)
  );`,
  ],
  [
    `CREATE TABLE ctrl_usuario (
    periodo VARCHAR(3) NOT NULL,
    usuario VARCHAR(50) NOT NULL,
    clave VARCHAR(20) NOT NULL,
    autorizado VARCHAR(1) NOT NULL,
    PRIMARY KEY (periodo, usuario)
  );`,
  ],
  [
    `CREATE TABLE car_cliente (
    codigo NUMERIC(10,0) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    ruc VARCHAR(20) NULL,
    direccion1 VARCHAR(150) NULL,
    comercial VARCHAR(100) NULL,
    periodo VARCHAR(3) NOT NULL,
    precio VARCHAR(2) NOT NULL,
    telefono1 VARCHAR(50) NULL,
    credito NUMERIC(12,2) NOT NULL,
    email VARCHAR(100) NULL,
    activo VARCHAR(1) NULL,
    PRIMARY KEY (codigo, periodo)
);`,
  ],
  [
    `CREATE TABLE car_categoria (
  codigo VARCHAR(4) NOT NULL,
  categoria VARCHAR(70) NOT NULL,
  periodo VARCHAR(3) NOT NULL,
  valor NUMERIC(10,2) NOT NULL,
  PRIMARY KEY (codigo, periodo)
);`,
  ],
  [
    `CREATE TABLE car_sector (
  codigo VARCHAR(5) NOT NULL,
  sector VARCHAR(70) NOT NULL,
  periodo VARCHAR(3) NOT NULL,
  PRIMARY KEY (codigo, periodo)
);`,
  ],
  [
    `CREATE TABLE car_tramo (
  codigo VARCHAR(10) NOT NULL,
  tramo VARCHAR(70) NOT NULL,
  periodo VARCHAR(3) NOT NULL,
  PRIMARY KEY (codigo, periodo)
);`,
  ],
  [
    `CREATE TABLE car_medidor (
  id  NUMERIC(10,0) NOT NULL,
  codigo NUMERIC(10,0) NOT NULL,
  numero VARCHAR(35) NOT NULL,
  categoria VARCHAR(4) NOT NULL,
  sector VARCHAR(5) NULL NOT NULL,
  tramo VARCHAR(10) NULL,
  ubicacion VARCHAR(100) NULL,
  activo VARCHAR(1),
  fecha_entrega DATETIME,
  periodo VARCHAR(3) NOT NULL,
  ztransaccion NUMERIC(10,0),
  lectura NUMERIC(10,0),
  lectura_anterior NUMERIC(10,0),
  PRIMARY KEY (id, periodo),
  FOREIGN KEY(categoria) REFERENCES car_categoria(codigo),
  FOREIGN KEY(sector) REFERENCES car_sector(codigo),
  FOREIGN KEY(tramo) REFERENCES car_tramo(codigo)
);`,
  ],
  [
    `CREATE TABLE evidencia (
  id INTEGER(11) NULL,
  medidor VARCHAR(35) NOT NULL,
  lectura NUMERIC(10,2) NOT NULL,
  detalleFoto VARCHAR(300),
  file_size NUMERIC(10,0) NOT NULL,
  type_imagen VARCHAR(50) NOT NULL,
  name_imagen VARCHAR(300) NOT NULL,
  ruta VARCHAR(300),
  fechacreacion DATETIME NULL,
  usuariocreacion VARCHAR(30),
  sincronizado BOOLEAN DEFAULT 0,
  PRIMARY KEY (id,name_imagen),
  FOREIGN KEY(medidor) REFERENCES car_medidor(codigo)
);`,
  ],
];
const OBJECT_INSERT_QUERIES_DATABASE = {
  ctrl_activo: "INSERT INTO ctrl_activo (codigo, nperiodo, ndetalle) VALUES ",
  ctrl_usuario: `INSERT INTO ctrl_usuario (periodo, usuario, clave, autorizado) VALUES `,
  car_cliente:
    "INSERT INTO car_cliente (codigo, nombre, ruc, direccion1, comercial, periodo, precio, telefono1, credito, email, activo) VALUES ",
  car_categoria: `INSERT INTO car_categoria (codigo, categoria, periodo, valor) VALUES `,
  car_sector: `INSERT INTO car_sector (codigo, sector, periodo) VALUES `,
  car_tramo: "INSERT INTO car_tramo (codigo, tramo, periodo) VALUES ",
  car_medidor: `INSERT INTO car_medidor (id, codigo, numero, categoria, sector, tramo, ubicacion, activo, fecha_entrega, periodo, ztransaccion, lectura, lectura_anterior) VALUES `,
  evidencia: `INSERT INTO evidencia (id, medidor,lectura, detalleFoto, file_size, type_imagen, name_imagen, ruta, fechacreacion, usuariocreacion,sincronizado) VALUES `,
};

export { PARAMETERS_DATABASE, TABLES_CONTROL, OBJECT_INSERT_QUERIES_DATABASE };
