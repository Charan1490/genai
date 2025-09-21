const mongoose = require('mongoose');
const LearningResource = require('../models/LearningResource');

const learningResources = [
  // Programming Languages
  {
    title: "Python for Beginners - Full Course",
    description: "Complete Python tutorial covering basics to intermediate concepts",
    url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
    platform: "YouTube",
    skill: "Python",
    level: "Beginner",
    duration: "6 hours",
    rating: 4.8,
    tags: ["programming", "python", "basics"]
  },
  {
    title: "JavaScript Full Course for Beginners",
    description: "Learn JavaScript from scratch with practical examples",
    url: "https://www.youtube.com/watch?v=PkZNo7MFNFg",
    platform: "YouTube",
    skill: "JavaScript",
    level: "Beginner",
    duration: "8 hours",
    rating: 4.7,
    tags: ["programming", "javascript", "web development"]
  },
  {
    title: "CS50's Introduction to Programming with Python",
    description: "Harvard's introduction to programming using Python",
    url: "https://www.edx.org/course/cs50s-introduction-to-programming-with-python",
    platform: "edX",
    skill: "Python",
    level: "Intermediate",
    duration: "10 weeks",
    rating: 4.9,
    tags: ["programming", "python", "computer science"]
  },
  
  // Data Science
  {
    title: "Data Science for Beginners",
    description: "Introduction to data science concepts and tools",
    url: "https://www.youtube.com/watch?v=ua-CiDNNj30",
    platform: "YouTube",
    skill: "Data Science",
    level: "Beginner",
    duration: "12 hours",
    rating: 4.6,
    tags: ["data science", "analytics", "python"]
  },
  {
    title: "Machine Learning Course",
    description: "Comprehensive machine learning course by Andrew Ng",
    url: "https://www.coursera.org/learn/machine-learning",
    platform: "Coursera",
    skill: "Machine Learning",
    level: "Intermediate",
    duration: "11 weeks",
    rating: 4.9,
    tags: ["machine learning", "AI", "algorithms"]
  },
  {
    title: "Statistics and Probability",
    description: "Statistical concepts for data analysis",
    url: "https://www.khanacademy.org/math/statistics-probability",
    platform: "Khan Academy",
    skill: "Statistics",
    level: "Beginner",
    duration: "Self-paced",
    rating: 4.5,
    tags: ["statistics", "probability", "math"]
  },
  
  // Web Development
  {
    title: "React Tutorial for Beginners",
    description: "Learn React.js from basics to building projects",
    url: "https://www.youtube.com/watch?v=Ke90Tje7VS0",
    platform: "YouTube",
    skill: "React",
    level: "Beginner",
    duration: "5 hours",
    rating: 4.7,
    tags: ["react", "javascript", "frontend"]
  },
  {
    title: "Node.js Tutorial for Beginners",
    description: "Complete Node.js course for backend development",
    url: "https://www.youtube.com/watch?v=TlB_eWDSMt4",
    platform: "YouTube",
    skill: "Node.js",
    level: "Beginner",
    duration: "3 hours",
    rating: 4.6,
    tags: ["nodejs", "backend", "javascript"]
  },
  {
    title: "Full Stack Web Development",
    description: "Complete web development bootcamp",
    url: "https://www.freecodecamp.org/learn",
    platform: "FreeCodeCamp",
    skill: "Web Development",
    level: "Beginner",
    duration: "300 hours",
    rating: 4.8,
    tags: ["web development", "full stack", "html", "css", "javascript"]
  },
  
  // Design
  {
    title: "UI/UX Design Fundamentals",
    description: "Learn the basics of user interface and user experience design",
    url: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
    platform: "YouTube",
    skill: "UI/UX Design",
    level: "Beginner",
    duration: "4 hours",
    rating: 4.5,
    tags: ["design", "ui", "ux", "user experience"]
  },
  {
    title: "Graphic Design Basics",
    description: "Introduction to graphic design principles",
    url: "https://www.youtube.com/watch?v=YqQx75OPRa0",
    platform: "YouTube",
    skill: "Graphic Design",
    level: "Beginner",
    duration: "2 hours",
    rating: 4.4,
    tags: ["design", "graphics", "visual design"]
  },
  
  // Business & Management
  {
    title: "Project Management Fundamentals",
    description: "Learn essential project management skills",
    url: "https://www.coursera.org/learn/project-management-basics",
    platform: "Coursera",
    skill: "Project Management",
    level: "Beginner",
    duration: "4 weeks",
    rating: 4.6,
    tags: ["project management", "leadership", "planning"]
  },
  {
    title: "Digital Marketing Course",
    description: "Complete digital marketing strategy course",
    url: "https://www.youtube.com/watch?v=nU-IIXBWlS4",
    platform: "YouTube",
    skill: "Digital Marketing",
    level: "Beginner",
    duration: "8 hours",
    rating: 4.5,
    tags: ["marketing", "digital", "social media"]
  },
  
  // Communication & Soft Skills
  {
    title: "Public Speaking Mastery",
    description: "Develop confident public speaking skills",
    url: "https://www.coursera.org/learn/public-speaking",
    platform: "Coursera",
    skill: "Communication",
    level: "Beginner",
    duration: "4 weeks",
    rating: 4.7,
    tags: ["communication", "public speaking", "presentation"]
  },
  {
    title: "Critical Thinking Skills",
    description: "Develop analytical and critical thinking abilities",
    url: "https://www.youtube.com/watch?v=6OLPL5p0fMg",
    platform: "YouTube",
    skill: "Critical Thinking",
    level: "Beginner",
    duration: "3 hours",
    rating: 4.3,
    tags: ["thinking", "analysis", "problem solving"]
  },
  
  // Technical Skills
  {
    title: "SQL for Beginners",
    description: "Learn database management with SQL",
    url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
    platform: "YouTube",
    skill: "SQL",
    level: "Beginner",
    duration: "4 hours",
    rating: 4.6,
    tags: ["sql", "database", "data management"]
  },
  {
    title: "Git and GitHub Tutorial",
    description: "Version control with Git and GitHub",
    url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
    platform: "YouTube",
    skill: "Git",
    level: "Beginner",
    duration: "1 hour",
    rating: 4.5,
    tags: ["git", "github", "version control"]
  },
  
  // Advanced courses
  {
    title: "Advanced Python Programming",
    description: "Deep dive into advanced Python concepts",
    url: "https://www.youtube.com/watch?v=WGJJIrtnfpk",
    platform: "YouTube",
    skill: "Python",
    level: "Advanced",
    duration: "10 hours",
    rating: 4.7,
    tags: ["python", "advanced", "programming"]
  },
  {
    title: "Advanced React Patterns",
    description: "Master advanced React.js patterns and techniques",
    url: "https://www.youtube.com/watch?v=3XaXKiXtNjw",
    platform: "YouTube",
    skill: "React",
    level: "Advanced",
    duration: "6 hours",
    rating: 4.8,
    tags: ["react", "advanced", "patterns"]
  },
  {
    title: "Deep Learning Specialization",
    description: "Advanced deep learning and neural networks",
    url: "https://www.coursera.org/specializations/deep-learning",
    platform: "Coursera",
    skill: "Machine Learning",
    level: "Advanced",
    duration: "16 weeks",
    rating: 4.9,
    tags: ["deep learning", "neural networks", "AI"]
  }
];

const seedLearningResources = async () => {
  try {
    // Clear existing resources
    await LearningResource.deleteMany({});
    console.log('Cleared existing learning resources');
    
    // Insert new resources
    await LearningResource.insertMany(learningResources);
    console.log(`Seeded ${learningResources.length} learning resources`);
    
    return true;
  } catch (error) {
    console.error('Error seeding learning resources:', error);
    return false;
  }
};

module.exports = { seedLearningResources, learningResources };