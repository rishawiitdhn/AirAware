import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { config } from '../config/env.js';

let snsClient = null;
if (config.snsTopicArn && process.env.AWS_ACCESS_KEY_ID) {
  snsClient = new SNSClient({ region: config.awsRegion });
}

export const snsService = {
  isConfigured: () => Boolean(snsClient && config.snsTopicArn),

  async publishAqiAlert({ locationId, aqi, threshold }) {
    if (!this.isConfigured()) {
      return {
        delivered: false,
        channel: 'in-app',
        message: 'SNS is not configured; using in-app notification.',
      };
    }

    const res = await snsClient.send(
      new PublishCommand({
        TopicArn: config.snsTopicArn,
        Subject: `AirAware AQI Alert: ${locationId}`,
        Message: `AirAware Alert: Monitoring station for ${locationId} reported AQI ${aqi}, exceeding your threshold of ${threshold}.`,
      })
    );

    return {
      delivered: true,
      channel: 'aws-sns',
      messageId: res.MessageId,
    };
  },
};
