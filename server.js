import express from 'express';
import { context, trace, SpanStatusCode } from '@opentelemetry/api';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import resources from '@opentelemetry/resources';
import * as winston from 'winston';

const app = express();
const port = process.env.PORT || 3001;

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const traceId = meta.trace_id || meta.traceId || 'n/a';
      const spanId = meta.span_id || meta.spanId || 'n/a';
      return `${timestamp} ${level.toUpperCase()} ${message} trace_id=${traceId} span_id=${spanId}`;
    })
  ),
  transports: [new winston.transports.Console({ handleExceptions: true })]
});

const sdk = new NodeSDK({
  resource: new resources.Resource({
    attributes: {
      'service.name': 'otel-qa-service',
      'service.version': '1.0.0',
      'deployment.environment': 'dev'
    }
  }),
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || 'http://127.0.0.1:4318/v1/traces'
  }),
  metricReader: new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter({
      url: process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT || 'http://127.0.0.1:4318/v1/metrics'
    }),
    exportIntervalMillis: 5000
  }),
  logRecordProcessor: new BatchLogRecordProcessor(new OTLPLogExporter({
    url: process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT || 'http://127.0.0.1:4318/v1/logs'
  })),
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/orders', (req, res) => {
  const tracer = trace.getTracer('orders-handler');
  const span = tracer.startSpan('orders.request');
  const activeContext = trace.setSpan(context.active(), span);

  const orders = [
    { id: 1, item: 'widget', amount: 10 },
    { id: 2, item: 'gadget', amount: 25 }
  ];

  if (req.query.fail === 'true') {
    const errorMessage = 'simulated order failure';
    logger.error(errorMessage, { trace_id: trace.getSpanContext(activeContext)?.traceId, span_id: trace.getSpanContext(activeContext)?.spanId });
    span.setStatus({ code: SpanStatusCode.ERROR, message: errorMessage });
    span.recordException(new Error(errorMessage));
    res.status(500).json({ error: errorMessage });
  } else {
    logger.info('orders served', { trace_id: trace.getSpanContext(activeContext)?.traceId, span_id: trace.getSpanContext(activeContext)?.spanId });
    res.json(orders);
  }

  span.end();
});

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.listen(port, () => {
  console.log(`service listening on port ${port}`);
  logger.info(`OpenTelemetry service started on port ${port}`);
});
