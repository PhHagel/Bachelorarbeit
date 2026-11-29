import {Suspense, useEffect, useRef} from 'react';
import {TableContent} from './TableContent.tsx';
import type {ChatItem} from '../types/ChatItem.ts';

export interface AllChatsModalProps {
    currentChatId: number | null;
    isOpen: boolean;
    chatPromise: Promise<ChatItem[]> | null;
    onSelectChat: (id: number, name: string) => void;
    onClose: () => void;
}


/**
 * Ein Modal-Dialog, der eine Liste aller Chats anzeigt und es dem Benutzer ermöglicht, einen Chat auszuwählen.
 * @component
 * @param props - Die Props des Modals.
 * @param props.isOpen - Gibt an, ob das Modal gerade offen sein soll.
 * @param props.chatPromise - Ein Promise, das die Liste der Chats lädt.
 * @param props.onSelectChat - Callback-Funktion, die aufgerufen wird, wenn ein Chat ausgewählt wird. Im Anschluss wird der ausgewählte Chat geöffnet, oder falls der Chat bereits geöffnet ist, wird das Modal geschlossen.
 * @param props.onClose - Callback-Funktion, die aufgerufen wird, wenn das Modal geschlossen wird.
 * @returns - Die gerenderte Modal-Dialog-Komponente.
 */
export const AllChatsModal = ({isOpen, chatPromise, onSelectChat, onClose}: AllChatsModalProps) => {

    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen) {
            dialog.showModal();
        } else {
            dialog.close();
        }
    }, [isOpen]);

        return (
            <dialog
                ref={dialogRef}
                onCancel={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                    }
                }}
                className="fixed inset-0 m-auto backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm rounded-xl border-2 border-indigo-500 max-w-md bg-slate-900 overflow-hidden shadow-2xl"
            >
                <div className="flex flex-col h-full max-h-[80vh]">
                    <h2 className="text-white bg-gradient-to-br from-indigo-600 to-purple-700 text-lg p-4 font-semibold">
                        Select a chat to open
                    </h2>
                    <div className="p-4 flex flex-col items-center flex-1">
                        {chatPromise && (
                            <Suspense fallback={
                                <div className="flex items-center justify-center p-8">
                                    <p className="text-white font-medium">Loading chats...</p>
                                </div>
                            }>
                                <TableContent
                                    promise={chatPromise}
                                    onSelectChat={onSelectChat}
                                    onClose={onClose}
                                />
                            </Suspense>
                        )}
                    </div>
                    <div className="p-4 bg-slate-800/50 border-t border-slate-700">
                        <button
                            className="w-full text-white bg-slate-700 hover:bg-slate-600 p-2 rounded-lg font-bold transition-colors"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </dialog>
        );
    }


AllChatsModal.displayName = "AllChatsModal";