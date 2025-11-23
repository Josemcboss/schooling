const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Parent = sequelize.define('Parent', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    childrenCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'children_count'
    }
  }, {
    tableName: 'parents',
    timestamps: true
  });

  Parent.associate = (models) => {
    Parent.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    Parent.hasMany(models.Student, { foreignKey: 'parentId', as: 'children' });
  };

  return Parent;
};
