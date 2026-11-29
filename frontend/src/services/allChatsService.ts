import {getAllChats} from "./api.ts";
import type {ChatItem} from '../types/ChatItem.ts';

export const allChatsService = async (userId: number | undefined): Promise<ChatItem[]> => {
    if (!userId) {
        console.error("Service-Fehler in allChatsService: Ungültige Benutzer-ID.");
        return [];
    }

    try {

        return await getAllChats(userId);

    } catch (error) {

        console.error("Service-Fehler beim Laden der Chats:", error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error("Server error. Please try again.");

    }
};