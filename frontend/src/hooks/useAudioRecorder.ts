import {useCallback, useRef, useState} from "react";


/**
 * Ein Custom Hook zur Steuerung der Audioaufnahme über das Mikrofon.
 * Nutzt die MediaRecorder API, um Audio-Daten in Chunks zu sammeln.
 * * @function useAudioRecorder
 * @returns {Object} Ein Objekt, das den Aufnahmestatus und Steuerungsfunktionen enthält:
 * - **isRecording**: Boolean, der angibt, ob gerade eine Aufnahme läuft.
 * - **startRecording**: Funktion zum Starten der Audioaufnahme (Fordert Mikrofon zugriff an).
 * - **stopRecording**: Funktion zum Beenden der Aufnahme; gibt ein Promise mit dem Audio-Blob zurück.
 */
export function useAudioRecorder() {

    const [isRecording, setIsRecording] = useState(false);
    /** Referenz auf den MediaRecorder **/
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    /** Speichert die aufgenommenen Audio-Chunks **/
    const chunksRef = useRef<Blob[]>([]);

    /** Initialisiert den Stream, startet den MediaRecorder und leert die Chunks. **/
    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];
            recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
            recorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Fehler beim bereitstellen des Mikrofons:", err);
        }
    }, []);

    /** * Stoppt den Recorder, beendet alle Mikrofon-Tracks und löst das Promise mit dem fertigen Blob auf.
     * @returns {Promise<Blob>} Das fertige Audio-File.
     **/
    const stopRecording = useCallback((): Promise<Blob> => {
        return new Promise((resolve) => {
            if (mediaRecorderRef.current) {
                mediaRecorderRef.current.onstop = () => {
                    const blob = new Blob(chunksRef.current, { type: "audio/wav" });
                    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
                    resolve(blob);
                };
                mediaRecorderRef.current.stop();
                setIsRecording(false);
            }
        });
    }, []);

    return { isRecording, startRecording, stopRecording };
}