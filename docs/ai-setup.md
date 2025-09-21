# AI Integration Setup Guide

## Overview
CareerAI Navigator supports multiple AI providers with automatic fallback. This guide covers setup for each option.

## AI Provider Options

### 1. OpenAI (Recommended)
**Best for**: High-quality responses, advanced reasoning
**Cost**: Pay-per-use with free trial credits

#### Setup Steps:
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create account and verify phone number
3. Navigate to API Keys section
4. Create new API key
5. Add to your `.env` file:
   ```
   OPENAI_API_KEY=sk-proj-your-api-key-here
   ```

#### Free Tier:
- $5 in free credits for new users
- GPT-3.5-turbo: ~$0.0015 per 1K tokens
- Rate limit: 3 requests/minute (free tier)

### 2. HuggingFace (Free Alternative)
**Best for**: Free usage, open-source models
**Cost**: Free tier available

#### Setup Steps:
1. Go to [HuggingFace](https://huggingface.co/)
2. Create account
3. Go to Settings > Access Tokens
4. Create new token with "Read" permissions
5. Add to your `.env` file:
   ```
   HUGGINGFACE_API_KEY=hf_your-token-here
   ```

#### Free Tier:
- 1,000 requests/month
- Multiple model options
- Community-supported models

### 3. Local Fallback (Always Available)
**Best for**: Development, offline usage
**Cost**: Free

No setup required - uses rule-based responses when no API keys are configured.

## Configuration

### Environment Variables
Add these to your `server/.env` file:

```env
# Primary AI Provider
OPENAI_API_KEY=your_openai_key_here

# Fallback AI Provider  
HUGGINGFACE_API_KEY=your_huggingface_key_here

# Optional: Force specific provider
# AI_PROVIDER=openai  # openai, huggingface, or local
```

### Provider Priority
The system automatically selects providers in this order:
1. OpenAI (if API key available)
2. HuggingFace (if API key available)  
3. Local fallback (always available)

## Usage Examples

### Basic Career Advice
```javascript
const aiService = new AIService();

// Generate career advice
const advice = await aiService.generateCareerAdvice(userProfile, 
  "What career should I choose based on my love for mathematics?"
);

console.log(advice.response);
console.log(`Provider used: ${advice.provider}`);
```

### Resume Analysis
```javascript
// Analyze resume
const analysis = await aiService.analyzeResume(resumeText);
console.log(analysis.response);
```

### Learning Path Generation
```javascript
// Create learning path
const learningPath = await aiService.generateLearningPath(
  ['python', 'statistics'], 
  'Data Scientist'
);
console.log(learningPath.response);
```

## API Rate Limits

### OpenAI
- **Free Tier**: 3 requests/minute
- **Paid Tier**: 3,500 requests/minute (Tier 1)
- **Tokens**: Max 4,096 tokens per request (GPT-3.5-turbo)

### HuggingFace
- **Free Tier**: 1,000 requests/month
- **Rate Limit**: 10 requests/minute
- **Model Limits**: Varies by model

## Cost Estimation

### OpenAI Costs (GPT-3.5-turbo)
- **Input**: $0.0015 per 1K tokens
- **Output**: $0.002 per 1K tokens
- **Average Career Advice**: ~500 tokens = $0.0015
- **1000 users/month**: ~$15-30/month

### Development Budget Planning
- **Prototype Phase**: Free tiers sufficient
- **Testing Phase**: $10-20/month
- **Production Phase**: $50-200/month (depending on usage)

## Error Handling

The AI service includes automatic fallback:

```javascript
// If OpenAI fails, tries HuggingFace
// If HuggingFace fails, uses local responses
// Always returns a response
```

## Security Best Practices

1. **API Key Security**:
   ```bash
   # Never commit API keys to git
   echo "*.env" >> .gitignore
   ```

2. **Rate Limiting**:
   ```javascript
   // Implement request throttling
   const rateLimiter = rateLimit({
     windowMs: 60 * 1000, // 1 minute
     max: 10 // 10 requests per minute
   });
   ```

3. **Input Validation**:
   ```javascript
   // Validate and sanitize user inputs
   const cleanPrompt = prompt.substring(0, 1000); // Limit length
   ```

## Monitoring Usage

### OpenAI Usage Tracking
1. Go to OpenAI Dashboard
2. Check "Usage" section for token consumption
3. Set up billing alerts

### HuggingFace Usage Tracking
1. Check HuggingFace account dashboard
2. Monitor monthly request count

## Testing

### Health Check
```bash
# Test AI service
curl -X GET http://localhost:5000/api/health
```

### Manual Testing
```javascript
// Test different providers
const aiService = new AIService();

// Force specific provider
const response = await aiService.makeRequest(
  "Hello, how are you?", 
  "openai" // or "huggingface" or "local"
);
```

## Troubleshooting

### Common Issues

1. **"Invalid API Key"**
   - Verify key format and permissions
   - Check for extra spaces/characters

2. **"Rate limit exceeded"**
   - Wait for rate limit reset
   - Implement request throttling

3. **"Model not found"**
   - Verify model name in API calls
   - Check provider documentation

### Debug Mode
Enable debug logging:
```env
LOG_LEVEL=debug
```

## Upgrading to Production

### OpenAI Production Setup
1. Add payment method to OpenAI account
2. Increase rate limits by upgrading tier
3. Monitor usage and costs
4. Implement proper error handling

### HuggingFace Pro Setup
1. Upgrade to Pro account for higher limits
2. Consider dedicated endpoints for consistent performance

## Future Enhancements

### Planned Features
1. **Custom Model Training**: Train models on career guidance data
2. **Multi-language Support**: Support for Indian languages
3. **Context Memory**: Maintain conversation context
4. **A/B Testing**: Compare different AI providers

### Integration Roadmap
1. **Phase 1**: Basic AI integration (Current)
2. **Phase 2**: Advanced prompt engineering
3. **Phase 3**: Custom model fine-tuning
4. **Phase 4**: Multi-modal AI (text + voice)

## Resources

- [OpenAI Documentation](https://platform.openai.com/docs)
- [HuggingFace API Docs](https://huggingface.co/docs/api-inference/index)
- [Best Practices for AI Integration](https://docs.openai.com/docs/guides/production-best-practices)