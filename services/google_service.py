import os
from google.oauth2 import service_account
from googleapiclient.discovery import build
from dotenv import load_dotenv

load_dotenv()

SCOPES = [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive'
]

def get_credentials():
    """
    Returns the Google Service Account credentials if the path is set in the environment.
    """
    creds_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    if not creds_path or not os.path.exists(creds_path):
        # We allow a bypass or warning here for MVP so it doesn't hard crash if not configured,
        # but in production, we should raise an exception.
        print("Warning: GOOGLE_APPLICATION_CREDENTIALS is not set or file does not exist.")
        return None

    creds = service_account.Credentials.from_service_account_file(
        creds_path, scopes=SCOPES)
    return creds

def create_rehab_doc(rehab_plan: str) -> str:
    """
    Creates a new Google Doc, inserts the rehab plan, and returns the document URL.
    """
    creds = get_credentials()
    if not creds:
        return "https://docs.google.com/document/d/placeholder_id/edit (Setup Google Credentials)"

    docs_service = build('docs', 'v1', credentials=creds)
    drive_service = build('drive', 'v3', credentials=creds)

    # Create empty document
    doc = docs_service.documents().create(body={"title": "Tailored Rehab Plan"}).execute()
    document_id = doc.get('documentId')

    # Insert text into the document
    requests = [
        {
            'insertText': {
                'location': {
                    'index': 1,
                },
                'text': rehab_plan
            }
        }
    ]
    docs_service.documents().batchUpdate(documentId=document_id, body={'requests': requests}).execute()

    # (Optional) Make document accessible via link to anyone with the link
    # For privacy, you might want to skip this or share with a specific email
    try:
        drive_service.permissions().create(
            fileId=document_id,
            body={'type': 'anyone', 'role': 'writer'},
            fields='id',
        ).execute()
    except Exception as e:
        print(f"Could not update document permissions: {e}")

    return f"https://docs.google.com/document/d/{document_id}/edit"


def create_billing_sheet(billing_codes: str) -> str:
    """
    Creates a new Google Sheet, inserts the billing codes, and returns the sheet URL.
    """
    creds = get_credentials()
    if not creds:
        return "https://docs.google.com/spreadsheets/d/placeholder_id/edit (Setup Google Credentials)"

    sheets_service = build('sheets', 'v4', credentials=creds)
    drive_service = build('drive', 'v3', credentials=creds)

    # Create empty sheet
    spreadsheet = {
        'properties': {
            'title': 'Physiotherapy Billing Form'
        }
    }
    sheet = sheets_service.spreadsheets().create(body=spreadsheet, fields='spreadsheetId').execute()
    spreadsheet_id = sheet.get('spreadsheetId')

    # We can do a simplistic update: placing the GPT output string into cell A1.
    # In a real app, we might parse the output and insert row by row.
    values = [
        ["Generated Billing Codes / Form Data"],
        [billing_codes]
    ]
    body = {
        'values': values
    }

    sheets_service.spreadsheets().values().update(
        spreadsheetId=spreadsheet_id,
        range="A1:A2",
        valueInputOption="RAW",
        body=body
    ).execute()

    # (Optional) Make sheet accessible
    try:
        drive_service.permissions().create(
            fileId=spreadsheet_id,
            body={'type': 'anyone', 'role': 'writer'},
            fields='id',
        ).execute()
    except Exception as e:
        print(f"Could not update sheet permissions: {e}")

    return f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/edit"
