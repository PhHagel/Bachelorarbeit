\# Server



\## Übersicht



Die Serverumgebung übernimmt die KI-basierte

Sprachverarbeitung des Sprachassistenzsystems.



Ein zentraler FastAPI-Orchestrator koordiniert die

Kommunikation zwischen Spracherkennung, Sprachmodell

und Sprachsynthese.



Die einzelnen Dienste werden mithilfe von Docker Compose

in separaten Containern betrieben.



\## Technologien



| Technologie | Verwendung |

|---|---|

| Python | Serverseitige Verarbeitungslogik |

| FastAPI | REST-Schnittstelle des Orchestrators |

| HTTPX | Asynchrone Service-Kommunikation |

| Docker / Docker Compose | Containerisierung |

| Whisper (faster-whisper, medium) | Speech-to-Text |

| Ollama (gpt-oss:20b) | Large Language Model |

| Piper | Text-to-Speech |



\## Verarbeitungsablauf



1\. Empfang der Audiodatei und des Gesprächskontexts

&nbsp;  vom Backend

2\. Transkription der Spracheingabe mittels Whisper

3\. Prüfung auf leere Transkripte und mögliche

&nbsp;  STT-Halluzinationen

4\. Generierung einer kontextbezogenen Antwort

&nbsp;  durch das Sprachmodell

5\. Umwandlung der Antwort in Sprache mittels Piper

6\. Rückgabe des Transkripts, der Modellantwort und

&nbsp;  der Base64-kodierten WAV-Datei an das Backend



\## Eigener Entwicklungsbeitrag



Die Serverimplementierung basiert auf einer bereits

vorhandenen Docker-basierten Infrastruktur, welche

im Rahmen meiner Bachelorarbeit erweitert und an

die Anforderungen angepasst wurde.



Mein eigener Entwicklungsbeitrag umfasst:



\- Anpassung der bestehenden Docker-Compose-Konfiguration

\- Vollständige Konzeption und Erstellung des System-Prompts

&nbsp; für einen didaktischen KI-Lernassistenten mit Schwerpunkt

&nbsp; Lineare Algebra

\- Erstellung der HALLUCINATION\_PHRASES zur heuristischen

&nbsp; Erkennung typischer fehlerhafter Whisper-Transkriptionen

\- Anpassung der REST-Schnittstelle an das eigene Backend

\- Weiterentwicklung des Endpunkts `/process-audio`

\- Einführung einer strukturierten Fehlerbehandlung

&nbsp; mit Fehlercodes, Verarbeitungsphasen und

&nbsp; benutzerorientierten Fehlermeldungen



Das Dockerfile und die requirements.txt wurden aus

der bestehenden Serverimplementierung übernommen.



\## Prompt Engineering



Der System-Prompt wurde speziell für die Unterstützung

von Informatikstudierenden im Bereich Lineare Algebra

entwickelt.



Das Sprachmodell soll eigenständiges Lernen fördern,

anstatt vollständige Aufgabenlösungen vorzugeben.



Ein besonderer Fokus liegt auf:



\- Didaktischer Gesprächsführung

\- Gezielten Hilfestellungen und Leitfragen

\- Eigenständiger Fehlererkennung durch Studierende

\- Sprachoptimierter Ausgabe ohne Markdown und LaTeX

\- Einschränkung unerwünschter Modellantworten



\## Projektstruktur



```text

server/

├── orchestrator/

│   ├── dockerfile

│   ├── main.py

│   └── requirements.txt

├── docker-compose.yml

└── README.md

```



\## Betriebsumgebung



Die Serverumgebung wurde für den Betrieb auf einem

GPU-Server der Hochschule konzipiert.



Für den vollständigen Betrieb werden die entsprechenden

KI-Modelle, eine konfigurierte Docker-Umgebung und

ausreichende Hardwareressourcen benötigt.



\## Gesamtprojekt



Weitere Informationen zur Systemarchitektur befinden

sich in der \[übergeordneten Projektdokumentation](../README.md).

