const { Sequelize, DataTypes } = require('sequelize');
const dbUrl = process.env.DATABASE_URL || 'sqlite://./database.sqlite';
let sequelize;
if (dbUrl.startsWith('postgres')) {
  sequelize = new Sequelize(dbUrl, { dialect: 'postgres', logging: false });
} else {
  sequelize = new Sequelize({ dialect: 'sqlite', storage: './database.sqlite', logging: false });
}

const User = sequelize.define('User', { name: DataTypes.STRING, email: DataTypes.STRING, phone: DataTypes.STRING });

const Parcel = sequelize.define('Parcel', {
  tracking_code: { type: DataTypes.STRING, unique: true },
  sender_address: DataTypes.TEXT,
  receiver_name: DataTypes.STRING,
  receiver_address: DataTypes.TEXT,
  status: DataTypes.STRING,
  current_city: DataTypes.STRING,
  route: DataTypes.TEXT, // JSON string of planned route [{city, notes}, ...]
  expected_delivery: DataTypes.DATE,
  weight: DataTypes.DECIMAL
});

const TrackingEvent = sequelize.define('TrackingEvent', {
  status: DataTypes.STRING,
  description: DataTypes.TEXT,
  city: DataTypes.STRING,
  event_time: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

User.hasMany(Parcel, { foreignKey: 'userId' });
Parcel.belongsTo(User, { foreignKey: 'userId' });
Parcel.hasMany(TrackingEvent, { foreignKey: 'parcelId', as: 'TrackingEvents' });
TrackingEvent.belongsTo(Parcel, { foreignKey: 'parcelId' });

module.exports = { sequelize, User, Parcel, TrackingEvent };
