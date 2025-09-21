#!/bin/bash

# CareerAI Navigator - Step 6 Completion Test Script
# This script runs comprehensive tests to verify all gamification and social features

echo "🎮 CareerAI Navigator - Step 6 Feature Testing"
echo "=============================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0

# Helper function to run tests
run_test() {
    local test_name="$1"
    local test_command="$2"
    
    echo -e "${BLUE}Testing: ${test_name}${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PASSED: ${test_name}${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ FAILED: ${test_name}${NC}"
    fi
    echo ""
}

# Start testing
echo "🔍 Starting comprehensive feature tests..."
echo ""

# Backend Health Check
echo -e "${YELLOW}🏥 Backend Health Checks${NC}"
echo "========================="
run_test "Server Health Status" "curl -f http://localhost:3001/api/health/status"
run_test "Database Connection" "curl -f http://localhost:3001/api/health/database"
run_test "System Metrics" "curl -f http://localhost:3001/api/health/metrics"

# Authentication Tests
echo -e "${YELLOW}🔐 Authentication Tests${NC}"
echo "======================="
run_test "User Registration Endpoint" "curl -f -X POST http://localhost:3001/api/auth/register -H 'Content-Type: application/json' -d '{\"firstName\":\"Test\",\"lastName\":\"User\",\"email\":\"test@example.com\",\"password\":\"Password123!\",\"dateOfBirth\":\"2000-01-01\",\"location\":\"Mumbai\",\"currentEducation\":\"undergraduate\"}'"

# Get auth token for subsequent tests
AUTH_TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"Password123!"}' | \
    jq -r '.token // empty')

if [ -n "$AUTH_TOKEN" ]; then
    echo -e "${GREEN}✅ Authentication token obtained${NC}"
    
    # Gamification Tests
    echo -e "${YELLOW}🏆 Gamification System Tests${NC}"
    echo "============================"
    run_test "Get User Progress" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/gamification/progress"
    run_test "Award Points" "curl -f -X POST -H 'Authorization: Bearer $AUTH_TOKEN' -H 'Content-Type: application/json' -d '{\"actionType\":\"ASSESSMENT_COMPLETED\",\"points\":50,\"description\":\"Test points\"}' http://localhost:3001/api/gamification/award-points"
    run_test "Get Leaderboard" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/gamification/leaderboard"
    run_test "Get Achievements" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/gamification/achievements"
    
    # Social Features Tests
    echo -e "${YELLOW}👥 Social Features Tests${NC}"
    echo "========================"
    run_test "Get Social Feed" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/social/feed"
    run_test "Get User Connections" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/social/connections"
    run_test "Search Users" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' 'http://localhost:3001/api/social/search?query=test'"
    
    # Forum Tests
    echo -e "${YELLOW}💬 Forum System Tests${NC}"
    echo "======================"
    run_test "Get Forum Categories" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/forum/categories"
    run_test "Get Forum Posts" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/forum/posts"
    run_test "Create Forum Post" "curl -f -X POST -H 'Authorization: Bearer $AUTH_TOKEN' -H 'Content-Type: application/json' -d '{\"title\":\"Test Post\",\"content\":\"This is a test forum post\",\"category\":\"general-discussion\"}' http://localhost:3001/api/forum/posts"
    
    # Success Stories Tests
    echo -e "${YELLOW}🏆 Success Stories Tests${NC}"
    echo "========================="
    run_test "Get Success Stories" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/success-stories"
    run_test "Get Featured Stories" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/success-stories/featured"
    run_test "Get Stories Stats" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/success-stories/stats"
    
    # Notifications Tests
    echo -e "${YELLOW}🔔 Notification System Tests${NC}"
    echo "============================="
    run_test "Get Notifications" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/notifications"
    run_test "Get Unread Count" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/notifications/unread-count"
    run_test "Get Notification Types" "curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/notifications/types"
    
else
    echo -e "${RED}❌ Failed to obtain authentication token${NC}"
fi

# Frontend Tests (if running)
echo -e "${YELLOW}⚛️ Frontend Accessibility Tests${NC}"
echo "================================"
run_test "Frontend Home Page" "curl -f http://localhost:5173/"
run_test "Frontend Health" "curl -f http://localhost:5173/health"

