const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PetStage = sequelize.define('PetStage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pet_id: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: 'pets',
      key: 'id'
    }
  },
  stage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 10
    },
    comment: '阶段 1-10'
  },
  type: {
    type: DataTypes.ENUM('image', '3d'),
    allowNull: false,
    comment: '资源类型：图片或3D模型'
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    comment: '资源路径或URL'
  },
  file_name: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: '原始文件名'
  }
}, {
  tableName: 'pet_stages',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['pet_id', 'stage']
    }
  ]
});

module.exports = PetStage;
