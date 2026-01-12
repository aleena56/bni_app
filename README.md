# BNI Brilliance - React & Node.js Application

This project is a conversion of the BNI Member Management Streamlit app to a full-stack Web Application.

## ⚠️ Prerequisites

**Node.js is currently NOT installed on your system.**
To run this application, you MUST install Node.js:
1.  Download the **LTS Version** from [https://nodejs.org/](https://nodejs.org/).
2.  Install it.
3.  Restart your terminal/computer.
4.  Verify installation by running `node -v` and `npm -v` in a terminal.

## Project Structure

-   `server/`: Node.js Backend (Express API + Supabase + Python Integration)
-   `client/`: React Frontend (Vite + Modern UI)
-   `python-services/`: Helper scripts for Image OCR

## 🚀 How to Run

### 1. Setup Backend
Open a terminal in the `bni-app/server` folder:
```bash
cd "c:\Users\aleena manoj\Desktop\internship\bni-app\server"
npm install
npm start
```
The server will start on **http://localhost:5000**.

### 2. Setup Frontend
Open a NEW terminal in the `bni-app/client` folder:
```bash
cd "c:\Users\aleena manoj\Desktop\internship\bni-app\client"
npm install
npm run dev
```
The application will open in your browser (usually **http://localhost:5173**).
