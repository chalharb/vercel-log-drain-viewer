# Vercel Log Drain Viewer

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fchalharb%2Fvercel-log-drain-viewer&env=DRAIN_TOKEN&project-name=vercel-log-drain-viewer&repository-name=vercel-log-drain-viewer&demo-title=Vercel%20Log%20Drain%20Viewer&demo-description=A%20real%20time%20tool%20to%20monitor%20Log%20Drains%20from%20Vercel&demo-url=https%3A%2F%2Fvercel-log-drain-viewer.vercel.app&demo-image=https%3A%2F%2Fvercel-log-drain-viewer.vercel.app%2Fdemo.png&skippable-integrations=1)

A real-time viewer for Vercel Log Drains. Receive and display logs, traces, web analytics, and speed insights from your Vercel deployments via Server-Sent Events (SSE).

![App Demo](./public/demo.png)

## Features

- **Real-time streaming** - Events appear instantly via SSE
- **Multiple drain types** - Logs, traces, web analytics, and speed insights
- **Format support** - JSON, NDJSON, and Protobuf (for traces)
- **Filtering** - Filter by event type, search across all data
- **Sorting** - View newest or oldest first
- **Collapsible entries** - Clean UI with expandable details

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Production

```bash
npm run build
npm start
```

## API Endpoints

| Endpoint                          | Formats        | Description            |
| --------------------------------- | -------------- | ---------------------- |
| `POST /api/drains/logs`           | JSON, NDJSON   | Build and runtime logs |
| `POST /api/drains/traces`         | JSON, Protobuf | OpenTelemetry traces   |
| `POST /api/drains/analytics`      | JSON, NDJSON   | Web analytics events   |
| `POST /api/drains/speed-insights` | JSON, NDJSON   | Speed insights metrics |
| `GET /api/sse`                    | SSE            | Real-time event stream |

## Authentication

In production, requests are authenticated using a custom token header.

1. Set the `DRAIN_TOKEN` environment variable:

   ```bash
   DRAIN_TOKEN=your-secret-token-here
   ```

2. Include the token in requests:
   ```bash
   curl -X POST http://localhost:3000/api/drains/logs \
     -H "Content-Type: application/json" \
     -H "x-drain-token: your-secret-token" \
     -d @data.json
   ```

In development mode (`NODE_ENV=development`), authentication is automatically skipped.

## Deployment to Vercel

After deployment, configure your Vercel projects to send log data by adding Log Drains that point to the appropriate API endpoints. Include the custom header `x-drain-token` with your token value for authentication.

> [!IMPORTANT]
> To use Log Drains in Vercel you must have a Pro or Enterprise Subscription.

## Local Testing

### Using the Postman Collection

A Postman collection is included at `lib/examples/postman.json` with pre-configured requests for testing.

1. Import the collection into Postman
2. Set the `url` variable to `http://localhost:3000`
3. Run any of the example requests

The collection includes:

- **Logs Drain Events** - JSON and NDJSON
- **Web Analytics Drains Events** - JSON and NDJSON
- **Speed Insights Drain Events** - JSON and NDJSON
- **Trace Drain Events** - JSON and PROTOBUF

### Using cURL

Test with the example JSON files in `lib/examples/json/`:

```bash
# Logs
curl -X POST http://localhost:3000/api/drains/logs \
  -H "Content-Type: application/json" \
  -d @lib/examples/json/logs.json

# Traces (JSON)
curl -X POST http://localhost:3000/api/drains/traces \
  -H "Content-Type: application/json" \
  -d @lib/examples/json/traces.json

# Traces (Protobuf)
curl -X POST http://localhost:3000/api/drains/traces \
  -H "Content-Type: application/x-protobuf" \
  --data-binary @lib/examples/proto/traces.bin

# Web Analytics
curl -X POST http://localhost:3000/api/drains/analytics \
  -H "Content-Type: application/json" \
  -d @lib/examples/json/web-analytics.json

# Speed Insights
curl -X POST http://localhost:3000/api/drains/speed-insights \
  -H "Content-Type: application/json" \
  -d @lib/examples/json/speed-insights.json
```

Test NDJSON format:

```bash
curl -X POST http://localhost:3000/api/drains/logs \
  -H "Content-Type: application/x-ndjson" \
  -d @lib/examples/ndjson/logs.ndjson
```

### Watching the SSE Stream

Open a separate terminal to watch events as they arrive:

```bash
curl -N http://localhost:3000/api/sse
```

## Project Structure

```
app/
  api/
    drains/          # Drain endpoints (logs, traces, analytics, speed-insights)
    sse/             # SSE streaming endpoint
  page.tsx           # Main dashboard UI
components/
  drains/            # Event display components
  ui/                # Reusable UI components
lib/
  api/               # Event bus, drain handler, auth
  examples/          # Test data (JSON, NDJSON, Protobuf, Postman)
  types/             # Zod schemas for each drain type
```

## Environment Variables

| Variable      | Required   | Description                             |
| ------------- | ---------- | --------------------------------------- |
| `DRAIN_TOKEN` | Production | Authentication token for drain requests |

See `.env.example` for reference.
