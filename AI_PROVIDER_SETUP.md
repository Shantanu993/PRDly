# Free AI Providers - Quick Setup Guide

This guide will help you quickly set up a FREE AI provider for the AI Product Manager project.

## 🏆 Recommended: Groq (Fastest & Easiest)

### Why Groq?

- ✅ Completely FREE
- ✅ 14,400 requests per day
- ✅ Very fast inference (faster than OpenAI)
- ✅ Simple API (OpenAI-compatible)
- ✅ No credit card required

### Setup Steps:

1. **Sign Up**
   - Go to https://console.groq.com
   - Click "Sign In" → "Sign up with Google" or GitHub
   - No credit card needed!

2. **Get API Key**
   - After login, click "API Keys" in left sidebar
   - Click "Create API Key"
   - Give it a name (e.g., "AI Product Manager")
   - Copy the key (starts with `gsk_...`)

3. **Configure .env**

   Edit `apps/api/.env`:

   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_your_actual_key_here
   AI_MODEL=llama-3.3-70b-versatile
   ```

4. **Done!** 🎉
   ```bash
   pnpm dev
   ```

### Available Models:

- `llama-3.3-70b-versatile` - Best overall (RECOMMENDED)
- `llama-3.1-8b-instant` - Faster, good quality
- `mixtral-8x7b-32768` - Good for long contexts
- `gemma2-9b-it` - Lightweight option

---

## 🔧 Alternative: Ollama (Run Locally - No Internet!)

### Why Ollama?

- ✅ 100% FREE forever
- ✅ No rate limits
- ✅ Works offline
- ✅ Privacy - data never leaves your computer
- ❌ Requires decent hardware (8GB+ RAM)

### Setup Steps:

1. **Install Ollama**
   - Windows: Download from https://ollama.ai/download
   - Mac: `brew install ollama`
   - Linux: `curl -fsSL https://ollama.ai/install.sh | sh`

2. **Pull a Model**

   ```bash
   ollama pull llama3.1:8b
   ```

   Other recommended models:
   - `llama3.1:8b` - 4.7GB, good quality
   - `llama3.2:3b` - 2GB, faster
   - `phi3:mini` - 2.3GB, very fast

3. **Start Server**

   ```bash
   ollama serve
   ```

   Keep this terminal open while using the app!

4. **Configure .env**

   Edit `apps/api/.env`:

   ```env
   AI_PROVIDER=ollama
   AI_MODEL=llama3.1:8b
   OLLAMA_BASE_URL=http://localhost:11434
   ```

5. **Done!** 🎉

---

## 🤗 Alternative: Hugging Face Inference API

### Why Hugging Face?

- ✅ FREE tier available
- ✅ Many models to choose from
- ✅ No credit card required
- ❌ Can be slower
- ❌ Rate limited (150 requests/hour in free tier)

### Setup Steps:

1. **Sign Up**
   - Go to https://huggingface.co/join
   - Sign up (free)

2. **Get Token**
   - Go to https://huggingface.co/settings/tokens
   - Click "New token"
   - Name: "AI Product Manager"
   - Role: "read"
   - Copy token (starts with `hf_...`)

3. **Configure .env**

   Edit `apps/api/.env`:

   ```env
   AI_PROVIDER=huggingface
   HUGGINGFACE_API_KEY=hf_your_token_here
   AI_MODEL=meta-llama/Meta-Llama-3-8B-Instruct
   ```

4. **Done!** 🎉

---

## 💎 Alternative: Together AI

### Why Together AI?

- ✅ $25 FREE credits upon signup
- ✅ Fast inference
- ✅ Many models available
- ⚠️ Requires credit card (but free credits!)

### Setup Steps:

1. **Sign Up**
   - Go to https://www.together.ai
   - Click "Start building"
   - Sign up with Google/GitHub

2. **Get API Key**
   - Go to Settings → API Keys
   - Click "Create new key"
   - Copy the key

3. **Configure .env**

   Edit `apps/api/.env`:

   ```env
   AI_PROVIDER=together
   TOGETHER_API_KEY=your_key_here
   AI_MODEL=meta-llama/Llama-3-70b-chat-hf
   ```

4. **Done!** 🎉

---

## 📊 Comparison Table

| Provider        | Cost        | Speed  | Quality  | Rate Limit  | Setup Time |
| --------------- | ----------- | ------ | -------- | ----------- | ---------- |
| **Groq**        | FREE        | ⚡⚡⚡ | ⭐⭐⭐⭐ | 14,400/day  | 2 min      |
| **Ollama**      | FREE        | ⚡⚡   | ⭐⭐⭐⭐ | Unlimited   | 5 min      |
| **HuggingFace** | FREE        | ⚡     | ⭐⭐⭐   | 150/hour    | 3 min      |
| **Together**    | $25 credits | ⚡⚡⚡ | ⭐⭐⭐⭐ | Pay-per-use | 3 min      |

---

## 🎯 Recommendation

### For Most Users:

**→ Use Groq** - Best balance of speed, quality, and ease

### If You Want Privacy/Offline:

**→ Use Ollama** - Runs completely on your machine

### If You're Technical:

**→ Try both!** Use Ollama for development, Groq for production

---

## 🔧 Testing Your Setup

After configuration, test your AI provider:

```bash
# Start the backend only
pnpm api:dev
```

Check the logs for:

- ✅ "Server running on port 4000"
- ✅ No AI-related errors

If you see errors:

1. Check your API key is correct
2. Verify `AI_PROVIDER` matches your chosen service
3. For Ollama: ensure `ollama serve` is running

---

## 🆘 Troubleshooting

### "API Key Invalid" Error

- Double-check you copied the full API key
- Ensure no extra spaces before/after the key
- Verify the key hasn't expired

### Groq: "Rate Limit Exceeded"

- You've hit the daily limit (14,400 requests)
- Wait until tomorrow, or switch to Ollama temporarily

### Ollama: "Connection Refused"

- Make sure `ollama serve` is running
- Check firewall isn't blocking port 11434
- Try: `ollama list` to verify installation

### HuggingFace: "Model Loading" Error

- Some models take time to "wake up"
- Wait 30-60 seconds and try again
- Try a different model if persistent

---

## 💡 Pro Tips

1. **Use Ollama for Development**
   - No API calls = no rate limits
   - Work offline on trains, planes, etc.
   - Switch to Groq for production

2. **Generate JWT Secrets**

   ```bash
   # On Windows (PowerShell)
   -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})

   # On Mac/Linux
   openssl rand -base64 32
   ```

3. **Monitor API Usage**
   - Groq: Check dashboard at console.groq.com
   - Track your daily usage to stay within limits

---

## 🚀 Next Steps

After setting up your AI provider:

1. ✅ Run the setup script: `setup.bat` (Windows) or `bash setup.sh` (Mac/Linux)
2. ✅ Start the app: `pnpm dev`
3. ✅ Visit http://localhost:3000
4. ✅ Create your first project!

---

Need more help? Check the main [SETUP_GUIDE.md](SETUP_GUIDE.md) for full setup instructions.
