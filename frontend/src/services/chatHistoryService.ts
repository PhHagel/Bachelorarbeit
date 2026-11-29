import {getChatHistory} from "./api.ts";
import type {ListItem} from "../types/ListItem.ts";


export const chatHistoryService = async (chatId: number): Promise<ListItem[]> => {
    const historyData: string[] = await getChatHistory(chatId);

    return historyData.map((text, index) => ({
        map_id: index,
        cht_id: chatId,
        text: text
    }));
}