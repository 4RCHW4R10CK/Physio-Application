import os
from openai import AsyncOpenAI
import json

client = AsyncOpenAI(api_key=os.environ.get("OPENAI_API_KEY", "dummy"))

async def generate_soap_note(text: str) -> str:
    """Generates a SOAP note from a given text (subjective info or transcribed audio)."""
    prompt = (
        "You are an expert physiotherapist. Generate a SOAP note "
        "(Subjective, Objective, Assessment, Plan) based on the following input:\\n\\n"
        f"{text}"
    )

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a helpful physiotherapy assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.7,
    )
    return response.choices[0].message.content

async def transcribe_audio(audio_file) -> str:
    """Transcribes an audio file using OpenAI Whisper API."""
    response = await client.audio.transcriptions.create(
        model="whisper-1",
        file=audio_file
    )
    return response.text

async def generate_rehab_plan(soap_note: str) -> str:
    """Generates a tailored rehab plan based on a given SOAP note."""
    prompt = (
        "Based on the following SOAP note, including the diagnosis, signs, "
        "and any prescribed exercises, create a tailored exercise and rehab plan "
        "for the patient:\\n\\n"
        f"{soap_note}"
    )

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are an expert physiotherapist."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.7,
    )
    return response.choices[0].message.content

async def extract_billing_codes(soap_note: str) -> dict:
    """Extracts or determines South African medical aid billing codes from a SOAP note."""
    prompt = (
        "You are a medical billing expert for South African medical aids. "
        "Based on the following SOAP note, determine the appropriate South African "
        "physiotherapy billing codes (ICD-10, tariff codes, etc.). Return the result "
        "as a JSON object with keys like 'icd_10', 'tariff_codes', 'description', and 'fee'.\\n\\n"
        f"{soap_note}"
    )

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are an expert in South African physiotherapy billing codes. Respond in JSON format."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.0,
        response_format={ "type": "json_object" }
    )
    return json.loads(response.choices[0].message.content)