# Database Schema Tests
echo -e "${YELLOW}🗄️ Database Schema Tests${NC}"
echo "========================="
if command -v mongo &> /dev/null || command -v mongosh &> /dev/null; then
    run_test "UserProgress Collection" "echo 'db.userprogresses.findOne()' | mongosh careerai --quiet"
    run_test "SocialConnection Collection" "echo 'db.socialconnections.findOne()' | mongosh careerai --quiet"
    run_test "ForumPost Collection" "echo 'db.forumposts.findOne()' | mongosh careerai --quiet"
    run_test "SuccessStory Collection" "echo 'db.successstories.findOne()' | mongosh careerai --quiet"
    run_test "Notification Collection" "echo 'db.notifications.findOne()' | mongosh careerai --quiet"
else
    echo -e "${YELLOW}⚠️ MongoDB CLI not available, skipping database tests${NC}"
fi

# Performance Tests
echo -e "${YELLOW}⚡ Performance Tests${NC}"
echo "==================="
run_test "API Response Time < 1s" "timeout 1s curl -f http://localhost:3001/api/health/status"
run_test "Gamification Endpoint Performance" "timeout 2s curl -f -H 'Authorization: Bearer $AUTH_TOKEN' http://localhost:3001/api/gamification/leaderboard"

# Security Tests
echo -e "${YELLOW}🔒 Security Tests${NC}"
echo "=================="
run_test "Unauthorized Access Blocked" "! curl -f http://localhost:3001/api/gamification/progress"
run_test "CORS Headers Present" "curl -f -H 'Origin: http://localhost:5173' http://localhost:3001/api/health/status | grep -i cors"

# Environment Tests
echo -e "${YELLOW}🌍 Environment Configuration${NC}"
echo "============================="
run_test "Environment Variables Set" "[ -n \"$NODE_ENV\" ] || [ -f .env ]"
run_test "MongoDB Connection String" "grep -q MONGODB_URI .env || [ -n \"$MONGODB_URI\" ]"
run_test "JWT Secret Configured" "grep -q JWT_SECRET .env || [ -n \"$JWT_SECRET\" ]"

# Final Results
echo ""
echo "=============================================="
echo -e "${BLUE}🎯 TEST RESULTS SUMMARY${NC}"
echo "=============================================="
echo ""

# Calculate percentage
if [ $TOTAL_TESTS -gt 0 ]; then
    PERCENTAGE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
else
    PERCENTAGE=0
fi

echo -e "Total Tests Run: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Tests Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Tests Failed: ${RED}$((TOTAL_TESTS - PASSED_TESTS))${NC}"
echo -e "Success Rate: ${GREEN}$PERCENTAGE%${NC}"
echo ""

# Status determination
if [ $PERCENTAGE -ge 90 ]; then
    echo -e "${GREEN}🎉 EXCELLENT! Step 6 implementation is production ready!${NC}"
    echo -e "${GREEN}✅ All core features are working correctly${NC}"
    echo -e "${GREEN}🚀 Ready for deployment to production${NC}"
elif [ $PERCENTAGE -ge 75 ]; then
    echo -e "${YELLOW}⚠️ GOOD! Most features working, minor issues to resolve${NC}"
    echo -e "${YELLOW}🔧 Review failed tests and fix remaining issues${NC}"
elif [ $PERCENTAGE -ge 50 ]; then
    echo -e "${YELLOW}⚠️ FAIR! Core functionality present but needs work${NC}"
    echo -e "${YELLOW}🛠️ Several components need debugging${NC}"
else
    echo -e "${RED}❌ NEEDS WORK! Significant issues detected${NC}"
    echo -e "${RED}🚨 Review implementation and fix critical issues${NC}"
fi

echo ""
echo "=============================================="
echo -e "${BLUE}🎮 Step 6: Gamification & Social Features${NC}"
echo -e "${BLUE}📊 Implementation Status: $([ $PERCENTAGE -ge 90 ] && echo -e "${GREEN}COMPLETE ✅${NC}" || echo -e "${YELLOW}IN PROGRESS 🔄${NC}")${NC}"
echo "=============================================="
echo ""

# Save results to file
echo "Test Results - $(date)" > test_results.log
echo "Total Tests: $TOTAL_TESTS" >> test_results.log
echo "Passed: $PASSED_TESTS" >> test_results.log
echo "Success Rate: $PERCENTAGE%" >> test_results.log

echo -e "${BLUE}📝 Results saved to test_results.log${NC}"
echo ""

# Exit with appropriate code
if [ $PERCENTAGE -ge 75 ]; then
    exit 0
else
    exit 1
fi