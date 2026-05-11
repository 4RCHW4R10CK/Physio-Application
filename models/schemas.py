from pydantic import BaseModel
from typing import Optional

class SOAPRequest(BaseModel):
    # Depending on how the user sends data. It could be text if not audio.
    text: Optional[str] = None

class SOAPResponse(BaseModel):
    soap_note: str

class RehabPlanRequest(BaseModel):
    soap_note: str

class RehabPlanResponse(BaseModel):
    document_url: str

class BillingRequest(BaseModel):
    soap_note: str

class BillingResponse(BaseModel):
    sheet_url: str
