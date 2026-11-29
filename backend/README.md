\# Backend



\## Übersicht



Das Backend bildet die zentrale Schnittstelle zwischen

dem React-Frontend, der MySQL-Datenbank und dem

GPU-basierten Audioverarbeitungsserver des

Sprachassistenzsystems Smart Study.



\## Technologien



\- Python

\- FastAPI

\- Uvicorn

\- MySQL

\- bcrypt

\- Pydantic

\- pytest



\## Funktionsumfang



\- Benutzeranmeldung mit bcrypt-Passwortvalidierung

\- Erstellung und Verwaltung von Chats

\- Abruf und Speicherung der Chat-Historie

\- Weiterleitung von Audiodaten und Gesprächskontext

&nbsp; an den GPU-Server

\- Rückgabe KI-generierter Audioantworten

\- Strukturierte Fehlerbehandlung und Logging

\- HTTPS-Kommunikation mittels TLS



\## REST-API



| Methode | Endpunkt | Beschreibung |

|---|---|---|

| POST | `/api/login` | Benutzeranmeldung |

| POST | `/api/newChat` | Erstellung eines neuen Chats |

| GET | `/api/chats/{usr\_id}` | Abruf vorhandener Chats |

| GET | `/api/chat-history/{cht\_id}` | Abruf des Chatverlaufs |

| POST | `/api/audioToServer` | Weiterleitung der Audioanfrage |



\## Projektstruktur



```text

backend/

├── tests/

│   └── test\_api.py

├── .env.example

├── .gitignore

├── main.py

├── passwordHash\_Generator.py

├── requirements.txt

└── README.md

```



\## Installation und Konfiguration



Python-Abhängigkeiten installieren:



```bash

pip install -r requirements.txt

```



Die Konfiguration erfolgt über Umgebungsvariablen.

Eine Beispielkonfiguration befindet sich in der

Datei `.env.example`.



Für den vollständigen Betrieb werden eine konfigurierte

MySQL-Datenbank, ein erreichbarer GPU-Server sowie

entsprechende TLS-Zertifikatsdateien benötigt.



Nach Einrichtung der Konfiguration kann das Backend

gestartet werden:



```bash

python main.py

```



\## Tests



Für ausgewählte API-Endpunkte wurden neun automatisierte

Tests mit pytest und dem FastAPI TestClient implementiert.



Dabei werden sowohl erfolgreiche Anfragen als auch

verschiedene Fehlerfälle überprüft. Datenbankverbindungen

und externe Serveranfragen werden durch Mocks simuliert.



Die Tests können nach Einrichtung der Umgebungsvariablen

aus dem Backend-Verzeichnis ausgeführt werden:



```bash

python -m pytest

```



\## Gesamtprojekt



Weitere Informationen zur Systemarchitektur befinden

sich in der \[übergeordneten Projektdokumentation](../README.md).

