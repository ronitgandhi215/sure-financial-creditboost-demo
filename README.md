# Sure Financial – CreditBoost

A modern, responsive fintech web application built as a frontend demonstration for the **SURE Financial Full Stack Developer Internship Assignment**.

**CreditBoost** helps users understand their credit profile, monitor credit card utilization and monthly EMIs in INR, receive personalized credit improvement recommendations, and track their financial habits over time.

---

## Project Purpose

Developed as an assignment demonstration for **SURE Financial**, showcasing clean modular frontend architecture, responsive UI/UX design, client-side data persistence (`localStorage`), and interactive data visualizations without requiring a live backend.

---

## Features & Functionality

- **Landing Page (`index.html`)**: Hero section, platform features, 4-step workflow, borrower benefits, interactive FAQ accordion, and footer.
- **Authentication (`login.html`, `register.html`)**: Client-side form validation, password visibility toggle, remember-me support, and one-click demo credential auto-fill.
- **Main Dashboard (`dashboard.html`)**:
  - Simulated CIBIL-style Demo Credit Score SVG gauge (`300–900` scale: Poor, Fair, Good, Very Good, Excellent)
  - 6-month credit score trend line chart (Chart.js)
  - INR KPI cards: Credit Utilization %, Total Outstanding Debt, Monthly EMI Summary, Payment History
  - Recent financial activities feed and quick navigation links
- **Financial Profile (`financial-details.html`)**: Editable income, employment type, credit card limits/balances, active loans, EMIs, and payment history with live utilization calculation and reset-to-sample support.
- **Recommendations (`recommendations.html`)**: Categorized, priority-ranked action plan across Payment History, Credit Utilization, Credit Mix, Credit Applications, and Outstanding Debt with completion persistence.
- **Progress Tracking (`progress.html`)**: Score history line chart, monthly delta bar chart, completed vs. pending actions summary, and interactive monthly financial habit tracker.
- **Profile Management (`profile.html`)**: View and edit personal/employment details and sign out cleanly.
- **Responsive Design**: Desktop sidebar navigation that converts into a slide-out mobile drawer on smaller screens.

---

## Technologies Used

- **HTML5** (semantic markup and accessible form labels)
- **CSS3** (custom properties, CSS Grid, Flexbox, responsive media queries)
- **Vanilla JavaScript** (modular IIFE architecture, `localStorage` persistence, Firebase-ready `DataService` abstraction)
- **Chart.js** (line and bar charts)
- **Google Fonts** (`Inter`, `Plus Jakarta Sans`) & **Font Awesome 6**

---

## Demo Account

Use the following pre-seeded demo account on the Login page (or click **Auto-Fill**):

- **Account Holder:** Ronit Gandhi
- **Company:** SURE Financial
- **Email:** `ronit.gandhi@example.in`
- **Password:** `Password@123`

---

## Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/ronitgandhi215/sure-financial-creditboost-demo.git
   cd sure-financial-creditboost-demo
   ```
2. Start any static HTTP server in the project root:
   ```bash
   python3 -m http.server 8095
   ```
3. Open `http://localhost:8095/index.html` in your browser.

---

## Links

- **GitHub Repository:** [https://github.com/ronitgandhi215/sure-financial-creditboost-demo](https://github.com/ronitgandhi215/sure-financial-creditboost-demo)
- **Live Demo (GitHub Pages):** [https://ronitgandhi215.github.io/sure-financial-creditboost-demo/](https://creditboost-surefinancial.netlify.app/)

---

## Project Status

**Frontend demonstration version** — uses `localStorage` and simulated sample data, structured cleanly for future Firebase Authentication and Firestore integration.

---

## Disclaimer

Developed for educational and assignment demonstration purposes only. CreditBoost does **not** connect to official credit bureaus (such as CIBIL, Experian, Equifax, or CRIF) and does not guarantee any specific credit score increase. All credit scores shown are simulated demo values.

---

*Built by **Ronit Gandhi**.*
