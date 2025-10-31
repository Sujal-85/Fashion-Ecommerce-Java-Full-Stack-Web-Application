<h1 align="center">🛍️ E-Commerce Fashion Shop</h1>
<p align="center">A modern and full-featured online clothing shopping platform with customer and admin panels.</p>

---

## 🎯 What is this Project?

This is a full-stack **fashion e-commerce application** where customers can browse, wishlist, cart, and purchase products.  
Admin users can manage **products, orders, and payments** via an Admin Dashboard.

---

## 🧑‍🤝‍🧑 Features

### **For Customers**
| Feature | Description |
|--------|-------------|
| Browse & Shop | View products, filter by category, search items |
| Product Details | View item details, price, images & description |
| Shopping Cart | Add, remove, and update quantity |
| Wishlist | Save favorite products for later |
| User Accounts | Signup, Login, and Profile management |
| Checkout | Add address and place orders |
| Order Tracking | View past and current orders |

### **For Admin**
| Feature | Description |
|--------|-------------|
| Dashboard | Overview of store performance |
| Product Management | Add, Edit, Delete products |
| Order Management | View and update order status |
| Payment Tracking | Monitor payment confirmations |

---

## 🏗️ System Architecture

### **1. Backend (Server-Side)**  
Handles business logic, security, and database.

| Module | Function |
|--------|----------|
| Authentication | Login & Signup (JWT Based) |
| Product Catalog | Manage products & categories |
| Order System | Cart, Wishlist, Orders & Address |
| User Module | Profile & user info |
| Security Layer | Role-based access + Token validation |

### **2. Frontend (Client-Side)**  
Customer & Admin UI.

| Section | Purpose |
|--------|---------|
| Customer UI | Home, Products, Cart, Profile, Orders |
| Admin Panel | Dashboard, Product CRUD, Order Controls |
| Shared Components | Navbar, Footer, Product Card, Alerts |

---

## 💻 Technology Stack

### **Backend (Java + Spring Boot)**

| Technology | Purpose |
|-----------|---------|
| Java | Core programming language |
| Spring Boot | REST API framework |
| Spring Security + JWT | Authentication & route protection |
| JPA / Hibernate | ORM for DB operations |
| MongoDB | NoSQL database storage |
| Maven | Build & dependency management |

> Backend default port → **`8080`**

---

### **Frontend (React + TypeScript)**

| Technology | Purpose |
|-----------|---------|
| React | UI development |
| TypeScript | Strongly typed JS |
| Vite | Fast development & bundling |
| Tailwind CSS | Styling & responsive UI |
| PostCSS | CSS optimization |
| (Optional) Redux / Zustand | State management |

> Frontend dev server → **`5173`**

---

## 📂 Project Structure

Ecommerce/
├── backend/ → Spring Boot API
│ ├── src/
│ │ ├── auth/ → Login & Signup
│ │ ├── catalog/ → Products & categories
│ │ ├── order/ → Cart, wishlist & orders
│ │ ├── security/ → JWT filters & role guard
│ │ └── user/ → User profiles
│ └── pom.xml
│
└── frontend/ → React + Tailwind UI
├── src/
│ ├── components/ → Shared components (Navbar, Card, etc.)
│ ├── pages/ → Screens (Home, Cart, Admin Dashboard)
│ ├── store/ → State management
│ └── utils/ → API helpers
└── package.json

yaml
Copy code

---

## 🔒 Security Features

- JWT Token-based Authentication
- Protected Routes (Cart, Checkout, Profile)
- Admin Role Authorization
- Encrypted Password Storage

---

## 🎨 UI / UX Design Style

- Modern & stylish layout
- Gradient color themes
- Smooth transitions and hover effects
- Mobile responsive layout

---

## 🚀 How to Run the Project

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
Frontend
bash
Copy code
cd frontend
npm install
npm run dev
Frontend communicates with backend via REST APIs
Database used: MongoDB

<h3 align="center">✨ Project Ready to Deploy and Showcase ✨</h3> ```
