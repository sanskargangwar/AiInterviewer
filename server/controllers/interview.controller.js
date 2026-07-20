import fs from "fs"
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../services/openRouter.service.js";
import User from "../models/user.model.js";
import Interview from "../models/interview.model.js";

export const analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume required" });
    }
    const filepath = req.file.path

    const fileBuffer = await fs.promises.readFile(filepath)
    const uint8Array = new Uint8Array(fileBuffer)

    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let resumeText = "";

    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();

      const pageText = content.items.map(item => item.str).join(" ");
      resumeText += pageText + "\n";
    }


    resumeText = resumeText
      .replace(/\s+/g, " ")
      .trim();

    const messages = [
      {
        role: "system",
        content: `
Extract structured data from resume.

Return strictly JSON:

{
  "role": "string",
  "experience": "string",
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}
`
      },
      {
        role: "user",
        content: resumeText
      }
    ];


const aiResponse = await askAi(messages);

const start = aiResponse.indexOf("{");
const end = aiResponse.lastIndexOf("}");

if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI did not return valid JSON.");
}

const jsonString = aiResponse.substring(start, end + 1);

console.log("Extracted JSON:");
console.log(jsonString);

const parsed = JSON.parse(jsonString);
    fs.unlinkSync(filepath)


res.json({
  role: parsed.role || "",
  experience:
    typeof parsed.experience === "string"
      ? parsed.experience
      : parsed.experience?.description || "",

  projects: Array.isArray(parsed.projects)
    ? parsed.projects.map(p =>
        typeof p === "string" ? p : p.name
      )
    : [],

  skills: parsed.skills || [],
  resumeText
});

  } catch (error) {
    console.error(error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({ message: error.message });
  }
};


export const generateQuestion = async (req, res) => {
  try {
    let { role, experience, mode, resumeText, projects, skills } = req.body

    role = role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    if (!role || !experience || !mode) {
      return res.status(400).json({ message: "Role, Experience and Mode are required." })
    }

    const user = await User.findById(req.userId)

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. Minimum 50 required."
      });
    }

    const projectText = Array.isArray(projects) && projects.length
      ? projects.join(", ")
      : "None";

    const skillsText = Array.isArray(skills) && skills.length
      ? skills.join(", ")
      : "None";

    const safeResume = resumeText?.trim() || "None";

    const userPrompt = `
    Role:${role}
    Experience:${experience}
    InterviewMode:${mode}
    Projects:${projectText}
    Skills:${skillsText},
    Resume:${safeResume}
    `;

    if (!userPrompt.trim()) {
      return res.status(400).json({
        message: "Prompt content is empty."
      });
    }

const messages = [
  {
    role: "system",
    content: `
You are an expert technical interviewer.

Your task is ONLY to generate interview questions.

Candidate Details:

${userPrompt}

Instructions:

Generate exactly FIVE interview questions.

Requirements:

- Return ONLY plain text.
- Do NOT return JSON.
- Do NOT return Markdown.
- Do NOT use code blocks.
- Do NOT write "assistant".
- Do NOT write "Here are the questions".
- Do NOT write introductions.
- Do NOT write conclusions.
- Do NOT explain anything.
- Do NOT use bullets.
- Do NOT use numbering.
- One question per line only.

Difficulty:

Question 1 -> Easy
Question 2 -> Easy
Question 3 -> Medium
Question 4 -> Medium
Question 5 -> Hard

Questions should be based on:

- Resume
- Projects
- Skills
- Experience
- MERN Stack
- React
- Node
- MongoDB
- Express
- JavaScript
- Authentication
- REST APIs

Each question should contain 15-25 words.

Return exactly five lines.
`
  },
  {
    role: "user",
    content: userPrompt
  }
];


    const aiResponse = await askAi(messages)

    if (!aiResponse || !aiResponse.trim()) {

      return res.status(500).json({
        message: "AI returned empty response."
      });

    }

