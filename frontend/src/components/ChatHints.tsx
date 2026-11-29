interface ChatHintsProps {
    currentChatId: number | null;
    isChatEmpty: boolean;
}


/**
 * Eine Komponente, welche dem Benutzer Hinweise anzeigt, wenn kein Chat ausgewählt ist oder der ausgewählte Chat leer ist.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.currentChatId - Die ID des aktuell ausgewählten Chats oder null.
 * @param props.isChatEmpty - Ein boolescher Wert, der angibt, ob der aktuell ausgewählte Chat leer ist.
 * @returns - Die gerenderte Chat-Hint-Komponente.
 */
export const ChatHints = ({currentChatId, isChatEmpty}: ChatHintsProps) => {
    if (currentChatId !== null && !isChatEmpty)
        return null;

    const sameStyle = "mx-[50px] mb-4 p-4 rounded-lg bg-indigo-900/30 border border-indigo-500/50 flex items-center gap-3 animate-bounce-subtle";

    if (!currentChatId) {
        return (
            <div
                className={sameStyle}>
                <p className="text-white font-medium">
                    Ready to start learning? Click on "<span className="underline font-bold">New Chat</span>" to
                    begin.
                </p>
            </div>
        );
    } else if (isChatEmpty) {
        return (
            <div
                className={sameStyle}>
                <p className="text-white font-medium">
                    This chat is empty. Click the "<span className="underline font-bold">PUSH</span>"-button to
                    start a conversation.
                </p>
            </div>
        );
    }
}