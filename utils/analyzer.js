const { VertexAI } = require('@google-cloud/vertexai');
const { ruleBasedAnalysis } = require('./ruleBasedAnalyzer');

const projectId = process.env.GOOGLE_PROJECT_ID;
const location = 'us-central1';

// Initialize Vertex AI
const vertexAI = new VertexAI({
  project: projectId,
  location
});

// Main function
const analyzeResume = async (resumeText, jobDescription) => {
  if (!resumeText || !jobDescription) {
    throw new Error('Both resume and job description are required');
  }

  try {
    const prompt = `
As an expert resume analyzer, evaluate this resume against the job description.

Resume:
${resumeText}

Job Description:
${jobDescription}

Provide a detailed analysis in this exact format:
Match percentage: [0-100]
Overall score: [0-10]
Suggestions:
1. [Specific improvement suggestion]
2. [Another specific suggestion]
3. [Skills gap suggestion]
4. [Formatting or structure suggestion]
5. [Additional relevant suggestion]
    `;

    // Use the proper method to get generative model
    const model = vertexAI.getGenerativeModel({
      model: 'text-bison@001',
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    const content = result?.response?.candidates?.[0]?.content;

    if (!content) throw new Error('Empty response from Vertex AI');
    return content;
  } catch (error) {
    console.error('AI Analysis Error:', error.message || error);
    console.log('Falling back to rule-based analysis...');
    return ruleBasedAnalysis(resumeText, jobDescription);
  }
};

module.exports = { analyzeResume };
