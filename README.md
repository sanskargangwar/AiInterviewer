# 🎯 InterviewPilot AI

An AI-powered Mock Interview Platform that analyzes resumes, generates personalized technical interview questions, conducts voice-based interviews, and evaluates candidate responses using a locally hosted **Llama 3.1** model via **Ollama**.

---

## ✨ Features

- 🔐 Secure User Authentication (JWT)
- 📄 Resume Upload & AI Resume Analysis
- 🤖 Personalized Interview Question Generation
- 🎤 Voice-Based Interview using Web Speech API
- ⏱️ Timer-Based Technical Interviews
- 📊 AI Answer Evaluation & Performance Report
- 📚 Interview History & Analytics
- 💻 Responsive UI with Tailwind CSS
- 🦙 Local AI Inference using Ollama + Llama 3.1

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Axios
- React Router
- Web Speech API

### Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Multer

### AI
- Ollama
- Llama 3.1 (8B)

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/sanskargangwar/AiInterviewer.git
cd AiInterviewer
```

### 2. Install Dependencies

**Backend**

```bash
cd server
npm install
```

**Frontend**

```bash
cd ../client
npm install
```

---

## 🦙 Ollama Setup

### Install Ollama

Download from:

https://ollama.com/download

Verify installation

```bash
ollama --version
```

Start Ollama

```bash
ollama serve
```

Download Llama 3.1

```bash
ollama pull llama3.1:8b
```

Run the model

```bash
ollama run llama3.1:8b
```

List installed models

```bash
ollama list
```

> **Note:** Keep `ollama serve` running while using the application.

---

## 🔑 Environment Variables

Create a `.env` file inside the **server** folder.

```env
PORT=8000

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret_key

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
```

---

## ▶️ Run the Project

Open **3 terminals**.

### Terminal 1

```bash
ollama serve
```

### Terminal 2

```bash
cd server
npm run dev
```

### Terminal 3

```bash
cd client
npm run dev
```

Open:

```
http://localhost:5173
```

---

## 🔄 Project Workflow

```text
User
   │
   ▼
React Frontend
   │
Axios API Request
   │
Express Backend
   │
JWT Authentication
   │
Controller
   ├───────────────┐
   │               │
MongoDB       Ollama (Llama 3.1)
   │               │
   └──────► AI Response
                 │
            Backend Response
                 │
          React UI Updates
```

---

## 📂 Database Collections

- Users
- Interviews
- Questions
- Reports

---

## 🔐 Security

- JWT Authentication
- Password Hashing (bcrypt)
- Protected Routes
- Input Validation
- Secure REST APIs

---

## ⚠️ Common Issues

| Problem | Solution |
|---------|----------|
| Ollama not running | `ollama serve` |
| Model not found | `ollama pull llama3.1:8b` |
| MongoDB error | Check `MONGO_URI` |
| JWT error | Verify `JWT_SECRET` |
| Speech Recognition | Use Google Chrome and allow microphone permission |

---



> **Note:** Ollama runs locally and cannot be deployed directly on Render or Vercel. For production deployment, replace Ollama with a cloud-based LLM API (OpenRouter, Gemini, or OpenAI) or host Ollama on a dedicated server.

---

## 👨‍💻 Author

**Sanskar Gangwar**

- 📧 Email: sanskargangwar@gmail.com
- 💼 LinkedIn: https://www.linkedin.com/in/sanskar-gangwar-b061192a9/
- 💻 GitHub: https://github.com/sanskargangwar

---

⭐ **If you found this project useful, don't forget to star the repository!**
