from fastapi.testclient import TestClient
from unittest.mock import patch
from main import app

client = TestClient(app)

@patch("services.openai_service.generate_soap_note")
def test_generate_soap_endpoint_with_text(mock_generate_soap):
    mock_generate_soap.return_value = "Mocked SOAP Note"

    response = client.post("/api/soap/generate", data={"text": "Patient complains of knee pain"})
    assert response.status_code == 200
    assert response.json() == {"soap_note": "Mocked SOAP Note"}
    mock_generate_soap.assert_called_once_with("Patient complains of knee pain")

@patch("services.openai_service.generate_rehab_plan")
@patch("services.google_service.create_rehab_doc")
def test_generate_rehab_plan_endpoint(mock_create_doc, mock_generate_rehab):
    mock_generate_rehab.return_value = "Mocked Rehab Plan"
    mock_create_doc.return_value = "https://docs.google.com/document/d/mocked/edit"

    response = client.post(
        "/api/rehab-plan/generate",
        json={"soap_note": "Patient has knee pain. Needs strengthening."}
    )
    assert response.status_code == 200
    assert response.json() == {"document_url": "https://docs.google.com/document/d/mocked/edit"}
    mock_generate_rehab.assert_called_once_with("Patient has knee pain. Needs strengthening.")
    mock_create_doc.assert_called_once_with("Mocked Rehab Plan")

@patch("services.openai_service.extract_billing_codes")
@patch("services.google_service.create_billing_sheet")
def test_generate_billing_endpoint(mock_create_sheet, mock_extract_billing):
    mock_extract_billing.return_value = "Mocked Billing Codes: 001"
    mock_create_sheet.return_value = "https://docs.google.com/spreadsheets/d/mocked/edit"

    response = client.post(
        "/api/billing/generate",
        json={"soap_note": "Patient has knee pain. Needs strengthening."}
    )
    assert response.status_code == 200
    assert response.json() == {"sheet_url": "https://docs.google.com/spreadsheets/d/mocked/edit"}
    mock_extract_billing.assert_called_once_with("Patient has knee pain. Needs strengthening.")
    mock_create_sheet.assert_called_once_with("Mocked Billing Codes: 001")
