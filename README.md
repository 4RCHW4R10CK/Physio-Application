# Physiotherapy SOAP & Rehab Application Backend

This repository contains the backend for a physiotherapy application that automatically generates SOAP notes, tailored rehabilitation plans, and billing codes for medical aids in South Africa using OpenAI and Google Workspace APIs.

## Tech Stack
* **Framework:** Python, FastAPI
* **Transcription & AI:** OpenAI Whisper, GPT-4
* **Integration:** Google Docs API, Google Sheets API

## Setup Instructions

### 1. Install Dependencies
Make sure you have Python 3 installed. Then, install the required packages:
```bash
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Open `.env` and configure:
* `OPENAI_API_KEY`: Your OpenAI API key.
* `GOOGLE_APPLICATION_CREDENTIALS`: The path to your Google Service Account JSON file.

*Note: For safety reasons, you must manually provide the API keys/credentials here.*

### 3. Google Service Account Setup
To use the Google integrations (Docs & Sheets):
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google Docs API**, **Google Sheets API**, and **Google Drive API**.
3. Create a **Service Account** and generate a JSON key.
4. Save the JSON key securely and set its absolute path as `GOOGLE_APPLICATION_CREDENTIALS` in your `.env` file.

### 4. Running the Server
Start the local server using Uvicorn:
```bash
python main.py
```
Alternatively:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

You can view the interactive API documentation at: [http://localhost:8000/docs](http://localhost:8000/docs)

### 5. Running Tests
You can run the test suite via pytest:
```bash
PYTHONPATH=. OPENAI_API_KEY="dummy_key" pytest tests/test_main.py
```
