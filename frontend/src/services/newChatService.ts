import {getAllChats, createNewChat} from "./api.ts";
import type {ChatItem} from "../types/ChatItem.ts";

interface NewChatServiceParams {
    newChatName: string;
    usr_id: number;
    onSuccess: (chatId: number, chatname: string) => void;
    onError: (message: string) => void;
}


/** * Erstellt einen neuen Chat, wenn der Name noch nicht existiert.
 * @param params - Die Parameter für den Dienst.
 * @param params.newChatName - Der Name des neuen Chats.
 * @param params.usr_id - Die ID des Benutzers, der den Chat erstellt.
 * @param params.onSuccess - Callback-Funktion, die aufgerufen wird, wenn der Chat erfolgreich erstellt wurde.
 * @param params.onError - Callback-Funktion, die aufgerufen wird, wenn ein Fehler auftritt.
 */
export const newChatService = async ({newChatName, usr_id, onSuccess, onError}: NewChatServiceParams) => {

    if (!newChatName) return;

    try {
        const currentChats: ChatItem[] = await getAllChats(usr_id);
        const nameExists = currentChats.some(
            chat => chat.chatname.toLowerCase() === newChatName.trim().toLowerCase()
        );

        if (nameExists) {
            onError("A chat with this name already exists! Please choose a different name.");
            return;
        }

        const data: ChatItem = await createNewChat(usr_id, newChatName);

        onSuccess(data.cht_id, data.chatname);

    } catch (error) {
        const msg =
            error instanceof Error && error.message
                ? error.message
                : "An error occured. Please try again.";


        onError(msg);
    }
}

