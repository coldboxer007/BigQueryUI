import { GoogleGenAI, Type } from "@google/genai";
import { CVData, Job, MatchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const cvSchema = {
  type: Type.OBJECT,
  properties: {
    personalInfo: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
        location: { type: Type.STRING },
      },
      required: ["name", "email"],
    },
    summary: {
      type: Type.STRING,
      description: "A brief professional summary.",
    },
    workExperience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          company: { type: Type.STRING },
          duration: { type: Type.STRING },
          responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          year: { type: Type.STRING },
        },
      },
    },
    skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of key technical and soft skills.",
    },
  },
  required: ["personalInfo", "summary", "workExperience", "education", "skills"],
};

interface CvFilePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export async function parseCv(cvFilePart: CvFilePart): Promise<CVData> {
  const promptPart = {
    text: `Parse the following CV document and extract the information into a structured JSON format. Act as an expert HR professional and recruiter. Be precise.`
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts: [cvFilePart, promptPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: cvSchema,
    },
  });
  const jsonString = response.text;
  return JSON.parse(jsonString) as CVData;
}


const matchResultSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
       jobId: { type: Type.STRING, description: "The ID of the job being scored." },
       matchScore: { type: Type.INTEGER, description: "An overall score from 0 to 100 representing the holistic match quality, considering all factors with appropriate weighting." },
       skillsScore: { type: Type.INTEGER, description: "A score from 0 to 100 for how well the candidate's skills align with the job requirements." },
       experienceScore: { type: Type.INTEGER, description: "A score from 0 to 100 for how well the candidate's work experience aligns with the job requirements." },
       educationScore: { type: Type.INTEGER, description: "A score from 0 to 100 for how well the candidate's education aligns with the job requirements." },
       skillsMatch: { type: Type.STRING, description: "A brief, one-sentence summary of how the candidate's skills align with the job requirements." },
       experienceMatch: { type: Type.STRING, description: "A brief, one-sentence summary of how the candidate's experience aligns with the job requirements." },
       educationMatch: { type: Type.STRING, description: "A brief, one-sentence summary of how the candidate's education aligns with the job requirements." },
       justification: { type: Type.STRING, description: "A one-sentence overall justification for the final matchScore." },
    },
    required: ["jobId", "matchScore", "skillsScore", "experienceScore", "educationScore", "skillsMatch", "experienceMatch", "educationMatch", "justification"],
  }
};


export async function scoreCvAgainstJobs(cvData: CVData, jobs: Job[]): Promise<MatchResult[]> {
  const prompt = `
    Act as an expert career coach and senior technical recruiter.
    Given the following parsed CV data and a list of job descriptions, analyze the candidate's profile against each job.
    For each job, provide:
    1.  An overall 'matchScore' (0-100).
    2.  Individual scores (0-100) for 'skillsScore', 'experienceScore', and 'educationScore'.
    3.  Brief, one-sentence text summaries for the alignment of skills, experience, and education ('skillsMatch', 'experienceMatch', 'educationMatch').
    4.  A final 'justification' sentence for the overall score.

    Be critical and realistic in your scoring. A perfect score should be rare.
    
    CV Data:
    ${JSON.stringify(cvData, null, 2)}
    
    Jobs List:
    ${JSON.stringify(jobs.map(j => ({id: j.id, title: j.title, description: j.description, requirements: j.requirements})), null, 2)}
    
    Return the result as a JSON array matching the provided schema. You must return a result for every single job provided in the jobs list.
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
        responseMimeType: "application/json",
        responseSchema: matchResultSchema,
    }
  });
  
  const results = JSON.parse(response.text) as any[];

  return results.map(res => {
    const job = jobs.find(j => j.id === res.jobId);
    return { ...res, job };
  }).filter(res => res.job); // Filter out any potential mismatches
}