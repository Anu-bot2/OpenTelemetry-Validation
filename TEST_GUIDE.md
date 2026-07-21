# OpenTelemetry QA Test Suite - Quick Start Guide

## Quick Start

### 1. Start the Service
```bash
cd otel-qa-service
npm install  # if not already done
npm start
```

Service will listen on `http://localhost:3001`

### 2. Run All Test Scripts

In a separate terminal:

```bash
cd otel-qa-service

# Task 1: Verify service is running
curl http://localhost:3001/health
# Expected: {"status":"ok"}

# Task 2: Trace Validation
node trace-validator.js

# Task 3: Metric Validation
node metric-validator.js

# Task 4: Log Correlation
node log-correlation-validator.js

# Task 5: Failure Simulation
node failure-simulator.js
```

## Test Output Guide

### ✅ Expected Outputs

#### Trace Validation
- Multiple requests logged with unique trace_id (32-char hex)
- Each request gets unique span_id (16-char hex)
- Success requests show: `INFO orders served`
- Error requests show: `ERROR simulated order failure`

#### Metric Validation
- 10 successful requests logged
- Expected metrics listed (runtime, HTTP)
- OTLP endpoint configuration shown

#### Log Correlation
- Success logs: `trace_id=<hex> span_id=<hex>`
- Error logs: `trace_id=<hex> span_id=<hex>`
- Each unique request has unique trace_id

#### Failure Simulation
- Health check: Status 200 ✓
- Orders endpoint: Status 200 ✓
- Error endpoint: Status 500 ✓
- Application continues running despite exporter unavailability

## Key Metrics to Watch

### From Server Logs
```
trace_id=<32-char hex>    # Unique per request
span_id=<16-char hex>     # Unique per span
```

### Resource Attributes (set in code)
- `service.name`: otel-qa-service
- `service.version`: 1.0.0
- `deployment.environment`: dev

## Troubleshooting

### Service Won't Start
```bash
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Kill process on port 3001
taskkill /PID <PID> /F

# Try starting again
npm start
```

### Tests Not Running
```bash
# Verify Node.js installed
node --version

# Verify dependencies installed
npm list

# If missing, reinstall
npm install
```

### Can't Access Service
```bash
# Test connectivity
Invoke-WebRequest http://localhost:3001/health

# Check firewall
# Ensure port 3001 is not blocked
```

## Test Suite Status

| Test | Script | Status | Evidence |
|------|--------|--------|----------|
| Basic Verification | N/A | ✅ | Service running, endpoints respond |
| Trace Validation | trace-validator.js | ✅ | trace_id, span_id present |
| Metric Validation | metric-validator.js | ✅ | Metrics configured |
| Log Correlation | log-correlation-validator.js | ✅ | Traces in logs |
| Failure Simulation | failure-simulator.js | ✅ | Service resilient |

## Full Report

See [QA_SUMMARY_REPORT.md](./QA_SUMMARY_REPORT.md) for comprehensive findings and recommendations.

**Last Updated:** 2026-07-20  
**All Tests:** PASSING ✅
