import os
import shutil
import uuid
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Form
from models.schemas import (
    SOAPRequest, SOAPResponse,
    RehabPlanRequest, RehabPlanResponse,
    BillingRequest, BillingResponse
)
from services import openai_service, google_service

app = FastAPI(title="Physiotherapy SOAP & Rehab App", version="1.0")

@app.post("/api/soap/generate", response_model=SOAPResponse)
async def generate_soap_endpoint(
    text: str | None = Form(None),
    audio_file: UploadFile | None = File(None)
):
    """
    Generates a SOAP note from either text notes or an audio transcription.
    """
    if audio_file:
        # Save file temporarily using a uuid to prevent collisions
        temp_file_path = f"temp_{uuid.uuid4()}_{audio_file.filename}"
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(audio_file.file, buffer)

        try:
            transcription = openai_service.transcribe_audio(temp_file_path)
            content_to_process = transcription
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Audio transcription failed: {e}")
        finally:
            if os.path.exists(temp_file_path):
                os.remove(temp_file_path)
    elif text:
        content_to_process = text
    else:
        raise HTTPException(status_code=400, detail="Must provide either text or an audio file.")

    try:
        soap_note = openai_service.generate_soap_note(content_to_process)
        return SOAPResponse(soap_note=soap_note)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SOAP note generation failed: {e}")

@app.post("/api/rehab-plan/generate", response_model=RehabPlanResponse)
async def generate_rehab_plan_endpoint(request: RehabPlanRequest):
    """
    Generates a tailored rehab plan from a SOAP note and creates a Google Doc.
    """
    try:
        rehab_plan_text = openai_service.generate_rehab_plan(request.soap_note)
        doc_url = google_service.create_rehab_doc(rehab_plan_text)
        return RehabPlanResponse(document_url=doc_url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Rehab plan generation failed: {e}")

@app.post("/api/billing/generate", response_model=BillingResponse)
async def generate_billing_endpoint(request: BillingRequest):
    """
    Generates billing codes from a SOAP note and creates a Google Sheet.
    """
    try:
        billing_codes_text = openai_service.extract_billing_codes(request.soap_note)
        sheet_url = google_service.create_billing_sheet(billing_codes_text)
        return BillingResponse(sheet_url=sheet_url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Billing generation failed: {e}")

# Entry point for running locally
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
