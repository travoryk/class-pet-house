const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pet = sequelize.define('Pet', {
  id: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
    comment: '宠物唯一标识，如 white-cat'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '宠物显示名称'
  },
  folder: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '宠物资源文件夹名称'
  },
  has_3d: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否支持3D模型'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: '是否启用'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序顺序'
  }
}, {
  tableName: 'pets',
  timestamps: true,
  underscored: true
});

module.exports = Pet;
