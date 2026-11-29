# Smart Study – Bachelor Thesis Project

![Smart Study](frontend/public/Smart-Study-big.png)

## Projektübersicht

Smart Study ist ein KI-gestütztes, sprachbasiertes
Lernassistenzsystem, welches im Rahmen meiner
Bachelorarbeit entwickelt wurde.

Die Anwendung richtet sich an Informatikstudierende
und unterstützt diese beim Erlernen mathematischer
Grundlagen mit dem Schwerpunkt Lineare Algebra.

Durch die Kombination von Spracherkennung, einem
Large Language Model und Sprachsynthese ermöglicht
das System eine sprachbasierte Interaktion mit einem
virtuellen Tutor.

Im Vordergrund steht dabei nicht die direkte Ausgabe
vollständiger Aufgabenlösungen, sondern die Förderung
des eigenständigen Lernens durch gezielte Hinweise,
Erklärungen und weiterführende Fragen.

## Funktionsumfang

- Sprachbasierte Interaktion mit einem KI-Lernassistenten
- Automatische Spracherkennung (Speech-to-Text)
- Kontextbezogene KI-Antwortgenerierung
- Automatische Sprachsynthese (Text-to-Speech)
- Benutzeranmeldung mit bcrypt-Passwortvalidierung
- Erstellung und Verwaltung individueller Chats
- Persistente Speicherung der Gesprächshistorie
- Berücksichtigung des bisherigen Gesprächskontexts
- Didaktisch ausgerichtetes Prompt Engineering
- Heuristische Erkennung möglicher STT-Halluzinationen
- Systemübergreifende Fehlerbehandlung
- Automatisierte Frontend- und Backend-Tests

## Technologie-Stack

| Bereich | Technologien |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Datenbank | MySQL |
| Passwortvalidierung | bcrypt |
| Speech-to-Text | Whisper / faster-whisper |
| Large Language Model | Ollama / gpt-oss:20b |
| Text-to-Speech | Piper |
| Infrastruktur | Docker, Docker Compose |
| Testing | pytest, Frontend-Komponententests |
| Versionsverwaltung | Git, GitHub |

## Systemarchitektur

Smart Study basiert auf einer verteilten
Systemarchitektur mit drei zentralen Komponenten.

```mermaid
flowchart TD
    U[Benutzer] <-->|Spracheingabe und Audioantwort| F

    F["Frontend<br/>React / TypeScript / Vite"]
    B["Backend<br/>Python / FastAPI"]
    DB[(MySQL-Datenbank)]

    F <-->|HTTPS / REST API| B
    B <-->|SQL| DB

    B <-->|Audio und Gesprächskontext| O

    subgraph GPU["GPU-Server / Docker-Umgebung"]
        O[FastAPI-Orchestrator]
        STT["Whisper<br/>Speech-to-Text"]
        LLM["Ollama / gpt-oss:20b<br/>Large Language Model"]
        TTS["Piper<br/>Text-to-Speech"]

        O <--> STT
        O <--> LLM
        O <--> TTS
    end
```

Die einzelnen Komponenten wurden für unterschiedliche
Systemumgebungen entwickelt und werden unabhängig
voneinander betrieben.

## Verarbeitungsablauf

1. Der Benutzer nimmt eine Spracheingabe im Browser auf.
2. Das Frontend übermittelt die Audiodatei an das Backend.
3. Das Backend ergänzt den bisherigen Gesprächskontext
   aus der MySQL-Datenbank.
4. Der GPU-Server transkribiert die Spracheingabe
   mithilfe von Whisper.
5. Das Sprachmodell generiert unter Berücksichtigung
   des System-Prompts und des Gesprächskontexts
   eine didaktisch ausgerichtete Antwort.
6. Piper wandelt die generierte Antwort in Sprache um.
7. Das Backend speichert das Transkript und die
   Modellantwort in der Datenbank.
8. Das Frontend gibt die generierte Audioantwort wieder.

## Repository-Struktur

Dieses Repository führt die ursprünglich getrennt
entwickelten Softwarekomponenten in einem gemeinsamen
Repository zusammen.

| Verzeichnis | Beschreibung | Dokumentation |
|---|---|---|
| `frontend/` | Webbasierte Benutzeroberfläche | [Frontend](frontend/README.md) |
| `backend/` | REST-API und Datenbankkommunikation | [Backend](backend/README.md) |
| `server/` | KI-basierte Sprachverarbeitung | [Server](server/README.md) |

## Eigener Entwicklungsbeitrag

Der Schwerpunkt meiner Entwicklungsarbeit lag auf der
Konzeption und Implementierung der webbasierten
Benutzeroberfläche sowie der Integration der einzelnen
Systemkomponenten.

### Frontend

- Entwicklung der React-TypeScript-Anwendung
- Konzeption und Implementierung der Benutzeroberfläche
- Browserbasierte Audioaufnahme und Audiowiedergabe
- Komponentenbasierte Softwarearchitektur
- Implementierung von React Hooks und API-Services
- Benutzer- und Chatverwaltung
- Darstellung der Gesprächshistorie
- Benutzerorientierte Fehlerbehandlung
- Automatisierte Komponententests

### Backend

- Implementierung der FastAPI-basierten REST-Schnittstelle
- Anbindung der MySQL-Datenbank
- Benutzeranmeldung und Passwortvalidierung
- Speicherung und Abruf von Gesprächsverläufen
- Integration des GPU-basierten Audioverarbeitungsservers
- Strukturierte Fehlerbehandlung und Logging
- Automatisierte API-Tests mit Mocking externer Dienste

### Serverumgebung

Die Serverumgebung basiert auf einer bereits bestehenden
Docker-basierten Infrastruktur, welche im Rahmen
meiner Bachelorarbeit erweitert und angepasst wurde.

Mein eigener Entwicklungsbeitrag umfasst:

- Anpassung der Docker-Compose-Konfiguration
- Vollständige Erstellung des didaktischen System-Prompts
- Entwicklung einer heuristischen Erkennung typischer
  fehlerhafter Whisper-Transkriptionen
- Anpassung der API-Schnittstelle an das Backend
- Weiterentwicklung des Endpunkts `/process-audio`
- Einführung einer strukturierten Exception-Behandlung

Das bestehende Dockerfile und die requirements.txt
der Serverumgebung wurden übernommen.

## Softwarequalität und Testing

Bei der Entwicklung wurde insbesondere Wert auf
folgende Aspekte gelegt:

- Trennung von Benutzeroberfläche und Kommunikationslogik
- Komponentenbasierte Frontend-Architektur
- Umgebungsbasierte Konfiguration
- Strukturierte und systemübergreifende Fehlerbehandlung
- Parametrisierte SQL-Abfragen
- Automatisierte Frontend- und Backend-Tests
- Mocking externer Abhängigkeiten bei API-Tests
- Containerbasierte Serverinfrastruktur

## Betrieb und Konfiguration

Die Anwendung wurde für eine verteilte Systemumgebung
mit einem dedizierten GPU-Server entwickelt.

Für den vollständigen Betrieb werden unter anderem
eine konfigurierte MySQL-Datenbank, die benötigten
KI-Modelle, eine Docker-Umgebung sowie entsprechende
TLS-Zertifikate benötigt.

Zugangsdaten, private Schlüssel und produktive
Umgebungskonfigurationen sind nicht Bestandteil
dieses Repositories.

Weitere Informationen zur Installation und Konfiguration
befinden sich in den README-Dateien der jeweiligen
Softwarekomponenten.

## Projektkontext

Dieses Repository dient der Dokumentation und
Präsentation der im Rahmen meiner Bachelorarbeit
entwickelten Software.
