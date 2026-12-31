# Sentinel SOC – AI-Powered Security Operations Center Automation Platform

Sentinel SOC is a full-stack Security Operations Center (SOC) automation platform designed to help security analysts manage incidents, investigate threats, classify security events using machine learning, and track incident response activities.

The project integrates a React frontend, Spring Boot backend, PostgreSQL database, and Python-based AI/ML service.

## Key Features

### 1. Authentication and Authorization

- User registration and login
- JWT-based authentication
- Role-based access control
- ADMIN and ANALYST roles
- Forgot Password functionality with SMTP email integration

### 2. Security Incident Management

- Create and manage security incidents
- View detailed incident information
- Update incident status
- Assign incidents to analysts
- Maintain investigation notes
- Filter and sort incidents

### 3. SOC Dashboard

- Incident overview and statistics
- Severity distribution
- Incident status tracking
- Analyst assignment information
- Dashboard visualizations

### 4. AI/ML Incident Classification

- Python-based machine learning model
- Automatic incident categorization
- Prediction confidence score
- Human review recommendation
- Integration between Spring Boot and FastAPI

### 5. Threat Intelligence

- IP address threat intelligence lookup
- Feodo Tracker integration
- Lookup status and threat information
- Private and reserved IP address validation

### 6. AI Investigation Recommendations

- AI-assisted investigation suggestions
- Recommendations based on incident classification
- Human approval advisory

### 7. Incident Response Action Tracking

- Create response actions
- Track response action status
- Approval and rejection workflow
- Start and complete response actions
- Record failed actions

### 8. Audit Activity Timeline

- Incident creation history
- Status change tracking
- Investigation notes history
- AI classification activity
- Incident-related activity records

## Technology Stack

| Layer             | Technologies                  |
| ----------------- | ----------------------------- |
| Frontend          | React, JavaScript, Vite       |
| Backend           | Java 21, Spring Boot          |
| Database          | PostgreSQL                    |
| AI/ML Service     | Python, FastAPI, scikit-learn |
| Authentication    | JWT                           |
| API Communication | REST APIs                     |
| Build Tools       | Maven, npm                    |
| Development Tools | VS Code, Git, PowerShell      |

## System Architecture

```text
             SOC Analyst / Admin
                      |
                      v
              React Frontend
                 Port 5173
                      |
                      v
             Spring Boot Backend
                 Port 8080
                /     |      \
               /      |       \
              v       v        v
         PostgreSQL  AI/ML   Threat
          Database   Service Intelligence
                    Port 8000
                       |
                       v
                ML Classification
```

## Project Structure

```text
SOC-Automation-Platform/
|
|-- backend/
|   |-- src/
|   |-- pom.xml
|   |-- mvnw.cmd
|
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|
|-- ai-ml-service/
|   |-- app/
|   |-- dataset/
|   |-- models/
|   |-- train_model.py
|   |-- requirements.txt
|
|-- .gitignore
|-- README.md
```

## Prerequisites

Install the following before running the project:

- Java Development Kit 21
- Node.js and npm
- Python 3.13
- PostgreSQL
- Git

## Database Configuration

Create a PostgreSQL database named:

`soc_automation`

Configure database credentials using environment variables.

## Environment Variables

The backend uses environment variables for configuration.

| Variable                  | Purpose                     |
| ------------------------- | --------------------------- |
| DB_USERNAME               | PostgreSQL username         |
| DB_PASSWORD               | PostgreSQL password         |
| JWT_SECRET                | JWT signing secret          |
| AI_ML_SERVICE_URL         | Python AI service URL       |
| MAIL_HOST                 | SMTP server                 |
| MAIL_PORT                 | SMTP port                   |
| MAIL_USERNAME             | SMTP username               |
| MAIL_PASSWORD             | SMTP password               |
| MAIL_SMTP_AUTH            | SMTP authentication setting |
| MAIL_SMTP_STARTTLS_ENABLE | SMTP STARTTLS setting       |
| APP_BASE_URL              | Frontend URL                |
| MAIL_FROM                 | Sender email address        |

Frontend API configuration:

`VITE_API_BASE_URL`

Never commit actual passwords, tokens, SMTP credentials, or private configuration files.

## Installation and Execution

### 1. Start the AI/ML Service

