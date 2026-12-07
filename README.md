# 💸 Expense Tracker

A simple, good-looking app to track your money. Add what you spend and earn, set budgets, see your weekly and monthly charts, and export everything. Built with safety in mind. 🔒

---

## ✨ What it can do

* ➕ Add, edit and delete **expenses** and **income**
* 🏷️ Sort money into **categories**
* 🎯 Set **budgets** so you don't overspend
* 📊 See **weekly** and **monthly** dashboards with charts
* 🔁 Track **recurring payments** (like subscriptions)
* 📤 **Export** your data as PDF, Excel or CSV
* ₹ Money shown in **Indian Rupees**
* 🔐 Secure login with tokens and **two-factor authentication**

---

## 🧰 Built with

| Part | Tool |
| :--- | :--- |
| 🎨 Frontend | React |
| ⚙️ Backend | Node.js + Express |
| 🗄️ Database | PostgreSQL |
| 🔗 Database helper | Prisma |

---

## 📋 Before you start

You need these installed on your computer:

* 🟢 **Node.js** and **npm**
* 🐘 **PostgreSQL** (it must be installed and running)

---

## 🚀 How to run

**Step 1: Install everything** 📦
```bash
npm install
```

**Step 2: Set up the .env file** 🔑

In `server/.env`, change this line with your PostgreSQL password:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/expense_tracker_db?schema=public
```

**Step 3: Make your secret keys** 🗝️

Generate random secret values for your keys in `server/.env`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Step 4: Start the app** ▶️

Open two terminals and run these commands:

**1st Terminal (Database & Server):**
```bash
npm run prisma:migrate
npm run prisma:seed
npm run dev:server
```

**2nd Terminal (Client):**
```bash
npm run dev:client
```

### 👤 Demo Account
* **Email:** `demo@example.com`
* **Password:** `DemoUser123!Secure`

---

## 🧪 How to test

```bash
npm test
```
✅

---

## 🛡️ Safety notes

* 🙈 **Never** upload your `.env` file to GitHub. It holds your private passwords and keys.
* 🔑 Use a **different** random value for each secret key.
* 🔒 Use a strong database password.

---

## 🤝 Questions or problems?

Open an issue on this repo and describe what went wrong. 🙌

Made with ❤️ by Arpita
