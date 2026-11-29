import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import mysql.connector
from mysql.connector import Error
from pydantic import BaseModel
import bcrypt
import requests
import json
import logging

app = FastAPI(title="Web-Backend")

# --- Konfiguration des zentralen Server-Loggings ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

logger = logging.getLogger(__name__)


# --- Laden der Umgebungsvariablen und Validierung erforderlicher Konfigurationsparameter ---
load_dotenv()

required_vars = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME", "DB_PORT", "FRONTEND_ORIGIN", "AUDIO_SERVER_JSON", "SSL_CERTFILE", "SSL_KEYFILE"]
for var in required_vars:
    if not os.getenv(var):
        raise RuntimeError(f"Missing environment variable: {var}")

frontend_origin = os.getenv("FRONTEND_ORIGIN")


# --- Endpunkt des GPU-Servers ---
AUDIO_SERVER_JSON = os.getenv("AUDIO_SERVER_JSON")


# --- CORS KONFIGURATION ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Zu Testzwecken, um Datanbank down zu interpretieren ---
# datenbank_down = "6"


# --------------------------------------------------------------------------------------------------
# Datenbankkonfiguration und Infrastruktur-Funktionen
#
# - Aufbau der MySQL-Konfiguration aus Umgebungsvariablen
# - Zentrale Helper-Funktion zur Herstellung einer Datenbankverbindung
#
# Designentscheidung:
# get_db_connection() wirft keine HTTPException, sondern gibt im Fehlerfall None zurück.
# Die Umwandlung in eine HTTP-Fehlermeldung erfolgt bewusst auf Routing-Ebene,
# um eine klare Trennung zwischen Infrastruktur- und API-Logik zu gewährleisten.
# --------------------------------------------------------------------------------------------------
db_config = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME"),
    "port": int(os.getenv("DB_PORT"))
}

def get_db_connection():
    try:
        return mysql.connector.connect(**db_config)
    except Error as e:
        logger.error(f"Fehler bei der Verbindung zu MySQL: {e}", exc_info=True)
        return None


# --- Datenmodell für Login-Anfragen ---
class LoginData(BaseModel):
    username: str
    password: str


# --- Datenmodell zur Erstellung eines neuen Chats ---
class NewChatData(BaseModel):
    usr_id: int
    chatname: str


# --------------------------------------------------------------------------------------------------
# Authentifiziert einen Benutzer anhand von Benutzername und bcrypt-gehashtem Passwort.
#
# Ablauf:
# - Prüfung der Datenbankverfügbarkeit
# - Abruf des Benutzerkontos inklusive Passwort-Hash
# - Validierung des übermittelten Passwortes mittels bcrypt
# - Rückgabe der Benutzer-ID sowie des zuletzt verwendeten Chats
#
# Fehlerbehandlung:
# - 401 bei falschen Zugangsdaten
# - 503 bei nicht verfügbarer Datenbank
# - 500 bei unerwarteten Serverfehlern
# --------------------------------------------------------------------------------------------------
@app.post("/api/login")
def login(data: LoginData):
    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query_user = """
            SELECT u.usr_id, u.username, c.password_hash
            FROM user u
            JOIN credentials c ON u.usr_id = c.usr_id
            WHERE u.username = %s
        """
        cursor.execute(query_user, (data.username,))
        result = cursor.fetchone()

        if not result:
            raise HTTPException(
                status_code=401,
                detail={
                    "code": "CREDENTIALS_WRONG",
                    "stage": "credentials",
                    "user_message": "The credentials are incorrect. Please check your credentials and try again.",
                },
            )

        if not bcrypt.checkpw(data.password.encode("utf-8"), result["password_hash"].encode("utf-8")):
            raise HTTPException(
                status_code=401,
                detail={
                    "code": "CREDENTIALS_WRONG",
                    "stage": "credentials",
                    "user_message": "The credentials are incorrect. Please check your credentials and try again.",
                },
            )

        query_chat = """
            SELECT cht_id, chatname 
            FROM chat 
            WHERE usr_id = %s 
            ORDER BY cht_id DESC 
            LIMIT 1
        """
        cursor.execute(query_chat, (result["usr_id"],))
        chat_result = cursor.fetchone()

        return {
            "usr_id": result['usr_id'],
            "username": result['username'],
            "cht_id": chat_result['cht_id'] if chat_result else None,
            "chatname": chat_result['chatname'] if chat_result else None
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"An error occurred during login: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "code": "LOGIN_FAILED",
                "stage": "server",
                "user_message": "An unexpected server error occurred. Please try again later.",
            }
        )

    finally:
        cursor.close()
        conn.close()


