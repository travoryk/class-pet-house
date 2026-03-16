const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// 使用 SQLite 数据库
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../class_pets.db'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  define: { timestamps: true, underscored: true }
});

module.exports = sequelize;
