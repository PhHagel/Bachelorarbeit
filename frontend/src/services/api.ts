import type {User} from "../types/User";
import type {ChatItem} from "../types/ChatItem";

const API_BASE = "/api";


/** Die Antwort vom Server nach einem Audio-Upload **/
export interface AudioResponse {
    status: string;
    audio: string | null;
}

/** Die Antwort vom Server nach einem erfolgreichen Login **/
export interface LoginResponse extends User {
    cht_id: number | null;
    chatname: string;
}


/**
 * Ruft alle verfügbaren Chats für den angegebenen Benutzer ab.
 * @param userId - Die ID des Benutzers, dessen Chats abgerufen werden sollen.
 * @returns Ein Promise, das eine Liste von ChatListItem-Objekten zurückgibt.
 * @throws Wirft einen Fehler, wenn die Chat-Liste nicht geladen werden kann.
 */
export const getAllChats = async (userId: number | undefined): Promise<ChatItem[]> => {
    if (!userId) return [];
    const response = await fetch(`${API_BASE}/chats/${userId}`);

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.detail?.user_message ?? `Server error (${response.status}) Please try again.`;
        throw new Error(msg);
    }

    return response.json();
};

/**
 * Ruft den Chatverlauf für den angegebenen Chat ab.
 * @param chatId - Die ID des aktuellen Chats, dessen Verlauf abgerufen werden soll.
 * @returns Ein Promise, das eine Liste von Nachrichten (Strings) zurückgibt.
 * @throws Wirft einen Fehler, wenn die Historie nicht geladen werden kann.
 */
export const getChatHistory = async (chatId: number): Promise<string[]> => {
    const response = await fetch(`${API_BASE}/chat-history/${chatId}`);

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.detail?.user_message ?? `Server error (${response.status}) Please try again.`;
        throw new Error(msg);
    }

    return response.json();
};

/**
 * Lädt eine Audiodatei auf den Server hoch und gibt die Antwort zurück.
 * @param audioBlob - Die Audiodatei als Blob.
 * @param chatId - Die ID des Chats, zu dem die Audiodatei gehört.
 * @returns Ein Promise, das die AudioResponse vom Server zurückgibt.
 * @throws Wirft einen Fehler, wenn der Upload fehlschlägt.
 */
export const uploadAudioFile = async (audioBlob: Blob, chatId: number): Promise<AudioResponse> => {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.wav");
    formData.append("chat_id", chatId.toString());

    const response = await fetch(`${API_BASE}/audioToServer`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.detail?.user_message ?? `Server error (${response.status}) Please try again.`;
        throw new Error(msg);
    }

    return response.json();
};

/**
 * Erstellt einen neuen Chat für den angegebenen Benutzer mit dem angegebenen Namen.
 * @param userId - Die ID des Benutzers, für den der Chat erstellt werden soll.
 * @param chatName - Der Name des neuen Chats.
 * @returns Ein Promise, das die Antwort vom Server zurückgibt.
 * @throws Wirft einen Fehler, wenn der Chat nicht erstellt werden kann.
 */
export const createNewChat = async (userId: number, chatName: string): Promise<ChatItem> => {
    const response = await fetch(`${API_BASE}/newChat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            usr_id: userId,
            chatname: chatName
        }),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.detail?.user_message ?? `Server error (${response.status}) Please try again.`;
        throw new Error(msg);
    }

    return response.json();
};

/**
 * Überprüft die Anmeldeinformationen des Benutzers.
 * @param username - Der eingegebene Benutzername.
 * @param password - Das eingegebene Passwort.
 * @returns Ein Promise, das die Antwort vom Server zurückgibt.
 * @throws Wirft einen Fehler, wenn die Anmeldeinformationen ungültig sind.
 */
export const checkLogin = async (username: string, password: string): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({username, password}),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.detail?.user_message ?? `Server error (${response.status}) Please try again.`;
        throw new Error(msg);
    }

    return response.json();
}

