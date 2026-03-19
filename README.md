# AWS AI Chatbox

A serverless AI chat application with a static web frontend and a Lambda-powered backend that calls the Hugging Face Inference API.

## Project Overview

This project contains:
- `backend/lambda/index.js`: AWS Lambda handler for chat requests
- `frontend/index.html`: Simple chat UI
- `frontend/config.js`: API endpoint configuration for frontend requests
- `frontend/script.js`: Frontend logic for sending and receiving messages
- `frontend/styles.css`: Minimal, clean styling
- `mock-server/server.mjs`: Local mock API for frontend testing without AWS

The frontend sends a user message to your API endpoint, which invokes Lambda. Lambda forwards the message to Hugging Face and returns an AI reply.

The UI also shows a small environment status line indicating whether it is using **Local Mock** or **Deployed API**, including the active endpoint URL.

## Architecture Summary

- **S3** hosts the static frontend files (`index.html`, `script.js`, `styles.css`)
- **CloudFront** serves the frontend globally with caching
- **API Gateway** exposes an HTTPS endpoint for chat requests
- **AWS Lambda** processes requests and calls Hugging Face Inference API

Flow:
1. User opens frontend in browser (from CloudFront/S3)
2. Frontend sends `POST` request with `{ "message": "..." }` to API Gateway
3. API Gateway invokes Lambda
4. Lambda calls Hugging Face Inference API using `HF_API_KEY`
5. Lambda returns `{ "reply": "..." }` to frontend

## Deployment Instructions

1. Create a Lambda function using the code in `backend/lambda/index.js`.
2. Configure an API Gateway route that forwards `POST` requests to that Lambda.
3. Add environment variable `HF_API_KEY` to the Lambda configuration.
4. Host the `frontend/` files as a static website (typically via S3 + CloudFront).
5. Ensure CORS is enabled on your API route so the frontend can call it from the browser.

## Set API Gateway URL in Frontend

Open `frontend/config.js` and set:

```js
export const USE_LOCAL_MOCK = false;
export const API_GATEWAY_URL = "https://YOUR_API_GATEWAY_URL_HERE";
```

with your real deployed API Gateway endpoint URL.

## Local Frontend Testing (Without AWS)

You can test the frontend against a local mock API that returns a simulated AI reply.

1. Start the mock server:

```bash
node mock-server/server.mjs
```

2. In `frontend/config.js`, set:

```js
export const USE_LOCAL_MOCK = true;
```

The frontend will automatically use `LOCAL_MOCK_URL` (`http://localhost:8787/chat`) when `USE_LOCAL_MOCK` is enabled.

3. Open `frontend/index.html` in your browser and send a message.

The mock server uses the same request/response shape as the Lambda API:
- Request: `{ "message": "..." }`
- Response: `{ "reply": "..." }`

## Set Hugging Face API Key in Lambda

In your Lambda environment configuration, set:

- Key: `HF_API_KEY`
- Value: your Hugging Face access token

The handler reads this value at runtime using `process.env.HF_API_KEY`.

## API Contract

### Request

`POST` JSON body:

```json
{ "message": "Hello AI" }
```

### Success Response

```json
{ "reply": "...AI response..." }
```

### Error Response

```json
{ "error": "...error details..." }
```
