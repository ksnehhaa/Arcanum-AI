Arcanum AI | AI-Powered Architectural Planning Platform

Transforming Natural Language Requirements into Intelligent Architectural Floor Plans. Arcanum AI is an AI-powered architectural planning platform that combines Generative AI, Ollama, Prompt Engineering, and Algorithmic Layout Generation to transform user-defined requirements into structured 2D architectural floor plans. 
The platform integrates locally running Large Language Models (LLMs) through Ollama for intelligent requirement processing and combines AI-generated structured data with algorithmic spatial planning to produce visual architectural layouts.

🚀 Key Features

AI-Powered Requirement Extraction: Uses Ollama-powered LLM integration to interpret natural-language prompts and extract architectural requirements.
Intelligent Floor Plan Generation: Converts processed requirements into structured architectural layouts.
Algorithmic Spatial Planning: Uses layout-generation algorithms to arrange rooms and architectural elements within the specified land area.
2D Floor Plan Visualization: Renders structured layout data into visual floor plans with room boundaries, labels, dimensions, and architectural elements.
Custom Architectural Preferences: Supports different building purposes, design styles, land dimensions, and user-defined requirements.
Project Management: Create, access, and manage architectural projects through a personalized dashboard and workspace.
User Authentication: Registration and login functionality with backend authentication.
Responsive Interface: Modern and interactive user interface for managing architectural designs.

🧠 AI & Planning Workflow

Arcanum AI follows an AI-assisted planning pipeline:
User Input: Accepts natural-language prompts, building purpose, architectural style, and land dimensions.
LLM Processing: Ollama runs the configured Large Language Model to interpret user requirements.
Structured Requirement Extraction: Converts interpreted requirements into structured architectural data.
Algorithmic Layout Generation: Processes room requirements, spatial constraints, and placement logic to generate a floor plan.
2D Rendering: The frontend transforms structured layout data into a visual architectural blueprint.
Project Management: Generated projects can be accessed and managed through the application workspace.

🛠️ Technology Stack

Category:
Technologies

Frontend:
React.js, JavaScript, HTML5, CSS3

Styling:
Tailwind CSS

Backend:
Node.js, Express.js

Database:
MongoDB, Mongoose

AI Integration:
Ollama, Large Language Models (LLMs)

AI Techniques:
Generative AI, Prompt Engineering, Structured Output Processing

Planning Engine:
Algorithmic Layout Generation, Spatial Planning

Authentication:
JWT, bcryptjs

Development Tools:
Git, GitHub, VS Code

🏗️ System Architecture

The application follows a frontend-backend architecture with an AI-assisted planning engine.

              USER INPUT
                   |
                   v
          REACT.JS FRONTEND
                   |
                   v
          NODE.JS / EXPRESS
                   |
          +--------+--------+
          |                 |
          v                 v
      OLLAMA AI        REQUIREMENT
       (LLM)           PROCESSING
          |                 |
          +--------+--------+
                   |
                   v
          STRUCTURED DATA
                   |
                   v
          LAYOUT GENERATION
          & SPATIAL PLANNING
                   |
                   v
           2D FLOOR PLAN
             RENDERING
                   |
                   v
          PROJECT WORKSPACE
                   |
                   v
               MONGODB

⚙️ Installation & Setup

Prerequisites:
Make sure the following tools are installed:
Node.js and npm
MongoDB or MongoDB Atlas
Ollama
Git

1. Clone the Repository

git clone https://github.com/ksnehaa/Arcanum-AI.git
cd Arcanum-AI

2. Configure the Frontend

cd ai-architect
npm install

Configure the frontend environment variables in your local .env file according to the application's configuration.

Start the frontend using:
npm run dev

3. Configure the Backend
Open another terminal:

cd server
npm install

Create a .env file and configure the required backend environment variables, including your MongoDB connection string and JWT secret.

Example:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

Add any additional environment variables required by your application.
Start the backend using the development script configured in server/package.json.

4. Configure Ollama

Install Ollama from:
https://ollama.com/

Download the LLM configured for your application:
ollama pull <model-name>
Start the Ollama service:
ollama serve

Make sure the configured model is available and that the backend is correctly connected to the Ollama service.

5. Run the Application

Once the frontend, backend, MongoDB, and Ollama configurations are ready, access the application through the local frontend URL displayed in your terminal.

Typically:

http://localhost:5173

📁 Project Structure

Arcanum-AI/
│
├── ai-architect/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       │   ├── FloorPlan/
│       │   └── workspace/
│       ├── context/
│       ├── data/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       └── utils/
│
├── server/
│   ├── planner/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
│
└── README.md

🎯 Project Objectives

Integrate Generative AI into practical architectural planning.
Explore locally hosted LLM integration using Ollama.
Convert natural-language descriptions into structured architectural requirements.
Combine AI-generated data with algorithmic spatial planning.
Generate meaningful and structured 2D floor plan visualizations.
Develop a full-stack AI-powered application.

🔮 Future Enhancements

Interactive 2D floor plan editing.
Advanced 3D architectural visualization.
Improved spatial optimization and room-placement algorithms.
Additional architectural styles and customizable design templates.
Export floor plans into downloadable architectural formats.
Enhanced AI-driven architectural recommendations.

🔒 Security

Environment variables are used for sensitive application configuration.
Database credentials and authentication secrets should never be committed to version control.
Local AI inference through Ollama avoids requiring a hosted LLM API for the configured local model.