# --------------------------------------------------------------------------------------------------
# Erstellt einen neuen Chat für einen bestehenden Benutzer.
#
# Ablauf:
# - Prüfung der Datenbankverfügbarkeit
# - Anlegen eines neuen Chat-Eintrags mit Benutzer-ID und Chatname
# - Rückgabe der neu erzeugten Chat-ID
#
# Fehlerbehandlung:
# - 503 bei nicht verfügbarer Datenbank
# - 500 bei Datenbankfehlern während der Speicherung
# --------------------------------------------------------------------------------------------------
@app.post("/api/newChat")
def create_new_chat(data: NewChatData):

    usr_id = data.usr_id
    chatname = data.chatname

    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query = "INSERT INTO chat (usr_id, chatname) VALUES (%s, %s)"
        cursor.execute(query, (usr_id, chatname))

        conn.commit()

        new_cht_id = cursor.lastrowid

        return {
            "cht_id": new_cht_id,
            "chatname": data.chatname,
            "status": "success"
        }

    except HTTPException:
        raise

    except Exception as e:
        conn.rollback()
        logger.error(f"A database error occurred: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "code": "DATABASE_ERROR",
                "stage": "database",
                "user_message": "Could not create a new chat. Please try again.",
            },
        )

    finally:
        cursor.close()
        conn.close()


# --------------------------------------------------------------------------------------------------
# Ruft alle Chats eines bestimmten Benutzers ab.
#
# Ablauf:
# - Prüfung der Datenbankverfügbarkeit
# - Abfrage aller Chats anhand der Benutzer-ID
# - Rückgabe einer Liste von Chat-IDs und Chatnamen
#
# Fehlerbehandlung:
# - 503 bei nicht verfügbarer Datenbank
# - 500 bei unerwarteten Datenbankfehlern
# --------------------------------------------------------------------------------------------------
@app.get("/api/chats/{usr_id}")
def get_all_chats(usr_id: int):
    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query = """
                SELECT cht_id, chatname
                FROM chat
                WHERE usr_id = %s \
                """
        cursor.execute(query, (usr_id,))
        rows = cursor.fetchall()

        return rows

    except Exception as db_e:
        logger.error(f"Unable to load chats: {db_e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "code": "FETCH_CHATS_FAILED",
                "stage": "database",
                "user_message": "Unable to load chats at the moment. Please try again later.",
            }
        )

    finally:
        cursor.close()
        conn.close()


# --------------------------------------------------------------------------------------------------
# Ruft die vollständige Nachrichtenhistorie eines Chats ab.
#
# Ablauf:
# - Prüfung der Datenbankverfügbarkeit
# - Gemeinsame Abfrage von Benutzer-Prompts und Modellantworten
#   über einen LEFT JOIN
# - Chronologische Sortierung nach Erstellungsreihenfolge
# - Transformation der Daten in eine flache Liste für das Frontend
#
# Fehlerbehandlung:
# - 503 bei nicht verfügbarer Datenbank
# - 500 bei unerwarteten Datenbankfehlern
# --------------------------------------------------------------------------------------------------
@app.get("/api/chat-history/{cht_id}")
def get_chat_history(cht_id: int):
    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query = """
                SELECT p.prom_text, o.out_text
                FROM prompt p
                         LEFT JOIN output o ON p.prom_id = o.prom_id
                WHERE p.cht_id = %s
                ORDER BY p.prom_id ASC \
                """

        cursor.execute(query, (cht_id,))
        rows = cursor.fetchall()

        flat_history = []
        for row in rows:
            if row['prom_text']:
                flat_history.append(row['prom_text'])

            if row['out_text']:
                flat_history.append(row['out_text'])

        return flat_history

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"Unable to load history: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "code": "FETCH_CHATS_FAILED",
                "stage": "database",
                "user_message": "Unable to load chats at the moment. Please try again later.",
            }
        )

    finally:
        cursor.close()
        conn.close()


