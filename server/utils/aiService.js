// AI Integration utilities for CareerAI Navigator
// This file provides a flexible AI interface that can work with multiple providers

const axios = require('axios');

class AIService {
  constructor() {
    this.providers = {
      openai: this.openAIRequest.bind(this),
      huggingface: this.huggingFaceRequest.bind(this),
      local: this.localModelRequest.bind(this)
    };
    
    // Set default provider based on available API keys
    this.defaultProvider = this.getDefaultProvider();
  }

  getDefaultProvider() {
    if (process.env.OPENAI_API_KEY) return 'openai';
    if (process.env.HUGGINGFACE_API_KEY) return 'huggingface';
    return 'local'; // Fallback to local processing
  }

  async generateCareerAdvice(userProfile, prompt) {
    try {
      const context = this.buildCareerContext(userProfile);
      const fullPrompt = `${context}\n\nUser Query: ${prompt}\n\nPlease provide personalized career advice:`;
      
      return await this.makeRequest(fullPrompt);
    } catch (error) {
      console.error('AI career advice error:', error);
      return this.getFallbackCareerAdvice(userProfile, prompt);
    }
  }

  async analyzeResume(resumeText) {
    try {
      const prompt = `
        Analyze the following resume and provide:
        1. Key skills identified
        2. Experience level
        3. Career recommendations
        4. Skill gaps to address
        
        Resume:
        ${resumeText}
      `;
      
      return await this.makeRequest(prompt);
    } catch (error) {
      console.error('AI resume analysis error:', error);
      return this.getFallbackResumeAnalysis(resumeText);
    }
  }

  async generateLearningPath(skills, careerGoal) {
    try {
      const prompt = `
        Create a personalized learning path for someone with these skills: ${skills.join(', ')}
        who wants to become a: ${careerGoal}
        
        Include:
        1. Step-by-step learning roadmap
        2. Recommended resources (free when possible)
        3. Timeline estimates
        4. Skill priorities
      `;
      
      return await this.makeRequest(prompt);
    } catch (error) {
      console.error('AI learning path error:', error);
      return this.getFallbackLearningPath(skills, careerGoal);
    }
  }

  async makeRequest(prompt, provider = null) {
    const selectedProvider = provider || this.defaultProvider;
    
    if (!this.providers[selectedProvider]) {
      throw new Error(`Unknown AI provider: ${selectedProvider}`);
    }
    
    return await this.providers[selectedProvider](prompt);
  }

