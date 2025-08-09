const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { analyzeResume } = require('../utils/analyzer');
const Analysis = require('../models/Analysis');

const parseAnalysisResult = (result) => {
  // console.log('Parsing result:', result); // Debug log

  if (typeof result !== 'string') {
    // console.log('Invalid result type:', typeof result); // Debug log
    throw new Error('Invalid analysis result format');
  }

  try {
    const lines = result.split('\n');
    const parsedResult = {
      score: 0,
      matchPercentage: 0,
      suggestions: []
    };

    lines.forEach(line => {
      const trimmedLine = line.trim();
      
      if (trimmedLine.includes('Match percentage:')) {
        const match = trimmedLine.match(/\d+/);
        if (match) {
          parsedResult.matchPercentage = parseInt(match[0]);
        }
      } 
      else if (trimmedLine.includes('Overall score:')) {
        const match = trimmedLine.match(/\d+/);
        if (match) {
          parsedResult.score = parseInt(match[0]);
        }
      }
      else if (trimmedLine && !trimmedLine.toLowerCase().includes('suggestions:')) {
        const suggestion = trimmedLine.replace(/^\d+\.\s*/, '').trim();
        if (suggestion) {
          parsedResult.suggestions.push(suggestion);
        }
      }
    });

    // console.log('Parsed result:', parsedResult); // Debug log
    return parsedResult;
  } catch (error) {
    // console.error('Parsing error:', error); // Debug log
    throw new Error(`Failed to parse analysis: ${error.message}`);
  }
};

router.post('/analyze', protect, async (req, res) => {
  try {
    // console.log('Received request body:', req.body); // Debug log
    const { resumeText, jobDescription } = req.body;
    
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ 
        message: 'Both resume and job description are required' 
      });
    }

    const analysisResult = await analyzeResume(resumeText, jobDescription);
    // console.log('Analysis result:', analysisResult); // Debug log

    const parsed = parseAnalysisResult(analysisResult);
    // console.log('Final parsed result:', parsed); // Debug log

    const analysis = await Analysis.create({
      user: req.user._id,
      score: parsed.score,
      matchPercentage: parsed.matchPercentage,
      suggestions: parsed.suggestions
    });

    res.status(201).json(analysis);
  } catch (error) {
    // console.error('Route error:', error); // Debug log
    res.status(error.message.includes('Failed to parse') ? 500 : 400)
      .json({ message: error.message });
  }
});

router.get('/history', protect, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json(analyses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;