# --------------------------------------------------------------------------------------------------
# Verarbeitet eine eingehende Audiodatei und leitet diese an den GPU-basierten
# Audioverarbeitungsserver weiter.
#
# Ablauf:
# - Einlesen der übermittelten WAV-Datei
# - Abruf der letzten 10 Chat-Nachrichten zur Kontextanreicherung
# - Weiterleitung von Audiodaten und Chat-Historie an den GPU-Server
#   (Speech-to-Text, LLM-Verarbeitung und Text-to-Speech)
# - Speicherung von Transkript und Modellantwort in der Datenbank
# - Rückgabe der generierten Audiodatei (Base64-kodiert)
#
# Fehlerbehandlung:
# - 503 bei nicht verfügbarer Datenbank
# - 504 bei Timeout des GPU-Servers (Connect/Read)
# - 502 bei ungültiger oder fehlerhafter Serverantwort
# - 500 bei internen Datenbankfehlern
#
# Der Timeout ist bewusst in Verbindungs- und Lesezeit getrennt, um blockierende
# Requests kontrolliert abbrechen zu können.
# --------------------------------------------------------------------------------------------------
@app.post("/api/audioToServer")
def audio_to_server_json(
    file: UploadFile = File(...),
    chat_id: int = Form(...),
    language: str = Form("de"),
    voice: str = Form("de_DE-thorsten-low"),
):
    audio_bytes = file.file.read()

    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query_history = """
            SELECT p.prom_text, o.out_text
            FROM prompt p
            LEFT JOIN output o ON p.prom_id = o.prom_id
            WHERE p.cht_id = %s
            ORDER BY p.prom_id DESC LIMIT 10 \
            """

        cursor.execute(query_history, (chat_id,))
        out_prom_history = cursor.fetchall()
        out_prom_history.reverse()

        ten_last_messages = []

        for row in out_prom_history:
            ten_last_messages.append({
                "role": "user",
                "content": row["prom_text"],
            })
            ten_last_messages.append({
                "role": "assistant",
                "content": row["out_text"],
            })

    except Exception as db_e:
        conn.rollback()
        logger.error(f"A database error occurred: {db_e}", exc_info=True)
        raise HTTPException(
            status_code= 500,
            detail={
                "code": "DATABASE_QUERY_FAILED",
                "stage": "database",
                "user_message": "A database error occurred. Please try again later.",
            }
        )

    finally:
        cursor.close()
        conn.close()

    files = {
        "audio": (file.filename, audio_bytes, file.content_type),
    }

    data = {
        "language": language,
        "voice": voice,
        "history": json.dumps(ten_last_messages)
    }

    try:
        res = requests.post(
            AUDIO_SERVER_JSON,
            files=files,
            data=data,
            timeout=(5, 120)
        )
    except requests.exceptions.ConnectTimeout:
        raise HTTPException(
            status_code=504,
            detail={
                "code": "SERVER_CONNECT_TIMEOUT",
                "stage": "gpu-server",
                "user_message": "The server took too long to establish a connection. Please try again later."
            }
        )
    except requests.exceptions.ReadTimeout:
        raise HTTPException(
            status_code=504,
            detail={
                "code": "SERVER_READ_TIMEOUT",
                "stage": "gpu-server",
                "user_message": "The server took too long to respond. Please try again later."
            }
        )
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "SERVER_UNREACHABLE",
                "stage": "gpu-server",
                "user_message": "The server is currently unavailable. Please try again later."
            }
        )
    except requests.exceptions.RequestException:
        raise HTTPException(
            status_code=502,
            detail={
                "code": "SERVER_REQUEST_FAILED",
                "stage": "gpu-server",
                "user_message": "The server request failed. Please try again later."
            }
        )

    if res.status_code != 200:
        try:
            payload = res.json()
            server_detail = payload.get("detail", payload)
        except ValueError:
            server_detail = res.text

        user_msg = None
        code = None
        stage = None

        if isinstance(server_detail, dict):
            user_msg = server_detail.get("user_message")
            code = server_detail.get("code")
            stage = server_detail.get("stage")

        if not user_msg:
            user_msg = "An error occurred while processing audio. Please try again."

        raise HTTPException(
            status_code=res.status_code,
            detail={
                "code": code or "SERVER_ERROR",
                "stage": stage or "gpu-server",
                "user_message": user_msg,
            }
        )

    try:
        result = res.json()
    except ValueError:
        raise HTTPException(
            status_code=502,
            detail={
                "code": "SERVER_INVALID_JSON",
                "user_message": "The server returned an invalid response. Please try again."
            }
        )

    conn = get_db_connection()

    if not conn:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "stage": "database",
                "user_message": "The database service is currently unavailable. Please try again later.",
            },
        )

    cursor = conn.cursor(dictionary=True)

    try:
        query_prompt = "INSERT INTO prompt (cht_id, prom_text) VALUES (%s, %s)"
        cursor.execute(query_prompt, (chat_id, result.get('transcript')))

        prompt_id = cursor.lastrowid

        query_output = "INSERT INTO output (prom_id, out_text) VALUES (%s, %s)"
        cursor.execute(query_output, (prompt_id, result.get('assistant_text')))

        conn.commit()

    except Exception as db_e:
        conn.rollback()
        logger.error(f"A database error occurred: {db_e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "code": "DATABASE_INSERT_FAILED",
                "stage": "database",
                "user_message": "A database error occurred while saving the data. Please try again later.",
                "retryable": True,
            },
        )

    finally:
        cursor.close()
        conn.close()


    return {
        "status": "success",
        "audio": result.get("audio_wav_base64"),
    }