  // OpenAI API integration
  async openAIRequest(prompt) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert career counselor for Indian students. Provide practical, culturally-sensitive advice.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'openai',
      response: response.data.choices[0].message.content,
      usage: response.data.usage
    };
  }

  // HuggingFace API integration (free alternative)
  async huggingFaceRequest(prompt) {
    if (!process.env.HUGGINGFACE_API_KEY) {
      throw new Error('HuggingFace API key not configured');
    }

    const response = await axios.post(
      'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
      {
        inputs: prompt
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'huggingface',
      response: response.data[0].generated_text || 'No response generated',
      usage: { prompt_tokens: prompt.length, completion_tokens: response.data[0].generated_text?.length || 0 }
    };
  }

  // Local model processing (rule-based fallback)
  async localModelRequest(prompt) {
    // Simple rule-based responses for when no API is available
    return {
      provider: 'local',
      response: this.generateLocalResponse(prompt),
      usage: { prompt_tokens: prompt.length, completion_tokens: 100 }
    };
  }

  // Helper methods

  buildCareerContext(userProfile) {
    return `
      User Profile:
      - Name: ${userProfile.fullName}
      - Age: ${userProfile.age}
      - Education: ${userProfile.currentEducationLevel} in ${userProfile.stream}
      - Location: ${userProfile.city}, ${userProfile.state}
      - Career Interests: ${userProfile.careerInterests?.join(', ') || 'Not specified'}
      - Language: ${userProfile.preferredLanguage}
      
      Please provide culturally appropriate advice for an Indian student.
    `;
  }

  generateLocalResponse(prompt) {
    // Simple keyword-based responses
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('software') || lowerPrompt.includes('programming')) {
      return `
        Software engineering is an excellent career choice in India with high demand and good salaries. 
        Key skills to develop: Programming languages (Java, Python, JavaScript), problem-solving, and software development lifecycle.
        Start with free resources like freeCodeCamp, Coursera, and YouTube tutorials.
        Major tech hubs: Bangalore, Hyderabad, Pune, Delhi.
      `;
    }
    
    if (lowerPrompt.includes('data') || lowerPrompt.includes('analytics')) {
      return `
        Data science is a rapidly growing field in India. 
        Essential skills: Statistics, Python/R, SQL, machine learning, data visualization.
        Career path: Start with data analyst roles, progress to data scientist positions.
        Average salary: ₹6-15 LPA for experienced professionals.
      `;
    }
    
    if (lowerPrompt.includes('marketing') || lowerPrompt.includes('digital')) {
      return `
        Digital marketing offers great opportunities in India's growing digital economy.
        Key skills: SEO/SEM, social media marketing, content creation, analytics.
        Certifications: Google Ads, Facebook Blueprint, HubSpot.
        Growth sectors: E-commerce, fintech, edtech companies.
      `;
    }
    
    return `
      Thank you for your query about career guidance. Here are some general recommendations:
      
      1. Identify your interests and strengths
      2. Research market demand for different careers
      3. Develop relevant skills through online courses
      4. Build a strong network in your chosen field
      5. Consider internships and projects for practical experience
      
      For personalized advice, please provide more details about your background and interests.
    `;
  }

  getFallbackCareerAdvice(userProfile, prompt) {
    return {
      provider: 'fallback',
      response: `
        Based on your profile as a ${userProfile.currentEducationLevel} student in ${userProfile.stream}, 
        here are some career recommendations:
        
        1. Research careers aligned with your education background
        2. Develop skills that are in high demand in your region
        3. Consider both traditional and emerging career paths
        4. Network with professionals in your areas of interest
        
        Popular career paths for ${userProfile.stream} students include technology, consulting, 
        finance, and entrepreneurship opportunities.
      `,
      usage: { prompt_tokens: 0, completion_tokens: 0 }
    };
  }

  getFallbackResumeAnalysis(resumeText) {
    // Simple keyword extraction for skills
    const commonSkills = ['python', 'java', 'javascript', 'sql', 'excel', 'powerpoint', 'communication', 'leadership'];
    const detectedSkills = commonSkills.filter(skill => 
      resumeText.toLowerCase().includes(skill)
    );

    return {
      provider: 'fallback',
      response: `
        Resume Analysis Summary:
        
        Detected Skills: ${detectedSkills.join(', ')}
        
        Recommendations:
        1. Highlight quantifiable achievements
        2. Add more technical skills relevant to your target role
        3. Include project details and outcomes
        4. Ensure consistent formatting and clear structure
        
        Consider adding certifications and online course completions to strengthen your profile.
      `,
      usage: { prompt_tokens: 0, completion_tokens: 0 }
    };
  }

  getFallbackLearningPath(skills, careerGoal) {
    return {
      provider: 'fallback',
      response: `
        Learning Path for ${careerGoal}:
        
        Current Skills: ${skills.join(', ')}
        
        Recommended Learning Steps:
        1. Strengthen foundational skills in your area
        2. Learn industry-standard tools and technologies
        3. Complete relevant certifications
        4. Build portfolio projects
        5. Gain practical experience through internships
        
        Free Resources:
        - Coursera and edX for structured courses
        - YouTube for tutorials and practical guides
        - GitHub for project collaboration
        - LinkedIn Learning for professional skills
        
        Timeline: 6-12 months for comprehensive skill development
      `,
      usage: { prompt_tokens: 0, completion_tokens: 0 }
    };
  }
}

// Usage examples and setup instructions
const setupInstructions = {
  title: "AI Service Setup Instructions",
  providers: {
    openai: {
      description: "OpenAI GPT models (most advanced)",
      setup: "Get API key from https://platform.openai.com/api-keys",
      cost: "Pay-per-use, free tier available",
      envVar: "OPENAI_API_KEY"
    },
    huggingface: {
      description: "Free AI models via HuggingFace",
      setup: "Get free API key from https://huggingface.co/settings/tokens",
      cost: "Free tier available",
      envVar: "HUGGINGFACE_API_KEY"
    },
    local: {
      description: "Rule-based fallback (always available)",
      setup: "No setup required",
      cost: "Free",
      envVar: "None"
    }
  },
  usage: `
    const aiService = new AIService();
    
    // Generate career advice
    const advice = await aiService.generateCareerAdvice(userProfile, "What career should I choose?");
    
    // Analyze resume
    const analysis = await aiService.analyzeResume(resumeText);
    
    // Create learning path
    const learningPath = await aiService.generateLearningPath(['python', 'sql'], 'Data Scientist');
  `
};

module.exports = { AIService, setupInstructions };