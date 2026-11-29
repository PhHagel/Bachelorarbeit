import { use } from 'react';
import type {ChatItem} from '../types/ChatItem.ts';

interface TableContentProps {
    promise: Promise<ChatItem[]>;
    onSelectChat: (id: number, name: string) => void;
    onClose: () => void;
}


/**
 * Eine Komponente, welche eine Tabelle mit der Liste der Chats rendert.
 * Nutzt den React Suspense Mechanismus, um auf das Laden der Chats zu warten.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.promise - Ein Promise, das die Liste der Chats lädt.
 * @param props.onSelectChat - Callback-Funktion, die aufgerufen wird, wenn ein Chat ausgewählt wird.
 * @param props.onClose - Callback-Funktion, die aufgerufen wird, wenn das Modal geschlossen wird.
 * @returns Die gerenderte Table-Komponente.
 */
export const TableContent = ({ promise, onSelectChat, onClose }: TableContentProps) => {
    const chatList = use(promise);

    if (chatList.length === 0) {
        return (
            <div className="w-full flex justify-center items-center p-6">
                <p className="text-red-600 text-lg font-medium">
                    The database may be temporarily unavailable or the request timed out. Please try again later.
                </p>
            </div>
        );
    }

    return (
        <table className="border border-white m-4 min-w-sm border-collapse">
            <tbody>
            {chatList.map((chat) => (
                <tr
                    key={chat.cht_id}
                    onClick={() => {
                        onSelectChat(chat.cht_id, chat.chatname);
                        onClose();
                    }}
                    className="cursor-pointer hover:bg-white/10 transition-colors"
                >
                    <td className="border border-white text-white p-2">
                        {chat.chatname}
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    );
};