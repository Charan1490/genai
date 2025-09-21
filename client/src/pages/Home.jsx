import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Brain, 
  Target, 
  Users, 
  TrendingUp, 
  BookOpen, 
  Gamepad2,
  Star,
  CheckCircle 
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <Brain className="w-8 h-8 text-primary-600" />,
      title: "AI-Powered Insights",
      description: "Get personalized career recommendations based on your skills, interests, and market trends."
    },
    {
      icon: <Target className="w-8 h-8 text-primary-600" />,
      title: "Smart Career Matching",
      description: "Discover careers that align with your personality and aspirations through advanced matching algorithms."
    },
    {
      icon: <BookOpen className="w-8 h-8 text-primary-600" />,
      title: "Personalized Learning",
      description: "Access curated learning paths and skill development resources tailored to your career goals."
    },
    {
      icon: <Gamepad2 className="w-8 h-8 text-primary-600" />,
      title: "Gamified Experience",
      description: "Engage with interactive career simulations and challenges to explore different professions."
    },
    {
      icon: <Users className="w-8 h-8 text-primary-600" />,
      title: "Cultural Context",
      description: "Get advice that understands Indian family dynamics, regional opportunities, and cultural considerations."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-primary-600" />,
      title: "Market Intelligence",
      description: "Stay updated with real-time job market data and emerging career opportunities in India."
    }
  ];

  const stats = [
    { number: "10,000+", label: "Career Paths Explored" },
    { number: "500+", label: "Skills Assessed" },
    { number: "50+", label: "Industry Partnerships" },
    { number: "95%", label: "Student Satisfaction" }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Delhi",
      text: "CareerAI Navigator helped me discover my passion for data science. The personalized learning path was exactly what I needed!",
      rating: 5
    },
    {
      name: "Rahul Verma",
      location: "Bangalore",
      text: "The AI recommendations were spot-on. I'm now pursuing software engineering and couldn't be happier with my choice.",
      rating: 5
    },
    {
      name: "Anita Patel",
      location: "Mumbai",
      text: "Finally, a career guidance platform that understands Indian students and family expectations. Highly recommended!",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-primary opacity-5"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float-delayed"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float"></div>
        
        <div className="relative py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="text-center">
              <div className="mb-8 flex justify-center">
                <div className="glass-card p-4 inline-flex items-center space-x-3 border border-primary-200">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                    <Brain className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-primary-700 font-semibold text-lg">AI-Powered Career Intelligence</span>
                </div>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
                Your Future
                <span className="bg-gradient-primary bg-clip-text text-transparent block">
                  Starts Here
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-700 mb-12 max-w-4xl mx-auto leading-relaxed font-medium">
                Discover your perfect career path with personalized AI guidance, 
                designed specifically for Indian students. Get insights that matter, 
                skills that count, and opportunities that align with your dreams.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="btn btn-primary btn-lg group"
                  >
                    <span>Continue Your Journey</span>
                    <TrendingUp className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn btn-primary btn-lg group"
                    >
                      <span>Start Your Journey</span>
                      <Target className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
                    </Link>
                    <Link
                      to="/careers"
                      className="btn btn-secondary btn-lg group"
                    >
                      <BookOpen className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                      <span>Explore Careers</span>
                    </Link>
                  </>
                )}
              </div>
              
              <div className="mt-16 flex justify-center items-center space-x-8 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-success-600" />
                  <span>Free Assessment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-success-600" />
                  <span>AI-Powered Insights</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-success-600" />
                  <span>Personalized Guidance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center mb-20">
            <div className="inline-flex items-center space-x-2 glass-card px-6 py-3 mb-6 border border-primary-200">
              <Star className="w-5 h-5 text-primary-600" />
              <span className="text-primary-700 font-semibold">Premium Features</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Why Choose 
              <span className="bg-gradient-primary bg-clip-text text-transparent"> CareerAI Navigator?</span>
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Our AI-powered platform combines cutting-edge technology with deep understanding 
              of the Indian education system and job market to deliver unparalleled career guidance.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="modern-card group hover:scale-105 transition-all duration-300"
              >
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                    <div className="text-white">
                      {React.cloneElement(feature.icon, { className: "w-8 h-8" })}
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-center leading-relaxed">
                  {feature.description}
                </p>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-primary opacity-0 group-hover:opacity-100 transition-opacity rounded-b-2xl"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary"></div>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full filter blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Trusted by Students Across India
            </h2>
            <p className="text-white/80 text-lg">
              Join thousands who have already transformed their careers
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="glass-card p-6 bg-white/10 border-white/20 hover:bg-white/20 transition-all duration-300">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform">
                    {stat.number}
                  </div>
                  <div className="text-white/90 font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center mb-20">
            <div className="inline-flex items-center space-x-2 glass-card px-6 py-3 mb-6 border border-success-200">
              <Users className="w-5 h-5 text-success-600" />
              <span className="text-success-700 font-semibold">Student Success Stories</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              What Students 
              <span className="bg-gradient-primary bg-clip-text text-transparent"> Say</span>
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Real stories from students who found their path with CareerAI Navigator and 
              transformed their career journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="glass-card group hover:scale-105 transition-all duration-300 border border-white/30">
                <div className="flex mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-warning-500 fill-current" />
                  ))}
                </div>
                <blockquote className="text-gray-700 mb-6 leading-relaxed font-medium text-lg italic">
                  "{testimonial.text}"
                </blockquote>
                <div className="flex items-center">
                  <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <span className="text-white font-bold text-lg">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">{testimonial.name}</div>
                    <div className="text-gray-600 font-medium">{testimonial.location}</div>
                  </div>
                </div>
                <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Star className="w-16 h-16 text-primary-600" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary"></div>
        <div className="absolute inset-0 bg-black/10"></div>
        
        {/* Animated background elements */}
        <div className="absolute top-1/4 left-0 w-72 h-72 bg-white/10 rounded-full filter blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-0 w-72 h-72 bg-white/10 rounded-full filter blur-3xl animate-float-delayed"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full filter blur-3xl animate-pulse"></div>
        
        <div className="relative max-w-5xl mx-auto text-center px-6 sm:px-8 lg:px-12">
          <div className="glass-card bg-white/10 border-white/20 p-12 md:p-16">
            <div className="flex justify-center mb-8">
              <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-sm">
                <Brain className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Discover Your 
              <span className="block">Perfect Career?</span>
            </h2>
            
            <p className="text-xl md:text-2xl text-white/90 mb-12 leading-relaxed max-w-3xl mx-auto">
              Join thousands of students who have already started their journey with CareerAI Navigator. 
              Your future starts with one click.
            </p>
            
            {!isAuthenticated && (
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link
                  to="/register"
                  className="btn btn-lg bg-white text-primary-700 hover:bg-gray-100 font-bold shadow-2xl group border-0"
                >
                  <span>Get Started Free</span>
                  <Target className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
                </Link>
                <Link
                  to="/careers"
                  className="btn btn-lg bg-transparent text-white border-2 border-white hover:bg-white/10 font-bold group"
                >
                  <BookOpen className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                  <span>Explore Careers</span>
                </Link>
              </div>
            )}
            
            <div className="mt-12 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-8 text-white/80">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-success-400" />
                <span className="font-medium">100% Free to Start</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-success-400" />
                <span className="font-medium">AI-Powered Analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-success-400" />
                <span className="font-medium">Instant Results</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;