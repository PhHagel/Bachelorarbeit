interface RecordButtonProps {
    isRecording: boolean;
    isDisabled: boolean;
    onClick: () => void;
}

/**
 * Eine Komponente, die einen Aufnahme-Button darstellt, der den Aufnahmezustand anzeigt und eine Aktion beim Klicken auslöst.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.isRecording - Ein boolescher Wert, der angibt, ob gerade aufgenommen wird.
 * @param props.isDisabled - Ein boolescher Wert, der angibt, ob der Button deaktiviert ist.
 * @param props.onClick - Callback-Funktion, die aufgerufen wird, wenn der Button geklickt wird.
 * @returns Die gerenderte Button-Komponente.
 */
export const RecordButton = ({ isRecording, isDisabled, onClick }: RecordButtonProps) => {
    const baseStyle = "w-25 h-25 rounded-full flex items-center justify-center font-bold transition-all shadow-lg";

    const statusStyle = isRecording
        ? "bg-red-500 scale-110 animate-pulse hover:bg-red-600"
        : (isDisabled
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-700 active:scale-95");

    return (
        <div className="order-1 mt-auto flex flex-col items-center gap-6 p-5">
            <button
                onClick={onClick}
                disabled={isDisabled}
                className={`${baseStyle} ${statusStyle}`}
            >
                {isRecording ? 'REC' : 'PUSH'}
            </button>
            <p className="text-gray-500">push to speak</p>
        </div>
    );
};