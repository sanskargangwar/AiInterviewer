🎯 InterviewPilot AI

An AI-powered Mock Interview Platform that analyzes resumes, generates personalized technical interview questions, conducts voice-based interviews, and evaluates candidate responses using a locally hosted Large Language Model (Llama 3.1 via Ollama).

📌 Table of Contents
Overview
Key Features
Tech Stack
System Architecture
Folder Structure
Installation
Ollama Setup
Environment Variables
Running the Project
Project Control Flow
Resume Analysis Flow
Interview Flow
Voice Recognition Flow
Database Design
API Endpoints
Security
Troubleshooting
Future Improvements
Deployment
Author
🧭 Overview

InterviewPilot AI is an enterprise-style AI Mock Interview Platform designed to simulate real technical interviews.
Unlike traditional interview platforms that rely on predefined question banks, InterviewPilot AI dynamically generates interview questions based on the candidate's uploaded resume.
Instead of sending sensitive resume data to cloud AI providers, the application performs all AI inference locally using Ollama + Llama 3.1, providing:

Complete data privacy
No API costs
Faster local inference
Offline AI capability

🎯 Use Cases
Software Engineering Interview Practice
Campus Placement Preparation
Technical Hiring Simulation
Career Coaching
Coding Bootcamps
University Training Programs
Internal Employee Assessment

✨ Key Features
Category	Features
Authentication	Register, Login, JWT Authentication
Resume	PDF Upload, Resume Parsing, AI Resume Analysis
Interview	AI Generated Questions, Personalized Interviews, Timer Based Questions
Voice	Voice Interview using Web Speech API
AI Evaluation	Confidence Score, Communication Score, Technical Accuracy Score
Reports	Interview History, Analytics Dashboard
Database	MongoDB
AI	Ollama + Llama 3.1
UI	Responsive React + Tailwind CSS
🛠 Tech Stack
Frontend
React.js
Tailwind CSS
Axios
React Router
Web Speech API
Backend
Node.js
Express.js
JWT Authentication
Multer
PDF Parser
Database
MongoDB
AI
Ollama
Llama 3.1 (8B)
Development Tools
VS Code
Git
GitHub
Postman
🏗 System Architecture
                    User
                      │
                      ▼
      React Frontend (Tailwind CSS)
                      │
           Axios REST API Calls
                      │
                      ▼
        Express.js Backend Server
                      │
      ┌───────────────┼───────────────┐
      │               │               │
      ▼               ▼               ▼
 Authentication   MongoDB        Ollama API
      │               │               │
      ▼               ▼               ▼
 JWT Middleware   User Data      Llama 3.1 Model
                      │
                      ▼
              AI Generated Response
                      │
                      ▼
          Backend Response to React
                      │
                      ▼
             UI Updates Automatically

🚀 Installation

Clone the repository:

git clone https://github.com/your-username/InterviewPilot-AI.git

Move into the project directory:

cd InterviewPilot-AI

Install backend dependencies:

cd server
npm install

Install frontend dependencies:

cd ../client
npm install
🦙 Ollama & Llama 3.1 Setup
Step 1: Install Ollama

Download and install Ollama from:

https://ollama.com/download

Verify installation:

ollama --version

Start the Ollama server:

ollama serve

Download the Llama 3.1 model:

ollama pull llama3.1:8b

Run the model:

ollama run llama3.1:8b

List installed models:

ollama list

Remove a model:

ollama rm llama3.1:8b

Important: Keep the ollama serve process running while using the application.

🔑 Environment Variables

Create a .env file inside the server folder.

PORT=8000
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/interviewpilot

JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
▶️ Running the Project

Open three separate terminals:

Terminal 1 – Start Ollama
ollama serve
Terminal 2 – Start Backend
cd server
npm run dev
Terminal 3 – Start Frontend
cd client
npm run dev
🗄️ Database Collections
Users
Interviews
Questions
Reports
Transactions (if payments are enabled)
🔐 Security
JWT Authentication
Protected Routes
Password Hashing (bcrypt)
Input Validation
Secure REST APIs
Role-based Access Control (if applicable)
📌 Common Issues
Problem	Solution
Ollama not responding	Run ollama serve
Model not found	Run ollama pull llama3.1:8b
MongoDB connection error	Check MONGO_URI
JWT error	Verify JWT_SECRET
Speech Recognition not working	Use Google Chrome and allow microphone access
CORS error	Verify CLIENT_URL and backend CORS configuration
Note: Ollama runs locally and cannot be accessed by cloud services like Render or Vercel. For production deployments, replace the local Ollama integration with a hosted LLM API (such as OpenRouter, Gemini, or OpenAI), or host Ollama on your own server or virtual machine that exposes an accessible endpoint.

👨‍💻 Author

Sanskar Gangwar

GitHub: https://github.com/sanskargangwar
LinkedIn: https://www.linkedin.com/in/sanskar-gangwar-b061192a9/
Email: sanskargangwar@gmail.com
