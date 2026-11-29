import {NewChatModal, type NewChatModalProps} from "./NewChatModal";
import {AllChatsModal, type AllChatsModalProps} from "./AllChatsModal";
import {LogoutModal, type LogoutModalProps} from "./LogoutModal";
import {ErrorModal, type ErrorModalProps} from "./ErrorModal";



interface AppModalControllerProps {
    newChat: NewChatModalProps;
    allChats: AllChatsModalProps;
    logout: LogoutModalProps;
    error: ErrorModalProps;
}

export function AppModalController({ newChat, allChats, logout, error }: AppModalControllerProps) {
    return (
        <>
            <NewChatModal
                isOpen={newChat.isOpen}
                onClose={newChat.onClose}
                onConfirm={newChat.onConfirm}
            />

            <AllChatsModal
                currentChatId={allChats.currentChatId}
                isOpen={allChats.isOpen}
                chatPromise={allChats.chatPromise}
                onClose={allChats.onClose}
                onSelectChat={(id, name) => {
                    if (id === allChats.currentChatId) {
                        allChats.onClose();
                        return;
                    }
                    allChats.onSelectChat(id, name);
                    allChats.onClose();
                }}
            />

            <LogoutModal
                isOpen={logout.isOpen}
                onClose={logout.onClose}
                onConfirm={logout.onConfirm}
            />

            <ErrorModal
                isOpen={error.isOpen}
                errorMessage={error.errorMessage}
                onConfirm={error.onConfirm}
            />
        </>
    );
}