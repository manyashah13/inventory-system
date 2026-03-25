# Stock Master - Inventory & Business Management System

A professional, web-based inventory management solution designed for retail and wholesale businesses. This system provides a comprehensive suite of tools to track products, manage stock movements, and analyze business performance with a modern, responsive user interface.

## 🚀 Core Value Proposition for Vendors

Stock Master simplifies the complex task of inventory tracking, reducing manual errors and providing real-time visibility into stock levels, profitability, and business growth.

---

## 🛠️ Key Features & Capabilities

### 1. **Intelligent Dashboard**
- **Real-time Overview**: Instant visibility into Total Products, In-Stock, Low-Stock, and Out-of-Stock items.
- **Financial Insights**: Tracks total inventory value (Cost Price) and recent stock movements at a glance.
- **Recent Activity**: Live feed of the latest transactions to monitor daily operations.

### 2. **Comprehensive Product & Category Management**
- **Dynamic Cataloging**: Organize products by categories (e.g., Clothing, Electronics) for easier navigation.
- **Detailed Product Profiles**: Track items with specific attributes including:
  - Name, Size, and Color (with visual swatches).
  - Cost Price vs. Selling Price for profit margin analysis.
  - Image uploads for quick visual identification.
- **Advanced Filtering**: Quickly find products using name, category, status, or date filters.

### 3. **Streamlined Stock Operations**
- **Stock In (Procurement)**: Efficiently add new inventory with date tracking and automated quantity updates.
- **Stock Out (Sales/Dispatch)**: Process outgoing stock with ease.
- **Automated Alerts**: Visual "Low Stock" and "Out of Stock" badges to prevent lost sales opportunities.

### 4. **Professional Documentation & Reporting**
- **Automated Invoicing**: Generate professional PDF invoices for Stock Out transactions with a single click.
- **Excel Export**: Download complete inventory or transaction history to Excel for offline analysis or tax purposes.
- **Monthly Business Reports**: Analyze performance trends, total sales, and stock movement volume over time.

### 5. **Advanced User & Permission Management**
- **Role-Based Access (RBAC)**: 
  - **Super Admin**: Full control over the entire system and user management.
  - **Admin**: Tailored access to specific modules (e.g., only Stock In/Out) as granted by the Super Admin.
- **Activity Tracking**: Every transaction is stamped with the user's name, ensuring full accountability.

---

## 🎨 Modern & Responsive User Interface

Stock Master features a high-quality UI designed for speed and clarity:
- **Mobile-Friendly**: Fully responsive sidebar and layout that works perfectly on phones, tablets, and desktops.
- **Intuitive Design**: Clear, labeled buttons with icons (Edit, Delete, Invoice, Reset) to reduce the learning curve.
- **Compact Filters**: Professional filter bars with "Advanced" options to maximize screen space while providing powerful search tools.

---

## 💻 Technical Excellence

- **Security**: Industry-standard password hashing (bcrypt) and secure session management.
- **Performance**: Built on the robust Node.js and MongoDB stack for lightning-fast data processing.
- **Reliability**: Real-time database updates ensure that your stock levels are always 100% accurate across all devices.

---
Email: admin@stockmanagement.com
Password: admin123

## 📥 Getting Started

### Installation
1. **Clone & Install**:
   ```bash
   npm install
   ```
2. **Environment Setup**: Configure `.env` with your MongoDB URI and session secrets.
3. **Admin Creation**:
   ```bash
   npm run create-admin
   ```
4. **Launch**:
   ```bash
   npm start
   ```

**Stock Master** is not just an inventory tool; it's a partner in your business growth, providing the data and professionalism you need to scale effectively.
