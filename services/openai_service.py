import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

# Instantiate the client
# It will automatically use the OPENAI_API_KEY environment variable if present.
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def transcribe_audio(file_path: str) -> str:
    """
    Transcribes an audio file using OpenAI's Whisper model.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found at path: {file_path}")

    with open(file_path, "rb") as audio_file:
        transcription = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
    return transcription.text

def generate_soap_note(transcription: str) -> str:
    """
    Generates a SOAP note from the given text or transcription.
    """
    system_prompt = (
        "You are a professional physiotherapy assistant. "
        "Take the following session notes or audio transcription and organize it into a structured SOAP note: "
        "Subjective, Objective, Action/Assessment, Plan."
    )

    response = client.chat.completions.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": transcription}
        ],
        temperature=0.2
    )

    return response.choices[0].message.content

def generate_rehab_plan(soap_note: str) -> str:
    """
    Generates a tailored rehab plan based on a given SOAP note.
    """
    system_prompt = (
        "You are an expert physiotherapist. Given the following SOAP note (which includes diagnosis, signs, and "
        "previously prescribed exercises), create a tailored, step-by-step exercise and rehabilitation plan for the patient. "
        "The plan should be clear, concise, and easy to read."
    )

    response = client.chat.completions.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": soap_note}
        ],
        temperature=0.3
    )

    return response.choices[0].message.content

def extract_billing_codes(soap_note: str) -> str:
    """
    Reviews the SOAP note and generates relevant billing codes for medical aids in South Africa.
    """
    system_prompt = (
        "You are an expert in South African physiotherapy medical aid billing. "
        "Review the following SOAP note and extract/suggest the relevant billing codes "
        "and a brief description for each code based on the treatments and assessments mentioned. "
        "Format the output as a clean list or table suitable for a billing form."
    )

    response = client.chat.completions.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": soap_note}
        ],
        temperature=0.2
    )

    return response.choices[0].message.content
