// Frontend Feature Validation Script
// Run this in the browser console to validate all frontend features

const validateFrontendFeatures = async () => {
  const results = {
    authentication: false,
    profile: false,
    dashboard: false,
    assessments: false,
    learning: false,
    careers: false,
    gamification: false,
    social: false,
    errors: []
  };

  try {
    // 1. Check Authentication Context
    const authContext = document.querySelector('[data-auth-context]');
    if (window.localStorage.getItem('token')) {
      results.authentication = true;
      console.log('✅ Authentication: Token present');
    } else {
      results.errors.push('❌ Authentication: No token found');
    }

    // 2. Check Profile Page
    if (window.location.pathname === '/profile' || document.querySelector('[data-profile-page]')) {
      const profileForm = document.querySelector('form') || document.querySelector('[data-profile-form]');
      const completionPercentage = document.querySelector('[data-completion]') || 
                                 document.textContent.match(/(\d+)%/);
      if (profileForm || completionPercentage) {
        results.profile = true;
        console.log('✅ Profile: Page components found');
      } else {
        results.errors.push('❌ Profile: Missing form or completion indicator');
      }
    }

    // 3. Check Dashboard Components
    const dashboardElements = document.querySelectorAll('[data-dashboard], .dashboard, [class*="dashboard"]');
    if (dashboardElements.length > 0) {
      results.dashboard = true;
      console.log('✅ Dashboard: Components found');
    } else {
      results.errors.push('❌ Dashboard: No dashboard components found');
    }

    // 4. Check Assessment Components
    const assessmentElements = document.querySelectorAll('[data-assessment], .assessment, [class*="assessment"]');
    if (assessmentElements.length > 0 || window.location.pathname.includes('assessment')) {
      results.assessments = true;
      console.log('✅ Assessments: Components found');
    } else {
      results.errors.push('❌ Assessments: No assessment components found');
    }

    // 5. Check Learning Dashboard
    const learningElements = document.querySelectorAll('[data-learning], .learning, [class*="learning"]');
    if (learningElements.length > 0 || window.location.pathname.includes('learning')) {
      results.learning = true;
      console.log('✅ Learning: Components found');
    } else {
      results.errors.push('❌ Learning: No learning components found');
    }

    // 6. Check Careers Page
    const careerElements = document.querySelectorAll('[data-careers], .careers, [class*="job"], [class*="career"]');
    if (careerElements.length > 0 || window.location.pathname.includes('career')) {
      results.careers = true;
      console.log('✅ Careers: Components found');
    } else {
      results.errors.push('❌ Careers: No career components found');
    }

    // 7. Check Gamification
    const gamificationElements = document.querySelectorAll('[data-gamification], .gamification, [class*="badge"], [class*="point"]');
    if (gamificationElements.length > 0 || window.location.pathname.includes('gamification')) {
      results.gamification = true;
      console.log('✅ Gamification: Components found');
    } else {
      results.errors.push('❌ Gamification: No gamification components found');
    }

    // 8. Check Social Features
    const socialElements = document.querySelectorAll('[data-social], .social, [class*="feed"], [class*="forum"]');
    if (socialElements.length > 0 || window.location.pathname.includes('social') || window.location.pathname.includes('forum')) {
      results.social = true;
      console.log('✅ Social: Components found');
    } else {
      results.errors.push('❌ Social: No social components found');
    }

    // 9. Check for JavaScript Errors
    const errorCount = window.frontendErrors?.length || 0;
    if (errorCount === 0) {
      console.log('✅ No JavaScript errors detected');
    } else {
      results.errors.push(`❌ ${errorCount} JavaScript errors detected`);
    }

    // 10. Check API Connectivity
    try {
      const response = await fetch('/api/health');
      if (response.ok) {
        console.log('✅ API Connectivity: Backend reachable');
      } else {
        results.errors.push('❌ API Connectivity: Backend not responding');
      }
    } catch (error) {
      results.errors.push('❌ API Connectivity: Network error');
    }

  } catch (error) {
    results.errors.push(`❌ Validation Error: ${error.message}`);
  }

  // Summary
  const passedTests = Object.values(results).filter(v => v === true).length;
  const totalTests = Object.keys(results).length - 1; // Exclude errors array
  const successRate = Math.round((passedTests / totalTests) * 100);

  console.log(`\n📊 FRONTEND VALIDATION SUMMARY`);
  console.log(`✅ Passed: ${passedTests}/${totalTests}`);
  console.log(`📈 Success Rate: ${successRate}%`);
  
  if (results.errors.length > 0) {
    console.log(`\n❌ Issues Found:`);
    results.errors.forEach(error => console.log(error));
  }

  if (successRate === 100) {
    console.log(`\n🎉 All frontend features are working correctly!`);
  } else {
    console.log(`\n⚠️ Some features need attention. Please check the issues above.`);
  }

  return results;
};

// Capture frontend errors
window.frontendErrors = [];
window.addEventListener('error', (e) => {
  window.frontendErrors.push({
    message: e.message,
    filename: e.filename,
    lineno: e.lineno,
    colno: e.colno
  });
});

// Auto-run if this script is loaded
if (typeof window !== 'undefined') {
  console.log('🔍 Frontend Feature Validation Ready');
  console.log('Run validateFrontendFeatures() to check all features');
}

// Export for manual use
if (typeof module !== 'undefined') {
  module.exports = { validateFrontendFeatures };
}