
# FitSyn AI Coach - Deployment Guide

This application is a high-performance AI fitness coach powered by Google's Gemini models.

## 🚀 Quick Deployment to Vercel

1. **Get your API Key**:
   - Visit [Google AI Studio](https://aistudio.google.com/).
   - Click "Get API key" and copy your key.

2. **Upload to GitHub**:
   - Create a new repository and push all files in this directory.

3. **Deploy on Vercel**:
   - Import your repo to Vercel.
   - Go to **Settings > Environment Variables**.
   - Add a new variable:
     - **Key**: `API_KEY`
     - **Value**: `[Your-Gemini-API-Key]`
   - Click **Deploy**.

## 🛠 Tech Stack
- **AI Engine**: Google Gemini 3 Flash (Text) & Gemini 2.5 Flash (Images).
- **Frontend**: React (ESM) with Tailwind CSS.
- **Icons**: FontAwesome.
- **Hosting**: Vercel (Optimized via `vercel.json`).

## 📁 Project Structure
- `App.tsx`: Main application logic and AI orchestration.
- `components/`: UI modules for Biometrics and Settings.
- `utils/`: Audio processing for future voice features.
- `vercel.json`: Routing configuration for Single Page App support.
