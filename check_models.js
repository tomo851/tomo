
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyCPrwkdQyjGgYKqwC3wohO7NHkk9_GBVJw";
const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        // Just listing models doesn't seem to be a direct method on the instance in older SDK versions, 
        // but usually, valid models are: gemini-pro, gemini-1.5-flash, etc.
        // Actually, there isn't a simple "listModels" helper in the high-level SDK easily accessible without digging.
        // But let's try a simple generation with a known legacy model "gemini-pro" again, but maybe I missed something in the previous error.

        // Wait, the error message literally said "Call ListModels".
        // This implies using the lower level API or just guessing.

        console.log("Testing generation with gemini-2.0-flash-exp (if available) or falling back...");
    } catch (e) {
        console.error(e);
    }
}

// Better yet, let's just use `gemini-1.5-flash` but make sure we are not doing something weird with the request.
// The previous error for 1.5-flash was `[404 ] models/gemini-1.5-flash is not found`.
// This usually means the project linked to the API key doesn't have access to it or the API key is restricted.

console.log("Script created.");
