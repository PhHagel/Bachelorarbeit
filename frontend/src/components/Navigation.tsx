import React from 'react';

interface NavigationProps {
    username: string;
    chatId: number | null;
    onNewChat: () => void;
    onAllChats: () => void;
    onLogout: () => void;
    children?: React.ReactNode;
}


/**
 * Eine Navigationsleiste, die den Benutzernamen anzeigt und Schaltflächen für neue Chats, alle Chats und Logout enthält.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.username - Der Benutzername des aktuell angemeldeten Benutzers.
 * @param props.chatId - Die ID des aktuell ausgewählten Chats oder null.
 * @param props.onNewChat - Callback-Funktion, die aufgerufen wird, wenn der Benutzer einen neuen Chat starten möchte.
 * @param props.onAllChats - Callback-Funktion, die aufgerufen wird, wenn der Benutzer alle Chats anzeigen möchte.
 * @param props.onLogout - Callback-Funktion, die aufgerufen wird, wenn der Benutzer sich abmelden möchte.
 * @param props.children - Zusätzliche Modal-Elemente, die innerhalb des Navigations-Kontexts gerendert werden.
 * @returns Die gerenderte Header-Komponente.
 */
export const Navigation = ({ username, chatId, onNewChat, onAllChats, onLogout, children }: NavigationProps) => {
    return (
        <header>
            <nav aria-label="Global"
                 className="grid grid-cols-3 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 items-center p-4 lg:px-8">
                <div className="flex gap-5 justify-start">
                    <a className="px-3 py-1 text-white font-bold cursor-default">
                        Lernassistent LOGO
                    </a>
                    <button
                        className="px-3 py-1 rounded-lg text-white font-bold hover:bg-purple-500 active:scale-95 transition-all shadow-md"
                        onClick={onNewChat}>
                        New Chat
                    </button>
                    <button
                        disabled={!chatId}
                        className="px-3 py-1 rounded-lg text-white font-bold hover:bg-purple-500 active:scale-95 transition-all shadow-md disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed"
                        onClick={onAllChats}>
                        All Chats
                    </button>
                </div>
                <div className="flex items-center justify-center gap-2">
                    <span className="text-white text-md opacity-80">User:</span>
                    <span className="text-white font-bold tracking-wide">{username}</span>
                </div>
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={onLogout}
                        className="font-bold rounded-lg text-red-500 bg-white/10 border border-red-500/50 hover:bg-red-500 hover:text-white px-4 py-1 transition-all active:scale-95">
                        Logout
                    </button>
                </div>
                {children}
            </nav>
        </header>
    );
};