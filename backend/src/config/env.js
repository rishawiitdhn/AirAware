import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  demoMode: process.env.DEMO_MODE === 'true',
  openAqApiKey: process.env.OPENAQ_API_KEY || process.env.AQI_API_KEY || '',
  waqiApiKey: process.env.WAQI_API_KEY || process.env.AQI_API_KEY || '',
  weatherApiKey: process.env.WEATHER_API_KEY || '',
  awsRegion: process.env.AWS_REGION || 'ap-south-1',
  tables: {
    readings: process.env.DYNAMODB_READINGS_TABLE || 'AirAware_AQIReadings',
    locations: process.env.DYNAMODB_LOCATIONS_TABLE || 'AirAware_Locations',
    alerts: process.env.DYNAMODB_ALERTS_TABLE || 'AirAware_UserAlerts',
  },
  snsTopicArn: process.env.SNS_TOPIC_ARN || '',
};
