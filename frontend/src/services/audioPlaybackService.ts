export const audioPlaybackService = async (base64Audio: string): Promise<void> => {
    const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);

    await new Promise<void>((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = (e) => reject(e);
        audio.play().catch(reject);
    });
};