# --------------------------------------------------------------------------------------------------
# Startet die Anwendung lokal mittels Uvicorn mit aktivierter TLS-Verschlüsselung.
# Die Zertifikatspfade werden über Umgebungsvariablen bereitgestellt.
# --------------------------------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="localhost",
        port=8000,
        ssl_certfile=os.getenv("SSL_CERTFILE"),
        ssl_keyfile=os.getenv("SSL_KEYFILE"),
    )


# ========================================================================================================
# Legacy / Lokaler Prototyp (nicht Teil der finalen Implementierung)
# --------------------------------------------------------------------------------------------------------
# Der folgende Code wurde während der frühen Entwicklungsphase für lokale Tests
# ohne den GPU-basierten Audioverarbeitungsserver verwendet.
#
# Er wurde nicht weiterentwickelt und dient ausschließlich der Dokumentation
# des ursprünglichen Prototypen-Setups.
#
# Dieser Code wird nicht ausgeführt und ist nicht Bestandteil des bewerteten Backends.
# --------------------------------------------------------------------------------------------------------
# Die nachfolgenden Variablen wurden in einer frühen Entwicklungsphase verwendet,
# als der dedizierte GPU-Server für die Audioverarbeitung noch nicht verfügbar war.
#
# In diesem Aufbau wurden Whisper (Speech-to-Text), das LLM sowie Piper (Text-to-Speech)
# lokal als getrennte Dienste betrieben.
#
# Diese Konfiguration wird in der finalen Implementierung nicht mehr genutzt.
# Stattdessen erfolgt die Kommunikation mit einem zentralen GPU-basierten
# Audioverarbeitungsserver.
# ========================================================================================================
# import base64  # Nur für die lokale Audio-Kodierung im Prototypen-Setup erforderlich
#
# WHISPER_SERVER_URL = "http://localhost:8874/createText"
# LLM_SERVER_URL = "http://localhost:8765/generateAnswer"
# PIPER_SERVER_URL = "http://localhost:1234/buildAudio"
# ========================================================================================================
# ========================================================================================================
#
# @app.post("/api/audioToServer")
# def audio_to_server_wav(
#     file: UploadFile = File(...),
#     language: str = Form("de"),
#     voice: str = Form("de_DE-thorsten-low"),
# ):
#     file_content = file.file.read()
#
#     files = {
#         "audio": ("aufnahme.wav", file_content, file.content_type)
#     }
#     data = {
#         "language": language,
#         "voice": voice
#     }
#
#     res = requests.post(AUDIO_SERVER_WAV, files=files, data=data)
#
#     if res.status_code != 200:
#         raise HTTPException(status_code=500, detail="Audio server error")
#
#     result = res.json()
#
#     print("=== AUDIO SERVER RESPONSE ===")
#     print("=============================")
#     print(result)
#     print("=============================")
#
#     return result
#
# ========================================================================================================
# ========================================================================================================
#
# @app.post("/api/audioToServer")
# def audioToServer(
#         file: UploadFile = File(...),
#         chat_id: int = Form(...),):
#     print(f"Empfange Datei: {file.filename}")
#
#     try:
#         file_content = file.file.read()
#
#         files = {"file": (file.filename, file_content, file.content_type)}
#
#         whisper_res = requests.post(WHISPER_SERVER_URL, files=files)
#
#         if whisper_res.status_code != 200:
#             raise HTTPException(status_code=whisper_res.status_code, detail="Whisper server error")
#
#         user_text = whisper_res.json().get("text")
#         print(f"User says: {user_text}")
#
#         # TO-DO: hier sollte der code für die einbindung des LLMs kommen (wie bei whisper oder piper...)
#         llm_text = """the colors of the rainbow are red, green, yellow, blue, magenta, cyan, white"""
#
#         if user_text:
#             piper_res = requests.post(PIPER_SERVER_URL, json={"text": llm_text})
#
#             if piper_res.status_code != 200:
#                 raise HTTPException(status_code=500, detail="Piper failed")
#
#             audio_base64 = base64.b64encode(piper_res.content).decode("utf-8")
#
#             conn = get_db_connection()
#             if not conn:
#                 raise HTTPException(status_code=500, detail="Database connection failed")
#
#             cursor = conn.cursor(dictionary=True)
#
#             try:
#                 query_prompt = "INSERT INTO prompt (cht_id, prom_text) VALUES (%s, %s)"
#                 cursor.execute(query_prompt, (chat_id, user_text))
#
#                 prompt_id = cursor.lastrowid
#
#                 query_output = "INSERT INTO output (prom_id, out_text) VALUES (%s, %s)"
#                 cursor.execute(query_output, (prompt_id, llm_text))
#
#                 conn.commit()
#
#                 print(f"Erfolgreich gespeichert: Prompt ID {prompt_id}")
#
#             except Exception as db_e:
#                 conn.rollback()
#                 print(f"Datenbank-Fehler: {db_e}")
#                 raise HTTPException(status_code=500, detail="Database insertion failed")
#
#             finally:
#                 cursor.close()
#                 conn.close()
#
#             return {
#                 "status": "success",
#                 "audio": audio_base64
#             }
#
#     except Exception as e:
#         print(f"Fehler bei der Weiterleitung: {e}")
#         raise HTTPException(status_code=500, detail=str(e))
#
# ========================================================================================================
# ========================================================================================================