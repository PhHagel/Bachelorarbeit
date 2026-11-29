import { uploadAudioFile, type AudioResponse } from "./api";

export const uploadAudioService = async (
    audioBlob: Blob,
    chatId: number
): Promise<AudioResponse> => {
    return await uploadAudioFile(audioBlob, chatId);
};