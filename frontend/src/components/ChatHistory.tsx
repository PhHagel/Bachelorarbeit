import type {RefObject} from 'react';
import type {ListItem} from "../types/ListItem.ts";

interface ChatHistoryProps {
    items: ListItem[];
    isLoading: boolean;
    endRef: RefObject<HTMLLIElement | null>;
}


/**
 * Eine Komponente, welche den Chatverlauf anzeigt.
 * @component
 * @param props - Die Props der Komponente.
 * @param props.items - Eine Liste von Chat-Nachrichten (hier sind die inhalte abwechselnd als Prompt und Antwort der KI aufgelistet, mit zuerst kommen des ersten Prompts).
 * @param props.isLoading - Ein boolescher Wert, der angibt, ob gerade eine Antwort der KI geladen wird.
 * @param props.endRef - Ein Ref-Objekt, das auf das Ende der Chat-Liste zeigt, um automatisch zum Ende zu scrollen.
 * @returns - Die gerenderte Chat-History-Komponente.
 */
export const ChatHistory = ({ items, isLoading, endRef }: ChatHistoryProps) => {
    return (
        <div className="flex max-h-[63vh] overflow-y-auto min-h-[10vh] mb-10 mx-[50px]">
            <ul className="flex flex-col w-full p-5 gap-4">
                {items.map((item, index) => (
                    <li
                        key={item.map_id}
                        className={`
                            list-none p-3 rounded-lg max-w-[70%] break-words whitespace-pre-wrap
                            ${index % 2 === 0
                            ? "self-end border-slate-200 border-2"
                            : "self-start border-indigo-500 border-2"
                        }
                        `}
                    >
                        {item.text}
                    </li>
                ))}
                {isLoading && (
                    <li className="self-start border-indigo-500 border-2 list-none p-3 rounded-lg max-w-[70%] bg-indigo-900/10">
                        <div className="flex gap-1 items-center h-6">
                            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                    </li>
                )}
                <li ref={endRef} />
            </ul>
        </div>
    );
};