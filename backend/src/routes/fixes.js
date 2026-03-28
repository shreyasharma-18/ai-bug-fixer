const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Use the API key from environment, if it exists
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Mock fallback logic if no API key is provided
const generateMockFix = (code) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                fixedCode: `// Fixed by Mock AI (No GEMINI_API_KEY set)\n\n${code}\n\n// Added security parameters properly.`,
                explanation: "This is a simulated AI response. To get real AI code fixes, please add your GEMINI_API_KEY to the backend .env file.",
                confidence: 98
            });
        }, 2000);
    });
};

router.post('/generate', async (req, res) => {
    try {
        const { code, vulnerability } = req.body;

        if (!code) {
            return res.status(400).json({ error: 'Code is required' });
        }

        if (!genAI) {
            console.log("No GEMINI_API_KEY found. Falling back to simulated fix.");
            const mockFix = await generateMockFix(code);
            return res.json(mockFix);
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
          You are Fixer AI, an expert cybersecurity engineer and code auditor.
          Analyze the following code snippet which contains a potential vulnerability: "${vulnerability}".

          Provide the fully corrected and secured code. 
          Respond in strict JSON format containing:
          {
            "fixedCode": "the fully corrected raw code snippet as a string without markdown blocks",
            "explanation": "A one-paragraph explanation of exactly what you fixed and why it is secure now.",
            "confidence": 95
          }

          Original Code:
          ${code}
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Very aggressively prune any potential markdown wrap block from the JSON response
        const cleanedResponse = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanedResponse);

        res.json(parsed);
    } catch (error) {
        console.error('AI Generation Error:', error);
        res.status(500).json({ error: 'Could not generate AI fix. Please verify your code and try again.' });
    }
});

module.exports = router;
