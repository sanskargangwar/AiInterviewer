import axios from "axios";

export const askAi = async (messages) => {
  try {
    const response = await axios.post(
      "http://localhost:11434/api/chat",
      {
    model: "llama3.1:8b",
    messages,
    stream: false,

}
    );

    return response.data.message.content;

  } catch (error) {
    console.error(error.response?.data || error.message);
    throw new Error("Ollama API Error");
  }
};