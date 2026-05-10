# Line-webhook-data-pipeline
An event-driven data pipeline that processes LINE webhook events and stores structured data into Google Sheets.

## Overview
This system receives webhook events from LINE Messaging API, filters relevant message events, parses unstructured text data, and stores both raw and structured data to Google Sheets.
The goal is to transform unstructured chat messages into structured, analysis-ready data.

LINE Webhook → Raw Layer → Staging Layer → Mart Layer

## Architecture
LINE Messaging API
↓
Webhook (Google Apps Script: doPost)
↓
Event Filtering (message only)
↓
Parsing Layer (regex extraction)
↓
Raw Layer (original text)
↓
Staging Layer (structured fields)
↓
Mart Layer (normalized data)

### 1. Event Ingestion
- Receives webhook events from LINE Messaging API
- Filters only `message` events
- Ignores `follow`, `join`, `postback` events

### 2. Data Layers

#### Raw Layer
- Stores original incoming message text
- Used for debugging and traceability

#### Staging Layer
- Stores parsed structured fields:
  - company
  - stage
  - date
  - link

#### Mart Layer
- Stores cleaned and normalized data
- Used for analysis and sorting:
  - formatted date
  - normalized company name
 
  ----

## Tech Stack
- Google Apps Script
- LINE Messaging API Webhook
- Google Sheets (as a lightweight database)
- JavaScript (ES6)

Data Flow

### 1. Ingestion
Receives webhook events from LINE Messaging API.

Only `message` events are processed; other event types, such as `follow`, `join`, and `postback`, are ignored.

---

### 2. Raw Layer
Stores original incoming text for traceability.

Example:
株式会社○○さま 1次面接
・4/26(月)19:30-
https://meet/xxx

### 3. Parsing Layer
Extracts structured fields using regular expressions:

- Company name
- Interview stage
- Date & time
- Meeting link

---

### 4. Staging Layer
Stores intermediate parsed data without normalization.

---

### 5. Mart Layer
Stores cleaned and normalized data for analysis:

- Formatted date (`YYYY/MM/DD HH:MM`)
- Cleaned company name
- Standardized interview stage
- Status (予定 / 完了)

---

## Example Input
株式会社○○さま 1次面接
・4/26(月)19:30-
https://meet/xxx

## Example Output (Mart Table)

| date | company | stage | status | link |
|------|--------|-------|--------|------|
| 04/26 19:30 | ○○ | 1次面接 | 予定 | https://meet/xxx |

---

## Key Features

### ✔ Event Filtering
Processes only valid `message` events from the LINE webhook to ensure system stability.

### ✔ Data Normalization
Converts unstructured Japanese text into structured and consistent formats.

### ✔ Multi-layer Data Design
- Raw layer for traceability
- Staging layer for intermediate parsing
- Mart layer for analytics-ready data

### ✔ Error Handling
All errors are logged into a dedicated sheet with a stack trace for debugging.

---

## Core Functions
- `doPost(e)`  
  Main webhook handler

- `parseMessage(text)`  
  Extracts structured data using regex

- `normalizeJPDate()`  
  Converts Japanese date format into a standardized format

- `normalizeStage()`  
  Standardizes interview stages

- `getStatus()`  
  Determines whether an interview is upcoming or completed

---

## Design Philosophy
- Keep raw data for traceability
- Separate parsing and analytics layers
- Ensure system robustness via event filtering
- Minimize infrastructure complexity (serverless approach)

---

## Future Improvements

- Migrate storage from Google Sheets to Notion
- Add a deduplication mechanism
- Auto-update to calendar

---

## Author

Personal project for learning event-driven architecture and building lightweight data pipelines using serverless tools.
