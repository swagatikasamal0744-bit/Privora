# 🔐 Privora – Your Privacy, Your Control

\<p align="center">   \<strong>Share documents. Not your secrets.\</strong> \</p>

\<p align="center">   A smart document privacy and protection platform that helps identify sensitive information, review redactions, and manage documents securely. \</p>

---

## 🌟 Overview

**Privora** is a document privacy platform designed to help individuals protect confidential information before sharing their documents.

Documents often contain sensitive details such as email addresses, phone numbers, financial information, identification numbers, personal details, and access credentials. Sharing these details unintentionally can expose users to privacy risks.

Privora addresses this challenge by scanning documents, detecting sensitive information, and allowing users to review and redact selected content before downloading or storing protected documents.

Our goal is simple: **Give users control over what they share and what they keep private.**

## ✨ Key Features

### 1. 📄 Multi-Format Document Scanning

- Upload and scan supported document formats.
- Extract text from documents for sensitive information analysis.
- Simple document upload interface with drag-and-drop support.

### 2. 🛡️ Sensitive Information Detection

Identify multiple categories of sensitive information, including:

- Email addresses and phone numbers
- Aadhaar, PAN and passport details
- Credit/debit card and bank account information
- IFSC and UPI identifiers
- Personal addresses and dates of birth
- Passwords, API keys and authentication tokens
- Medical and financial information
- IP addresses and other sensitive identifiers

### 3. ✂️ Selective Data Redaction

- Review detected sensitive information.
- Choose which information should be hidden.
- Apply redactions before sharing documents.
- Download protected versions of documents.

### 4. 🔒 Secure Document Vault

- Store documents in a dedicated Vault.
- Manage uploaded documents.
- Access and organize stored documents.
- Maintain document storage across page refreshes using browser-based IndexedDB.

### 5. 👤 User Authentication

- Sign-up and login interfaces.
- Account-specific profile information.
- Password management.
- Profile picture management.

### 6. 📊 Privacy Dashboard

- View documents scanned.
- Track sensitive items detected.
- Monitor documents protected.
- View documents stored in the Vault.
- Review recent document activity.

### 7. ⚙️ Privacy Settings

- Manage account details.
- Configure privacy preferences.
- Control redaction behaviour.
- Manage notification preferences.

## 🖥️ Application Preview

The application includes the following main sections:

| Section          | Purpose                                          |
| ---------------- | ------------------------------------------------ |
| Landing Page     | Introduces Privora and its capabilities          |
| Login / Signup   | User account access                              |
| Dashboard        | Privacy statistics and recent activity           |
| Document Scanner | Upload and scan documents                        |
| Results          | Review detected information and apply redactions |
| Secure Vault     | Manage stored documents                          |
| Settings         | Manage profile and privacy preferences           |

## 🛠️ Tech Stack

### Frontend

- **React.js** – Component-based user interface
- **Vite** – Frontend development and build tool
- **Tailwind CSS** – Responsive styling
- **Framer Motion** – UI animations
- **Lucide React** – Icons
- **React Router** – Application navigation
- **IndexedDB** – Persistent browser-based document storage
- **Web Crypto API** – Password hashing in the current frontend authentication implementation

### Backend

- **Python**
- **FastAPI**
- **SQL database**
- REST API architecture

### Development Tools

- Git and GitHub
- VS Code
- npm

## 🏗️ Project Structure

```text
Privora/
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Scanner.jsx
│   │   │   ├── Results.jsx
│   │   │   ├── Vault.jsx
│   │   │   └── Settings.jsx
│   │   │
│   │   ├── utils/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── routes/
│   ├── services/
│   ├── tests_integration/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
└── README.md
```

*The structure above is a high-level overview; individual files may change as development progresses.*

## ⚙️ Getting Started

Follow these steps to run Privora locally.

### Prerequisites

- Node.js and npm
- Python 3.10+
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/swagatikasamal0744-bit/Privora.git
```

```bash
cd Privora
```

### 2. Set Up the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 3. Set Up the Backend

Open another terminal:

```bash
cd Privora/backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

*Make sure the frontend API configuration points to the running backend.*

## 🔄 How Privora Works

1. **Upload:** The user uploads a supported document.
2. **Extract:** Text is extracted from the document.
3. **Detect:** The system analyses the content to identify sensitive information.
4. **Review:** The user reviews the detected information.
5. **Redact:** Selected sensitive details are replaced with redaction markers.
6. **Protect:** The user downloads the protected document and can manage documents in the Vault.

## 🎯 Our Vision

We believe privacy should not be complicated.

Privora aims to make document sharing safer by helping users identify confidential information before it reaches the wrong hands.

Instead of blindly sharing entire documents, users should have the ability to decide exactly what information remains visible.

**Privora – Because your personal information deserves protection.**

## 👥 Team

Built with ❤️ by the Privora team.

## 📜 License

This project is currently developed as a hackathon project. Licensing details can be added as the project evolves.

---

\<p align="center">
&#x20; \<strong>🔐 Privora — Share documents. Not your secrets.\</strong>
\</p>
