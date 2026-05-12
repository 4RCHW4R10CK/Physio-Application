from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from typing import Optional
import os

from services.openai_service import generate_soap_note, transcribe_audio, generate_rehab_plan, extract_billing_codes
from services.google_service import create_google_doc, append_to_google_sheet

app = FastAPI(title="Physiotherapy App")

@app.post("/generate_soap")
async def generate_soap_endpoint(
    text: Optional[str] = Form(None),
    audio: Optional[UploadFile] = File(None)
):
    if not text and not audio:
        raise HTTPException(status_code=400, detail="Must provide either text or audio")

    input_text = text
    if audio:
        # Transcribe audio using OpenAI Whisper
        audio_content = await audio.read()
        # In a real app we might need to save it to a temp file and pass the file object
        # but for simplicity, we mock or handle accordingly.
        # Whisper requires a file-like object with a filename.
        import tempfile
        with tempfile.NamedTemporaryFile(delete=False, suffix=".m4a") as temp_audio:
            temp_audio.write(audio_content)
            temp_audio_path = temp_audio.name

        with open(temp_audio_path, "rb") as f:
            input_text = await transcribe_audio(f)

        os.remove(temp_audio_path)

    # Generate the SOAP note from the text
    soap_note = await generate_soap_note(input_text)
    return {"soap_note": soap_note}

@app.post("/generate_rehab_plan")
async def generate_rehab_plan_endpoint(soap_note: str = Form(...)):
    if not soap_note:
        raise HTTPException(status_code=400, detail="Must provide a SOAP note")

    # Generate the rehab plan text
    rehab_plan_text = await generate_rehab_plan(soap_note)

    # Create a Google Doc with the rehab plan
    doc_url = create_google_doc("Patient Rehab Plan", rehab_plan_text)

    return {
        "rehab_plan": rehab_plan_text,
        "google_doc_url": doc_url
    }

@app.post("/generate_billing")
async def generate_billing_endpoint(
    soap_note: str = Form(...),
    spreadsheet_id: str = Form(default="dummy_spreadsheet_id")
):
    if not soap_note:
        raise HTTPException(status_code=400, detail="Must provide a SOAP note")

    # Extract billing codes
    billing_info = await extract_billing_codes(soap_note)

    # Prepare values to append to the sheet
    # We will assume a simple structure: [ICD-10, Tariff Codes, Description, Fee]
    # Handle the fact that these could be lists or strings
    icd_10 = billing_info.get("icd_10", "")
    if isinstance(icd_10, list):
        icd_10 = ", ".join(icd_10)

    tariff_codes = billing_info.get("tariff_codes", "")
    if isinstance(tariff_codes, list):
        tariff_codes = ", ".join(tariff_codes)

    description = billing_info.get("description", "")
    fee = billing_info.get("fee", "")

    values = [icd_10, tariff_codes, description, str(fee)]

    # Append to Google Sheet
    sheet_url = append_to_google_sheet(spreadsheet_id, "Sheet1!A:D", values)

    return {
        "billing_info": billing_info,
        "google_sheet_url": sheet_url
    }
