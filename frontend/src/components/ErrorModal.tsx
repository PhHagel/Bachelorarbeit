import {useEffect, useRef} from 'react';

export interface ErrorModalProps {
    errorMessage: string;
    isOpen: boolean;
    onConfirm: () => void;
}


/**
 * Ein Modal, das eine Error-Meldung anzeigt.
 * @component
 * @param props - Die Props des Modals.
 * @param props.errorMessage - Die anzuzeigende Fehlermeldung.s
 * @param props.isOpen - Gibt an, ob das Modal gerade offen sein soll.
 * @param props.onConfirm - Callback-Funktion, die aufgerufen wird, wenn der Benutzer die Nachricht gelesen hat und das Modal schließen möchte.
 * @returns - Das gerenderte Error-Modal.
 */
export const ErrorModal = ({errorMessage, isOpen, onConfirm}: ErrorModalProps) => {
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
            <div className="flex flex-col">
                <h2 className="text-red-500 font-bold bg-gradient-to-br from-indigo-600 to-purple-700 text-lg p-4">
                    An error occurred:
                </h2>
                <div className="p-4 flex flex-col gap-4">
                    <h3 className="text-white text-lg p-4 font-semibold">
                        {errorMessage}
                    </h3>
                    <div className="flex justify-start mt-2">
                        <button
                            className="text-white bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg flex-1 font-bold transition-colors"
                            onClick={onConfirm}
                        >
                            Submit
                        </button>
                    </div>
                </div>
            </div>
        </dialog>
    );
}

ErrorModal.displayName = "ErrorModal";