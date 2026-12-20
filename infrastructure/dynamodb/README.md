# DynamoDB Table Setup Guide

When deploying with `infrastructure/template.yaml` via AWS SAM, all three DynamoDB tables are provisioned automatically with `PAY_PER_REQUEST` billing.

If creating tables manually via AWS CLI:

## 1. AirAware_AQIReadings
```bash
aws dynamodb create-table \
  --table-name AirAware_AQIReadings \
  --attribute-definitions \
    AttributeName=readingId,AttributeType=S \
    AttributeName=cityId,AttributeType=S \
    AttributeName=timestamp,AttributeType=S \
  --key-schema AttributeName=readingId,KeyType=HASH \
  --global-secondary-indexes '[{"IndexName":"CityTimestampIndex","KeySchema":[{"AttributeName":"cityId","KeyType":"HASH"},{"AttributeName":"timestamp","KeyType":"RANGE"}],"Projection":{"ProjectionType":"ALL"}}]' \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

## 2. AirAware_Locations
```bash
aws dynamodb create-table \
  --table-name AirAware_Locations \
  --attribute-definitions AttributeName=locationId,AttributeType=S \
  --key-schema AttributeName=locationId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

## 3. AirAware_UserAlerts
```bash
aws dynamodb create-table \
  --table-name AirAware_UserAlerts \
  --attribute-definitions AttributeName=alertId,AttributeType=S \
  --key-schema AttributeName=alertId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```
