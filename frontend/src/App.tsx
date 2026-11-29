import {useState, useEffect, useRef, useCallback} from 'react'
import {Login} from "./pages/Login.tsx";
import {Navigation} from "./components/Navigation.tsx";
import {ChatHistory} from "./components/ChatHistory.tsx";
import {RecordButton} from "./components/RecordButton.tsx";
import {ChatHints} from "./components/ChatHints.tsx";
import {useAudioRecorder} from "./hooks/useAudioRecorder.ts";
import {newChatService} from "./services/newChatService.ts";
import {chatHistoryService} from "./services/chatHistoryService.ts";
import {uploadAudioService} from "./services/uploadAudioService.ts";
import {audioPlaybackService} from "./services/audioPlaybackService.ts";
import {allChatsService} from "./services/allChatsService.ts";
import {AppModalController} from "./components/AppModalController.tsx";
import type {User} from "./types/User";
import type {ChatItem} from "./types/ChatItem.ts";
import type {ListItem} from "./types/ListItem.ts";
import type {AudioResponse} from "./services/api.ts";


function App() {

    // --- AUTH & DATA STATE ---
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [items, setItems] = useState<ListItem[]>([]);
    const [currentChatName, setCurrentChatName] = useState<string>("");
    const [currentChatId, setCurrentChatId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>("");

    // --- UI & ASYNC STATE ---
    const [chatPromise, setChatPromise] = useState<Promise<ChatItem[]> | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);

    // -- MODAL CONTROL ---
    const [showNewChatModal, setShowNewChatModal] = useState<boolean>(false);
    const [showAllChatsModal, setShowAllChatsModal] = useState<boolean>(false);
    const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);
    const [showErrorModal, setShowErrorModal] = useState<boolean>(false);

    // --- REFS ---
    const endScrollRef = useRef<HTMLLIElement | null>(null);

    // --- AUDIO RECORDING HOOK ---
    const {isRecording, startRecording, stopRecording} = useAudioRecorder();


    /** Setzt den Fehlertext und öffnet das Error-Modal **/
    const triggerError = (message: string) => {
        setErrorMessage(message);
        setShowErrorModal(true);
    };


    /** Lädt den Nachrichtenverlauf des aktuellen Chats und transformiert ihn in ListItem-Objekte **/
    const loadChatHistory: () => Promise<void> = useCallback(async () => {
        if (!currentChatId) return;
        try {
            const dynamicItems: ListItem[] = await chatHistoryService(currentChatId);
            setItems(dynamicItems);
        } catch (error) {
            console.error("Fehler beim Laden des Nachrichtenverlaufs:", error);

            const msg =
                error instanceof Error && error.message
                    ? error.message
                    : "An error occured. Please try again.";

            triggerError(msg);
        }
    }, [currentChatId]);


    /** Automatisches scrollen zum Ende, wenn neue Nachrichten eintreffen **/
    useEffect(() => {
        endScrollRef.current?.scrollIntoView({behavior: 'smooth'});
    }, [items, isLoading]);


    /** Lädt den Chatverlauf, wenn der aktuelle Chat gewechselt wird **/
    useEffect(() => {
        void loadChatHistory();
    }, [loadChatHistory]);


    /** Modal-Öffner **/
    const openNewChatModal = () => setShowNewChatModal(true);
    const openLogoutModal = () => setShowLogoutModal(true);
    const openAllChatsModal = () => {
        if (!currentUser) return;

        setShowAllChatsModal(true);

        const promise = allChatsService(currentUser.usr_id).catch((e) => {
            setShowAllChatsModal(false);

            const msg = e instanceof Error ? e.message : "An error occurred. Please try again.";
            triggerError(msg);

            return [];
        });

        setChatPromise(promise);

    };


    /** Räumt beim Ausloggen auf **/
    const handleLogout = () => {
        setShowLogoutModal(false);
        setCurrentUser(null);
        setItems([]);
        setCurrentChatId(null);
    };


    /** * Steuert den Audio-Workflow:
     * Aufnahme starten/stoppen -> Upload -> Audio-Antwort abspielen -> History Refresh
     */
    const handleToggleRecording = async () => {
        if (!currentChatId) return;

        if (!isRecording) {
            await startRecording();
            return;

        }

        const audioBlob = await stopRecording();

        console.log("blob.type:", audioBlob?.type, "blob.size:", audioBlob?.size);

        if (!audioBlob || audioBlob.size === 0) {
            triggerError("No audio captured. Please try again.");
            return;
        }

        if (audioBlob.size < 10_000) {
            triggerError("Recording too short / likely no speech.");
            return;
        }

        setIsLoading(true);

        try {

            const result: AudioResponse = await uploadAudioService(audioBlob, currentChatId);

            await loadChatHistory();
            setIsLoading(false);

            if (result.audio) {
                setIsPlaying(true);
                try {
                    await audioPlaybackService(result.audio);
                } finally {
                    setIsPlaying(false);
                }
            }

        } catch (error) {
            console.error("Fehler im Record-Workflow:", error);

            const msg =
                error instanceof Error && error.message
                    ? error.message
                    : "An error occured. Please try again.";

            triggerError(msg);

        } finally {
            setIsPlaying(false);
            setIsLoading(false);

        }
    };


    /** Erstellt einen neuen Chat mit dem übergebenen Namen, wenn dieser noch nicht existiert **/
    const handleCreateNewChat = async (newChatName: string) => {
        if (!currentUser) return;

        await newChatService({
            newChatName,
            usr_id: currentUser.usr_id,
            onSuccess: (chatId, chatname) => {
                setCurrentChatId(chatId);
                setCurrentChatName(chatname);
                setItems([]);
                setShowNewChatModal(false);
            },
            onError: (message) => {
                triggerError(message);
            }
        })
    };


    /** Falls kein Benutzer angemeldet ist, wird ausschließlich die Login-Seite angezeigt.
     * Sobald der Login erfolgreich ist, werden die Benutzerdaten und der letzte Chat gesetzt.
     */
    if (!currentUser) {
        return (
            <Login
                onLoginSuccess={(userData: User, lastChatId, chatname) => {
                    setCurrentUser(userData);
                    setCurrentChatId(lastChatId);
                    setCurrentChatName(chatname)
                }}
            />
        );
    }


    return (
        <>
            <div className="min-h-screen flex flex-col p-5">
                <Navigation
                    username={currentUser.username}
                    chatId={currentChatId}
                    onNewChat={openNewChatModal}
                    onAllChats={openAllChatsModal}
                    onLogout={openLogoutModal}
                >
                    <AppModalController
                        newChat={{
                            isOpen: showNewChatModal,
                            onClose: () => setShowNewChatModal(false),
                            onConfirm: (name: string) => handleCreateNewChat(name),
                        }}
                        allChats={{
                            isOpen: showAllChatsModal,
                            chatPromise: chatPromise,
                            currentChatId: currentChatId,
                            onClose: () => setShowAllChatsModal(false),
                            onSelectChat: (id: number, name: string) => {
                                setItems([]);
                                setCurrentChatId(id);
                                setCurrentChatName(name);
                            },
                        }}
                        logout={{
                            isOpen: showLogoutModal,
                            onClose: () => setShowLogoutModal(false),
                            onConfirm: handleLogout,
                        }}
                        error={{
                            isOpen: showErrorModal,
                            errorMessage: errorMessage,
                            onConfirm: () => {
                                setShowErrorModal(false);
                                setErrorMessage("");
                            },
                        }}
                    />
                </Navigation>
                <h1 className="my-10 text-2xl font-bold text-indigo-600">{currentChatName}</h1>
                <ChatHints
                    currentChatId={currentChatId}
                    isChatEmpty={items.length === 0}
                />
                <ChatHistory
                    items={items}
                    isLoading={isLoading}
                    endRef={endScrollRef}
                />
                <RecordButton
                    isRecording={isRecording}
                    isDisabled={!currentChatId || isLoading || isPlaying}
                    onClick={handleToggleRecording}
                />
            </div>
        </>
    )
}

export default App;