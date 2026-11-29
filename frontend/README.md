# Smart Study - Frontend

## Übersicht

Das Frontend stellt die webbasierte Benutzeroberfläche
des KI-gestützten Sprachassistenzsystems Smart Study dar,
welches im Rahmen meiner Bachelorarbeit entwickelt wurde.

## Technologien

- React
- TypeScript
- Vite
- tailwindcss
- ESLint

## Funktionsumfang

- Benutzeranmeldung
- Aufnahme von Spracheingaben
- Übertragung von Audiodaten an das Backend
- Wiedergabe KI-generierter Audioantworten
- Erstellung und Verwaltung von Chats
- Darstellung des Chatverlaufs
- Fehlerbehandlung und Benutzerbenachrichtigungen

## Projektstruktur

```text
frontend/
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── test/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts
```

## Architektur

Das Frontend kommuniziert über eine REST-API mit dem
Python-basierten FastAPI-Backend.

Die Benutzeroberfläche, Kommunikationslogik und
Audioverarbeitung im Browser sind in separate
Komponenten, Services und Hooks unterteilt.

## Installation

Voraussetzungen:

- Node.js
- npm
- Konfiguriertes Backend

Abhängigkeiten installieren:

```bash
npm ci
```

Entwicklungsserver starten:

```bash
npm run dev
```

Produktions-Build erstellen:

```bash
npm run build
```

## Tests

Für ausgewählte Komponenten der Benutzeroberfläche
wurden zehn automatisierte Tests mit Vitest und
React Testing Library implementiert.

Die Tests können folgendermaßen ausgeführt werden:

```bash
npm run test:run
```

## Konfiguration

Für den vollständigen Betrieb ist ein erreichbares
und entsprechend konfiguriertes Backend erforderlich.

## Gesamtprojekt

Weitere Informationen zur Systemarchitektur befinden
sich in der [übergeordneten Projektdokumentation](../README.md).
