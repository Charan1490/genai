const mongoose = require('mongoose');
const JobPosting = require('../models/JobPosting');
const MarketInsight = require('../models/MarketInsight');

const jobPostings = [
  {
    title: 'Software Engineer',
    company: 'TCS',
    location: { city: 'Bangalore', state: 'Karnataka' },
    salary: { min: 400000, max: 800000 },
    description: 'Develop and maintain web applications using modern technologies.',
    requirements: {
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      experience: { min: 0, max: 3 },
      education: 'Bachelor\'s in Computer Science or related field'
    },
    careerCategory: 'Software Engineer',
    employmentType: 'Full-time',
    applicationUrl: 'https://tcs.com/careers'
  },
  {
    title: 'Data Scientist',
    company: 'Infosys',
    location: { city: 'Hyderabad', state: 'Telangana' },
    salary: { min: 600000, max: 1200000 },
    description: 'Analyze large datasets and build machine learning models.',
    requirements: {
      skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
      experience: { min: 1, max: 4 },
      education: 'Master\'s in Data Science or related field'
    },
    careerCategory: 'Data Scientist',
    employmentType: 'Full-time',
    applicationUrl: 'https://infosys.com/careers'
  },
  {
    title: 'Product Manager',
    company: 'Flipkart',
    location: { city: 'Bangalore', state: 'Karnataka' },
    salary: { min: 800000, max: 1500000 },
    description: 'Lead product development and strategy for e-commerce platform.',
    requirements: {
      skills: ['Product Strategy', 'Analytics', 'Agile', 'User Research'],
      experience: { min: 2, max: 6 },
      education: 'MBA or Bachelor\'s with relevant experience'
    },
    careerCategory: 'Product Manager',
    employmentType: 'Full-time',
    applicationUrl: 'https://flipkart.com/careers'
  },
  {
    title: 'UI/UX Designer',
    company: 'Zomato',
    location: { city: 'Delhi', state: 'Delhi' },
    salary: { min: 500000, max: 1000000 },
    description: 'Design user interfaces and improve user experience for mobile and web.',
    requirements: {
      skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
      experience: { min: 1, max: 4 },
      education: 'Bachelor\'s in Design or related field'
    },
    careerCategory: 'UI/UX Designer',
    employmentType: 'Full-time',
    applicationUrl: 'https://zomato.com/careers'
  },
  {
    title: 'Digital Marketing Manager',
    company: 'Paytm',
    location: { city: 'Mumbai', state: 'Maharashtra' },
    salary: { min: 450000, max: 900000 },
    description: 'Develop and execute digital marketing strategies.',
    requirements: {
      skills: ['Google Ads', 'SEO', 'Social Media Marketing', 'Analytics'],
      experience: { min: 2, max: 5 },
      education: 'Bachelor\'s in Marketing or related field'
    },
    careerCategory: 'Digital Marketing Manager',
    employmentType: 'Full-time',
    applicationUrl: 'https://paytm.com/careers'
  },
  {
    title: 'Junior Software Developer',
    company: 'Wipro',
    location: { city: 'Chennai', state: 'Tamil Nadu' },
    salary: { min: 300000, max: 500000 },
    description: 'Entry-level position for fresh graduates to work on software projects.',
    requirements: {
      skills: ['Java', 'Python', 'SQL', 'Git'],
      experience: { min: 0, max: 1 },
      education: 'Bachelor\'s in Computer Science'
    },
    careerCategory: 'Software Engineer',
    employmentType: 'Full-time',
    applicationUrl: 'https://wipro.com/careers'
  },
  {
    title: 'Data Analyst',
    company: 'Accenture',
    location: { city: 'Pune', state: 'Maharashtra' },
    salary: { min: 400000, max: 700000 },
    description: 'Analyze business data and create reports for decision making.',
    requirements: {
      skills: ['Excel', 'SQL', 'Tableau', 'Python'],
      experience: { min: 0, max: 2 },
      education: 'Bachelor\'s in Statistics, Mathematics, or related field'
    },
    careerCategory: 'Data Scientist',
    employmentType: 'Full-time',
    applicationUrl: 'https://accenture.com/careers'
  },
  {
    title: 'React Developer',
    company: 'Microsoft',
    location: { city: 'Bangalore', state: 'Karnataka' },
    salary: { min: 800000, max: 1400000 },
    description: 'Develop modern web applications using React and related technologies.',
    requirements: {
      skills: ['React', 'JavaScript', 'TypeScript', 'AWS'],
      experience: { min: 2, max: 5 },
      education: 'Bachelor\'s in Computer Science'
    },
    careerCategory: 'Software Engineer',
    employmentType: 'Full-time',
    applicationUrl: 'https://microsoft.com/careers'
  },
  {
    title: 'Machine Learning Engineer',
    company: 'Google',
    location: { city: 'Hyderabad', state: 'Telangana' },
    salary: { min: 1200000, max: 2000000 },
    description: 'Build and deploy machine learning models at scale.',
    requirements: {
      skills: ['Python', 'TensorFlow', 'Kubernetes', 'MLOps'],
      experience: { min: 3, max: 7 },
      education: 'Master\'s in Machine Learning or related field'
    },
    careerCategory: 'Data Scientist',
    employmentType: 'Full-time',
    applicationUrl: 'https://google.com/careers'
  },
  {
    title: 'UX Researcher',
    company: 'Amazon',
    location: { city: 'Bangalore', state: 'Karnataka' },
    salary: { min: 700000, max: 1300000 },
    description: 'Conduct user research to inform product design decisions.',
    requirements: {
      skills: ['User Research', 'Prototyping', 'Data Analysis', 'Communication'],
      experience: { min: 2, max: 5 },
      education: 'Master\'s in HCI, Psychology, or related field'
    },
    careerCategory: 'UI/UX Designer',
    employmentType: 'Full-time',
    applicationUrl: 'https://amazon.com/careers'
  }
];