const questionsArray = aiResponse
  .split("\n")
  .map(q => q.trim())

  // remove blank lines
  .filter(q => q.length > 0)

  // remove assistant
  .filter(q => q.toLowerCase() !== "assistant")

  // remove markdown
  .filter(q => q !== "```")

  // remove explanations
  .filter(q => !q.toLowerCase().startsWith("here"))
  .filter(q => !q.toLowerCase().startsWith("these"))
  .filter(q => !q.toLowerCase().startsWith("sure"))

  // remove numbering
  .map(q =>
    q
      .replace(/^\d+\.\s*/, "")
      .replace(/^\d+\)\s*/, "")
      .replace(/^-\s*/, "")
      .replace(/^\*\s*/, "")
      .trim()
  )

  // keep only sentences
  .filter(q => q.includes("?"))

  .slice(0, 5);

    if (questionsArray.length === 0) {

      return res.status(500).json({
        message: "AI failed to generate questions."
      });
    }

    user.credits -= 50;
    await user.save();

    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      questions: questionsArray.map((q, index) => ({
        question: q,
        difficulty: ["easy", "easy", "medium", "medium", "hard"][index],
        timeLimit: [60, 60, 90, 90, 120][index],
      }))
    })

    res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions
    });
  } catch (error) {
    return res.status(500).json({ message: `failed to create interview ${error}` })
  }
}


export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken } = req.body

    const interview = await Interview.findById(interviewId)
    const question = interview.questions[questionIndex]

    // If no answer
    if (!answer) {
      question.score = 0;
      question.feedback = "You did not submit an answer.";
      question.answer = "";

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }

    // If time exceeded
    if (timeTaken > question.timeLimit) {
      question.score = 0;
      question.feedback = "Time limit exceeded. Answer not evaluated.";
      question.answer = answer;

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }


const messages = [
  {
    role: "system",
    content: `
You are a Senior Technical Interviewer with over 15 years of experience.

Evaluate the candidate's answer professionally and objectively.

Question:
${question.question}

Candidate Answer:
${answer}

Evaluation Criteria (0-10):

1. Confidence
- Did the candidate answer confidently?
- Was the response fluent and natural?

2. Communication
- Was the answer clear and easy to understand?
- Was the explanation well structured?

3. Correctness
- Was the technical answer accurate?
- Did it answer the question properly?

Rules:

- Score each category from 0 to 10.
- Be strict but fair.
- Never give random high scores.
- Weak answers should receive low scores.
- Strong, detailed, technically correct answers should receive high scores.
- Calculate finalScore as the average of the three scores (rounded to the nearest whole number).
- Feedback should be short, professional, and useful (10-15 words).

IMPORTANT:

Return ONLY valid JSON.

Do NOT explain anything.
Do NOT write "Here is the JSON".
Do NOT use markdown.
Do NOT use \`\`\`json.
Output must start with {
Output must end with }

Return exactly this schema:

{
  "confidence": 0,
  "communication": 0,
  "correctness": 0,
  "finalScore": 0,
  "feedback": ""
}
`
  }
];


const aiResponse = await askAi(messages);

console.log("OLLAMA EVALUATION:");
console.log(aiResponse);

// Extract only the JSON object
const start = aiResponse.indexOf("{");
const end = aiResponse.lastIndexOf("}");

if (start === -1 || end === -1) {
    throw new Error("Ollama did not return valid JSON.");
}

const jsonString = aiResponse.substring(start, end + 1);

const parsed = JSON.parse(jsonString);

    question.answer = answer;
    question.confidence = parsed.confidence;
    question.communication = parsed.communication;
    question.correctness = parsed.correctness;
    question.score = parsed.finalScore;
    question.feedback = parsed.feedback;
    await interview.save();


    return res.status(200).json({ feedback: parsed.feedback })
  } catch (error) {
    return res.status(500).json({ message: `failed to submit answer ${error}` })

  }
}


export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body
    const interview = await Interview.findById(interviewId)
    if (!interview) {
      return res.status(400).json({ message: "failed to find Interview" })
    }

    const totalQuestions = interview.questions.length;

    let totalScore = 0;
    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });

    const finalScore = totalQuestions
      ? totalScore / totalQuestions
      : 0;

    const avgConfidence = totalQuestions
      ? totalConfidence / totalQuestions
      : 0;

    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    interview.finalScore = finalScore;
    interview.status = "completed";

    await interview.save();

    return res.status(200).json({
      finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    })
  } catch (error) {
    return res.status(500).json({ message: `failed to finish Interview ${error}` })
  }
}


export const getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("role experience mode finalScore status createdAt");

    return res.status(200).json(interviews)

  } catch (error) {
    return res.status(500).json({ message: `failed to find currentUser Interview ${error}` })
  }
}

export const getInterviewReport = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }


    const totalQuestions = interview.questions.length;

    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });
    const avgConfidence = totalQuestions
      ? totalConfidence / totalQuestions
      : 0;

    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    return res.json({
      finalScore: interview.finalScore,
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions
    });

  } catch (error) {
    return res.status(500).json({ message: `failed to find currentUser Interview report ${error}` })
  }
}




