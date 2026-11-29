import {useEffect, useRef, useState} from 'react';

export interface NewChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (name: string) => void;
}

/**
 * Ein Modal, das es dem Benutzer ermöglicht, einen neuen Chat zu erstellen, indem er einen Namen eingibt.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.isOpen - Gibt an, ob das Modal gerade offen sein soll.
 * @param props.onClose - Callback-Funktion, die aufgerufen wird, wenn das Modal geschlossen wird.
 * @param props.onConfirm - Callback-Funktion, die aufgerufen wird, wenn der Benutzer den neuen Chat bestätigt. Der eingegebene Chat-Name wird als Argument übergeben.
 * @returns Die gerenderte Modal-New-Chat-Komponente.
 */
export const NewChatModal = ({isOpen, onClose, onConfirm}: NewChatModalProps) => {

    const [inputValue, setInputValue] = useState("");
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

    const handleCancel = () => {
        setInputValue("");
        onClose();
    };

    const handleSubmit = () => {
        onConfirm(inputValue);
        setInputValue("");
    }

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
            <div className="flex flex-col">
                <h2 className="text-white bg-gradient-to-br from-indigo-600 to-purple-700 text-lg p-4 font-semibold">
                    Enter Chat name
                </h2>
                <div className="p-4 flex flex-col gap-4">
                    <input
                        id="newChatNameID"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="My new chat..."
                        className="bg-slate-800 border-2 border-indigo-500/30 rounded-md p-2 text-white focus:border-indigo-500 outline-none transition-all"
                    />
                    <div className="flex gap-2 mt-2">
                        <button
                            disabled={!inputValue.trim()}
                            className="text-white bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg flex-1 font-bold transition-colors"
                            onClick={handleSubmit}
                        >
                            Submit
                        </button>
                        <button
                            className="text-white bg-slate-700 hover:bg-slate-600 p-2 rounded-lg flex-1 font-bold transition-colors"
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </dialog>
    );
}


NewChatModal.displayName = "NewChatModal";