const marketInsights = [
  {
    careerCategory: 'Software Engineer',
    location: { city: 'Bangalore', state: 'Karnataka' },
    insights: {
      demandLevel: 'Very High',
      trendingSkills: [
        { skill: 'React', growth: 35, priority: 'High' },
        { skill: 'AWS', growth: 40, priority: 'High' },
        { skill: 'Docker', growth: 25, priority: 'Medium' },
        { skill: 'Kubernetes', growth: 30, priority: 'High' }
      ],
      salaryTrends: {
        average: 700000,
        median: 650000,
        range: { min: 300000, max: 1500000 },
        growth: 12,
        currency: 'INR'
      },
      topCompanies: [
        { name: 'Microsoft', openings: 150, avgSalary: 1200000 },
        { name: 'Google', openings: 120, avgSalary: 1500000 },
        { name: 'TCS', openings: 500, avgSalary: 600000 }
      ],
      jobVolume: {
        totalJobs: 1250,
        newJobsThisWeek: 85,
        newJobsThisMonth: 320,
        growthRate: 15
      }
    }
  },
  {
    careerCategory: 'Data Scientist',
    location: { city: 'Hyderabad', state: 'Telangana' },
    insights: {
      demandLevel: 'High',
      trendingSkills: [
        { skill: 'Machine Learning', growth: 45, priority: 'High' },
        { skill: 'MLOps', growth: 60, priority: 'High' },
        { skill: 'TensorFlow', growth: 30, priority: 'High' },
        { skill: 'Python', growth: 20, priority: 'Medium' }
      ],
      salaryTrends: {
        average: 900000,
        median: 850000,
        range: { min: 400000, max: 2000000 },
        growth: 18,
        currency: 'INR'
      },
      topCompanies: [
        { name: 'Google', openings: 80, avgSalary: 1800000 },
        { name: 'Microsoft', openings: 65, avgSalary: 1600000 },
        { name: 'Infosys', openings: 200, avgSalary: 800000 }
      ],
      jobVolume: {
        totalJobs: 650,
        newJobsThisWeek: 45,
        newJobsThisMonth: 180,
        growthRate: 22
      }
    }
  },
  {
    careerCategory: 'Product Manager',
    location: { city: 'Mumbai', state: 'Maharashtra' },
    insights: {
      demandLevel: 'High',
      trendingSkills: [
        { skill: 'Data Analytics', growth: 35, priority: 'High' },
        { skill: 'AI/ML Knowledge', growth: 50, priority: 'High' },
        { skill: 'User Research', growth: 25, priority: 'Medium' },
        { skill: 'Agile', growth: 15, priority: 'Medium' }
      ],
      salaryTrends: {
        average: 1200000,
        median: 1100000,
        range: { min: 600000, max: 2500000 },
        growth: 20,
        currency: 'INR'
      },
      topCompanies: [
        { name: 'Flipkart', openings: 25, avgSalary: 1500000 },
        { name: 'Amazon', openings: 30, avgSalary: 1800000 },
        { name: 'Paytm', openings: 20, avgSalary: 1200000 }
      ],
      jobVolume: {
        totalJobs: 320,
        newJobsThisWeek: 22,
        newJobsThisMonth: 95,
        growthRate: 25
      }
    }
  },
  {
    careerCategory: 'UI/UX Designer',
    location: { city: 'Delhi', state: 'Delhi' },
    insights: {
      demandLevel: 'Medium',
      trendingSkills: [
        { skill: 'Figma', growth: 40, priority: 'High' },
        { skill: 'Design Systems', growth: 35, priority: 'High' },
        { skill: 'Prototyping', growth: 20, priority: 'Medium' },
        { skill: 'User Research', growth: 25, priority: 'Medium' }
      ],
      salaryTrends: {
        average: 750000,
        median: 700000,
        range: { min: 350000, max: 1500000 },
        growth: 15,
        currency: 'INR'
      },
      topCompanies: [
        { name: 'Zomato', openings: 15, avgSalary: 900000 },
        { name: 'Swiggy', openings: 12, avgSalary: 850000 },
        { name: 'PhonePe', openings: 10, avgSalary: 950000 }
      ],
      jobVolume: {
        totalJobs: 280,
        newJobsThisWeek: 18,
        newJobsThisMonth: 75,
        growthRate: 12
      }
    }
  }
];

const seedJobMarketData = async () => {
  try {
    // Clear existing data
    await JobPosting.deleteMany({});
    await MarketInsight.deleteMany({});
    console.log('Cleared existing job market data');
    
    // Insert job postings
    await JobPosting.insertMany(jobPostings);
    console.log(`Seeded ${jobPostings.length} job postings`);
    
    // Insert market insights
    await MarketInsight.insertMany(marketInsights);
    console.log(`Seeded ${marketInsights.length} market insights`);
    
    return true;
  } catch (error) {
    console.error('Error seeding job market data:', error);
    return false;
  }
};

module.exports = { seedJobMarketData, jobPostings, marketInsights };