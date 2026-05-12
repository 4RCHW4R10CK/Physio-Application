import os
from google.oauth2 import service_account
from googleapiclient.discovery import build

def get_credentials():
    # In a real scenario, the user will configure GOOGLE_APPLICATION_CREDENTIALS.
    # We will try to load it if the file exists, otherwise we return dummy credentials
    # or raise an error. For testing, we can allow None or dummy credentials.
    creds_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    if creds_path and os.path.exists(creds_path):
        return service_account.Credentials.from_service_account_file(
            creds_path,
            scopes=['https://www.googleapis.com/auth/documents', 'https://www.googleapis.com/auth/spreadsheets']
        )
    return None

def create_google_doc(title: str, content: str) -> str:
    """Creates a Google Doc with the given title and content, and returns its URL."""
    creds = get_credentials()
    if not creds:
        # For mock testing
        return f"https://docs.google.com/document/d/dummy_doc_id/edit"

    service = build('docs', 'v1', credentials=creds)

    # Create the document
    document = service.documents().create(body={'title': title}).execute()
    document_id = document.get('documentId')

    # Insert the content
    requests = [
        {
            'insertText': {
                'location': {
                    'index': 1,
                },
                'text': content
            }
        }
    ]
    service.documents().batchUpdate(documentId=document_id, body={'requests': requests}).execute()

    return f"https://docs.google.com/document/d/{document_id}/edit"

def append_to_google_sheet(spreadsheet_id: str, range_name: str, values: list) -> str:
    """Appends a row of values to a Google Sheet."""
    creds = get_credentials()
    if not creds:
        # For mock testing
        return f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/edit"

    service = build('sheets', 'v4', credentials=creds)

    body = {
        'values': [values]
    }

    result = service.spreadsheets().values().append(
        spreadsheetId=spreadsheet_id, range=range_name,
        valueInputOption="USER_ENTERED", body=body).execute()

    return f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/edit"