```powershell
cd ai-ml-service
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Start the Spring Boot Backend

Open another terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Set the required environment variables before starting the backend.

### 3. Start the React Frontend

Open another terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

## Local Application URLs

| Service              | URL                   |
| -------------------- | --------------------- |
| React Frontend       | http://localhost:5173 |
| Spring Boot Backend  | http://localhost:8080 |
| Python AI/ML Service | http://localhost:8000 |

## Machine Learning Disclaimer

The machine learning model is an educational component trained using a sample incident dataset. Its predictions are intended to assist security analysts and should not replace human investigation or professional security judgment.

## Security Notice

- Never publish credentials or API secrets.
- Do not include real incident data or personal information.
- Keep environment-specific configuration outside version control.
- Review all files before publishing the repository.

## Project Purpose

This project was developed as a hands-on cybersecurity and software development portfolio project to explore SOC operations, incident management, AI-assisted security analysis, threat intelligence, and automated incident response workflows.

**Project Name:** Sentinel SOC  
**Category:** Cybersecurity / Security Operations Center Automation  
**Status:** Active Development

################################### Build and Test the Project Independently #################################

Developers can clone this repository and run Sentinel SOC on their own local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Sentinel-SOC-Automation-Platform.git
cd Sentinel-SOC-Automation-Platform
```

Replace `YOUR_USERNAME` with the GitHub repository owner's username.

### 2. Configure PostgreSQL

1. Install PostgreSQL.
2. Start the PostgreSQL server.
3. Create a database named `soc_automation`.
4. Configure your local database username and password.

### 3. Configure Environment Variables

Before starting the backend, configure:

```text
DB_USERNAME=postgres
DB_PASSWORD=your_local_database_password
JWT_SECRET=your_own_secure_random_secret
AI_ML_SERVICE_URL=http://localhost:8000

MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_SMTP_AUTH=false
MAIL_SMTP_STARTTLS_ENABLE=false
APP_BASE_URL=http://localhost:5173
MAIL_FROM=
```

These are example local settings. Replace the database and JWT values with your own configuration.

For actual password-reset email delivery, configure a valid SMTP provider and its credentials locally. Never commit these credentials.

For the frontend, the default API URL is:

```text
http://localhost:8080/api
```

Optionally configure `VITE_API_BASE_URL` in a local frontend environment file.

### 4. Install and Build the Backend

```powershell
cd backend
.\mvnw.cmd clean install
```

Expected result:

```text
BUILD SUCCESS
```

Start the backend:

```powershell
cd ..........\SOC-Automation-Platform\backend

$env:JWT_SECRET = [Environment]::GetEnvironmentVariable("JWT_SECRET", "User")
$env:DB_PASSWORD = [Environment]::GetEnvironmentVariable("DB_PASSWORD", "User")

.\mvnw.cmd spring-boot:run
```

### 5. Install and Build the Frontend

Open a new terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run build
```

Expected result: Vite completes the production build successfully.

Start the frontend:

```powershell
npm.cmd run dev
```

### 6. Set Up and Run the AI/ML Service

Open another terminal:

```powershell
cd ai-ml-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Start the service:

```powershell
.\venv\Scripts\Activate.ps1

uvicorn app.main:app --reload --port 8000
```

If the trained model is not present, check the project model directory and follow the training script:

```powershell
python train_model.py
```

### 7. Test the Application

Verify that the services are running:

| Component      | Verification                 |
| -------------- | ---------------------------- |
| Frontend       | http://localhost:5173        |
| Backend        | http://localhost:8080        |
| AI/ML Health   | http://localhost:8000/health |
| AI/ML API Docs | http://localhost:8000/docs   |

Test the following workflows:

- User registration and login
- Role-based access for ADMIN and ANALYST
- Incident creation and investigation
- Incident status updates and analyst assignment
- AI incident classification
- Threat intelligence lookup
- AI investigation recommendations
- Response action approval and tracking
- Incident activity timeline
- Password reset email configuration

### 8. Important Testing Notes

- Use synthetic incident data for testing.
- Private and reserved IP addresses may be skipped during threat intelligence lookups.
- AI predictions are advisory and require human review.
- SMTP email delivery requires a valid local SMTP configuration.
- The sample machine learning dataset is intended for educational testing.
- Do not use production credentials or sensitive security information in test environments.

**Note:** This is an educational cybersecurity project. Developers should validate the configuration and test the application in a controlled local environment before considering any deployment.
