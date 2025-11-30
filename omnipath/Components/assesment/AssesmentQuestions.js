// Fallback questions in case AI generation fails
const AssessmentQuestions = {
  personality: [
    {
      id: "p1",
      text: "I enjoy being the center of attention in social situations.",
      options: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
      category: "extraversion"
    },
    {
      id: "p2", 
      text: "I prefer to work on projects that allow for creative expression.",
      options: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
      category: "openness"
    },
    // More fallback questions would go here...
  ],
  aptitude: [
    {
      id: "a1",
      text: "If 3x + 5 = 14, what is the value of x?",
      options: ["2", "3", "4", "5"],
      category: "numerical"
    },
    // More fallback questions...
  ],
  interest: [
    {
      id: "i1",
      text: "How interested are you in analyzing financial data?",
      options: ["Very Disinterested", "Disinterested", "Neutral", "Interested", "Very Interested"],
      category: "analytical"
    },
    // More fallback questions...
  ],
  values: [
    {
      id: "v1",
      text: "How important is work-life balance to you?",
      options: ["Not Important", "Slightly Important", "Moderately Important", "Very Important", "Extremely Important"],
      category: "lifestyle"
    },
    // More fallback questions...
  ],
  emotional_intelligence: [
    {
      id: "e1",
      text: "I can easily identify when someone is feeling upset, even if they try to hide it.",
      options: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
      category: "empathy"
    },
    // More fallback questions...
  ]
};

export default AssessmentQuestions;