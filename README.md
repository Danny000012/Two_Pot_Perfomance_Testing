# ⚡ iClaims Performance Testing Suite
### K6 · JavaScript · Grafana · Financial Services

> *"Performance is not a feature — it's a foundation."*

---

## 🧭 Overview

This repository contains a K6-based performance testing suite built to validate the **iClaims API** — a financial services claims processing system. The suite simulates real-world end-to-end claim submission workflows under load, covering authentication, data retrieval, validation, document management, and final claim submission.

Test results are streamed in real-time to **Grafana** dashboards for live observability into response times, throughput, and error rates.

---

## 🛠️ Tech Stack

| Tool | Purpose |
|---|---|
| **K6** | Load & performance test execution |
| **JavaScript** | Test script authoring |
| **Grafana** | Real-time metrics visualisation |
| **InfluxDB** | Time-series metrics storage (K6 output) |

---

## 📁 Project Structure

```
📦 iclaims-performance-suite
 ┣ 📂 tests
 ┃ └ 📜 iclaims.test.js              # Main end-to-end claim flow test
 ┣ 📂 functions
 ┃ ┣ 📜 iClaims.js                   # Claims API helper functions
 ┃ ┣ 📜 oracle.js                    # Oracle data source helpers
 ┃ ┣ 📜 authHelper.js                # Token authentication
 ┃ ┣ 📜 validationDocument.js        # Document validation helpers
 ┃ └ 📜 validationPaymentDetails.js  # Payment validation helpers
 ┣ 📂 data
 ┃ ┣ 📜 claimsModel.js               # Claims data model & state
 ┃ ┣ 📜 fullClaim.js                 # Full claim payload structure
 ┃ ┣ 📜 members.json                 # Parameterised member test data
 ┃ └ 📜 pdfData.js                   # Base64 encoded PDF document data
 ┣ 📂 dashboards
 ┃ └ 📜 grafana-dashboard.json       # Importable Grafana dashboard
 └ 📜 README.md
```

---

## 🔄 Test Flow — End-to-End Claim Submission

The main test script simulates a complete claim lifecycle per virtual user:

```
1.  Authenticate          → Get bearer token per member (digitalId)
2.  List Claims           → Verify member claim list (204 expected)
3.  Get / Create Claim    → Retrieve existing claimId or create new claim
4.  Get Person Data       → Fetch claimant personal details
5.  Get Contact Details   → Fetch member contact information
6.  Get Address           → Fetch member address
7.  Get Broker Details    → Fetch associated broker information
8.  Get Member Product    → Retrieve fund/product data from Oracle
9.  Save Person           → Persist person data to claim
10. Save Address          → Persist address to claim
11. Save Broker Details   → Persist broker data to claim
12. Get EE Exit           → Retrieve employee exit details
13. Save EE Exit          → Persist full claim with exit details
14. Get Pot Breakdown     → Validate payment pot breakdown (< 500ms)
15. List Exit Payments    → Retrieve available exit payment options
16. Get / Save Payment    → Fetch and persist payment details
17. Get / Save EE Liens   → Handle existing or new liens
18. Confirm Employee      → Confirm employee details
19. Get Fund Details      → Retrieve transfer fund breakdown
20. Save Transfer Fund    → Persist transfer fund to claim
21. Payment Split Request → Validate payment split (< 500ms)
22. Get / Save Bank       → Fetch and persist bank account details
23. Validate Claim (BNK)  → Run bank validation rules
24. Get Documents         → Check existing claim documents
25. Get Required Docs     → Retrieve required document checklist
26. Add Document          → Upload claim supporting document
27. Submit Claim          → Final claim submission (isSuccess === true)
```

---

## ⚙️ Test Configuration

### Current Configuration (Add Docs & Submission)
```javascript
export const options = {
  vus: 5,
  iterations: 5
}
```

### Load Test Configuration (Gradual Ramp-Up)
```javascript
export const options = {
  stages: [
    { duration: '1m', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '2m', target: 40 },
    { duration: '2m', target: 60 },
    { duration: '2m', target: 80 },
    { duration: '2m', target: 100 },
  ],
};
```
> Toggle between configurations by commenting/uncommenting the relevant `options` block in the test file.

---

## ✅ Key Assertions & Thresholds

| Step | Assertion |
|---|---|
| List Claims | Status 204 |
| Get Claim ID | Status 200, claimId > 0 |
| Get Person | Status 200/204, claimId & id defined |
| Get Pot Breakdown | Status 200, response time < 500ms |
| Payment Split | Status 200, response time < 500ms |
| Validate Claim (BNK) | Status 200 |
| Submit Claim | Status 200, `isSuccess === true` |

---

## 🧪 Data Strategy

Tests use **parameterised member data** loaded via K6's `SharedArray` for efficient memory usage across VUs:

```javascript
const data = new SharedArray('Members and Ids', function () {
  return JSON.parse(open('../data/members.json'));
});

// Each VU gets its own member record
const member = data[__VU - 1];
```

Each member record contains:

| Field | Description |
|---|---|
| `CaseMemberKey` | Unique member case key |
| `DigitalID` | Used for token authentication |
| `IDNumber` | Member ID number |
| `Name` / `Surname` | Member identity |
| `DOB` | Date of birth |

---

## 🚀 Running Tests

### Prerequisites
- [K6](https://k6.io/docs/getting-started/installation/) installed
- Valid `members.json` test data in `/data`
- Auth endpoint accessible

### Run Locally
```bash
k6 run tests/iclaims.test.js
```

### Run with Grafana Output
```bash
k6 run --out influxdb=http://localhost:8086/k6 tests/iclaims.test.js
```

### Run with Environment Variables
```bash
k6 run -e BASE_URL=https://api.staging.example.com tests/iclaims.test.js
```

---

## 📊 Grafana Dashboard

The included dashboard provides real-time visibility into:

- **Request Rate** — Requests per second across all claim steps
- **Response Time** — p50, p90, p95, p99 latency percentiles
- **Error Rate** — Failed checks and HTTP error percentage
- **Virtual Users** — Active VU count over test duration
- **Step-level Metrics** — Individual API call performance

### Import Dashboard
1. Open Grafana → **Dashboards → Import**
2. Upload `dashboards/grafana-dashboard.json`
3. Select your **InfluxDB** data source
4. Click **Import**

---

## 🏦 Context

This suite was built to performance test the **iClaims** platform — a regulated financial services application handling employee exit claims processing. The system integrates with Oracle data sources, external validation services, and document management systems.

Key goals:
- Validate end-to-end claim submission under concurrent load
- Identify slow API steps before production releases
- Ensure critical paths (payment split, pot breakdown) stay under **500ms**
- Support release confidence across high-stakes financial workflows

---

## 👤 Author

**Danny Selowa**
Senior QA Automation Engineer
[Odd Rhymes (PTY) Ltd](https://oddrhymes.com) · [hello@oddrhymes.com](mailto:hello@oddrhymes.com)

---

*Built with precision. Tested under pressure.*
