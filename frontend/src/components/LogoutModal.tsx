import {useEffect, useRef} from 'react';

export interface LogoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}


/**
 * Ein Modal, das eine Logout-Bestätigung anzeigt.
 * @component
 * @param props - Die Props des Modals.
 * @param props.isOpen - Gibt an, ob das Modal gerade offen sein soll.
 * @param props.onClose - Callback-Funktion, die aufgerufen wird, wenn das Modal geschlossen wird.
 * @param props.onConfirm - Callback-Funktion, die aufgerufen wird, wenn der Benutzer den Logout bestätigt.
 * @returns - Das gerenderte Logout-Modal.
 */
export const LogoutModal = ({isOpen, onClose, onConfirm}: LogoutModalProps) => {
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
                <h2 className="text-white bg-gradient-to-br from-indigo-600 to-purple-700 text-lg p-4 font-semibold">
                    Logout Confirmation
                </h2>
                <div className="p-4 flex flex-col gap-4">
                    <h3 className="text-white text-lg p-4 font-semibold">
                        Are you sure you want to logout?
                    </h3>
                    <div className="flex gap-2 mt-2">
                        <button
                            className="text-white bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg flex-1 font-bold transition-colors"
                            onClick={onConfirm}
                        >
                            Submit
                        </button>
                        <button
                            className="text-white bg-slate-700 hover:bg-slate-600 p-2 rounded-lg flex-1 font-bold transition-colors"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </dialog>
    );
}

LogoutModal.displayName = "LogoutModal";