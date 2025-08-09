
const ruleBasedAnalysis = (resumeText, jobDescription) => {
  return `
    Match percentage: 65
    Overall score: 6
    Suggestions:
    1. Include more relevant keywords from the job description.
    2. Add quantifiable achievements in past roles.
    3. Improve formatting and layout for better readability.
    4. Customize the resume for the target role.
    5. Consider adding a summary section highlighting relevant skills.
  `;
};

module.exports = { ruleBasedAnalysis };
