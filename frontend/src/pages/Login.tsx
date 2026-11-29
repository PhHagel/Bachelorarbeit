import {useState} from "react";
import {checkLogin} from "../services/api.ts";
import type {LoginResponse} from "../services/api.ts";
import type { User } from "../types/User";

interface LoginProps {
    onLoginSuccess: (
        user: User,
        lastChatId: number | null,
        chatName: string
    ) => void;
}

/**
 * * Stellt die Login-Seite der Anwendung dar.
 *  * Diese Komponente fungiert als Haupt-Entrypoint für die Authentifizierung.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.onLoginSuccess - Callback-Funktion, die aufgerufen wird, wenn die Anmeldung erfolgreich war. Übermittelt die Benutzerdaten und den zuletzt geöffneten Chat.
 * @returns Die gerenderte Login-Seite.
 */
export const Login = ({onLoginSuccess}: LoginProps) => {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const login = async () => {
        if (username.trim() === "" || password.trim() === "") return;
        setIsLoading(true);

        try {
            const data: LoginResponse = await checkLogin(username, password);

            onLoginSuccess(
                {usr_id: data.usr_id, username: data.username},
                data.cht_id, data.chatname
            );

        } catch (error) {
            console.error("Fehler beim Login:", error);

            const msg =
                error instanceof Error && error.message
                    ? error.message
                    : "An error occured. Please try again.";

            alert(msg);
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-white">
            <img className="h-100 w-100 object-contain" alt="Logo" src="/Smart-Study-big.png"/>
            <h1 className="text-2xl mb-4">Login</h1>
            <input
                disabled={isLoading}
                className="p-2 m-2 w-64 border rounded bg-slate-800"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
            <input
                disabled={isLoading}
                className="p-2 m-2 w-64 border rounded bg-slate-800"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <button
                disabled={isLoading}
                className="bg-indigo-600 px-4 py-2 rounded"
                onClick={login}
            >
                Accept
            </button>
        </div>
    );
}