import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeLog } from './agent.js';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Serve static files from the public directory
app.use(express.static(path.join(process.cwd(), 'public')));

// Fallback for serving index.html on root
app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

app.post('/analyze', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { openai_api_key } = req.body;
        if (!openai_api_key) {
            return res.status(400).json({ error: 'OpenAI API Key is required' });
        }

        const logContent = req.file.buffer.toString('utf-8');

        const analysis = await analyzeLog(logContent, openai_api_key);

        res.json({ analysis });

    } catch (error) {
        console.error('Error processing logs:', error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
