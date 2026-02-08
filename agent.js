import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function analyzeLog(logContent, apiKey) {
    // Initialize the ChatOpenAI model
    const model = new ChatOpenAI({
        modelName: "gpt-4o-mini",
        temperature: 0.2,
        apiKey: apiKey
    });

    // Split logs if they are too large
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 8000,
        chunkOverlap: 500,
    });

    const docs = await splitter.createDocuments([logContent]);

    // Analyze up to 5 chunks to ensure we cover enough context without timing out unnecessarily
    const maxChunks = 5;
    const chunksToAnalyze = docs.slice(0, maxChunks).map(d => d.pageContent);

    console.log(`Processing ${chunksToAnalyze.length} log chunks...`);

    // Process chunks in parallel for better performance
    const promises = chunksToAnalyze.map(async (chunk, index) => {
        const response = await model.invoke([
            new SystemMessage(
                `You are a senior site reliability engineer.
                Analyze the following application logs (Part ${index + 1}).
                1. Identify the main errors or failures.
                2. Explain the likely root cause in simple terms. 
                3. Suggest practical next steps to fix or investigate.
                
                Logs Chunk:
                ${chunk}`
            )
        ]);
        return `--- Analysis for Part ${index + 1} ---\n${response.content}`;
    });

    const analyses = await Promise.all(promises);
    return analyses.join("\n\n");
}
