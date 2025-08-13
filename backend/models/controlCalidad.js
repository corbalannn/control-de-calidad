// Modelo de datos para un control de calidad
// Usando Sequelize para PostgreSQL

const { Sequelize, DataTypes } = require('sequelize');

// Configura la conexión a PostgreSQL (ajusta los datos según tu entorno)
const sequelize = new Sequelize('calidad_db', 'usuario', 'contraseña', {
  host: 'localhost',
  dialect: 'postgres',
});

const ControlCalidad = sequelize.define('ControlCalidad', {
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  hora: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  numero_maquina: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  articulo: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tejedor: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  recibido: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  entregado: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  firma: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'controles_calidad',
  timestamps: true,
});

module.exports = { ControlCalidad, sequelize };
