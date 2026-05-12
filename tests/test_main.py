import pytest
from fastapi.testclient import TestClient
import io

from main import app

client = TestClient(app)

@pytest.fixture
def mock_openai(mocker):
    # Mock generate_soap_note
    mocker.patch(
        "main.generate_soap_note",
        return_value="Mocked SOAP Note"
    )
    # Mock transcribe_audio
    mocker.patch(
        "main.transcribe_audio",
        return_value="Mocked transcribed text"
    )
    # Mock generate_rehab_plan
    mocker.patch(
        "main.generate_rehab_plan",
        return_value="Mocked Rehab Plan"
    )
    # Mock extract_billing_codes
    mocker.patch(
        "main.extract_billing_codes",
        return_value={"icd_10": "M54.5", "tariff_codes": "72401", "description": "Low back pain", "fee": "R500"}
    )

@pytest.fixture
def mock_google(mocker):
    # Mock create_google_doc
    mocker.patch(
        "main.create_google_doc",
        return_value="https://docs.google.com/document/d/mocked_doc_id/edit"
    )
    # Mock append_to_google_sheet
    mocker.patch(
        "main.append_to_google_sheet",
        return_value="https://docs.google.com/spreadsheets/d/mocked_sheet_id/edit"
    )

def test_generate_soap_text(mock_openai):
    response = client.post(
        "/generate_soap",
        data={"text": "Patient complains of lower back pain."}
    )
    assert response.status_code == 200
    assert response.json() == {"soap_note": "Mocked SOAP Note"}

def test_generate_soap_audio(mock_openai):
    # Create a dummy file
    audio_file = io.BytesIO(b"dummy audio content")
    audio_file.name = "test.m4a"

    response = client.post(
        "/generate_soap",
        files={"audio": ("test.m4a", audio_file, "audio/mp4")}
    )
    assert response.status_code == 200
    assert response.json() == {"soap_note": "Mocked SOAP Note"}

def test_generate_rehab_plan(mock_openai, mock_google):
    response = client.post(
        "/generate_rehab_plan",
        data={"soap_note": "Mocked SOAP Note"}
    )
    assert response.status_code == 200
    json_resp = response.json()
    assert json_resp["rehab_plan"] == "Mocked Rehab Plan"
    assert "mocked_doc_id" in json_resp["google_doc_url"]

def test_generate_billing(mock_openai, mock_google):
    response = client.post(
        "/generate_billing",
        data={"soap_note": "Mocked SOAP Note", "spreadsheet_id": "mock_sheet"}
    )
    assert response.status_code == 200
    json_resp = response.json()
    assert json_resp["billing_info"]["icd_10"] == "M54.5"
    assert "mocked_sheet_id" in json_resp["google_sheet_url"]
