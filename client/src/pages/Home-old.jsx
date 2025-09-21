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
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-primary-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Your AI-Powered
              <span className="text-primary-600" style={{ display: 'block' }}>Career Navigator</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Discover your perfect career path with personalized AI guidance, 
              designed specifically for Indian students. Get insights that matter, 
              skills that count, and opportunities that fit.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="btn btn-primary text-lg px-8 py-3"
                  style={{ borderRadius: '0.5rem' }}
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn btn-primary text-lg px-8 py-3"
                    style={{ borderRadius: '0.5rem' }}
                  >
                    Start Your Journey
                  </Link>
                  <Link
                    to="/careers"
                    className="btn btn-outline text-lg px-8 py-3"
                    style={{ borderRadius: '0.5rem' }}
                  >
                    Explore Careers
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose CareerAI Navigator?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our AI-powered platform combines cutting-edge technology with deep understanding 
              of the Indian education system and job market.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="card hover:shadow-xl transition-shadow"
                style={{ textAlign: 'center' }}
              >
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-primary-100">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What Students Say
            </h2>
            <p className="text-lg text-gray-600">
              Real stories from students who found their path with CareerAI Navigator
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400" style={{ fill: 'currentColor' }} />
                  ))}
                </div>
                <p className="text-gray-600 mb-4" style={{ fontStyle: 'italic' }}>
                  "{testimonial.text}"
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-primary-600 font-semibold text-sm">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Discover Your Perfect Career?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of students who have already started their journey with CareerAI Navigator
          </p>
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn text-primary-600 bg-white hover:bg-gray-100 text-lg px-8 py-3"
                style={{ borderRadius: '0.5rem', fontWeight: '600' }}
              >
                Get Started Free
              </Link>
              <Link
                to="/careers"
                className="btn text-white border-white hover:bg-primary-700 text-lg px-8 py-3"
                style={{ borderRadius: '0.5rem', border: '2px solid white', background: 'transparent' }}
              >
                Learn More
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;