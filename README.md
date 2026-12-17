# 🍕 Pizza-House – Online Pizza Ordering Platform

**Pizza-House** is a full-stack pizza ordering and delivery platform where customers can discover restaurants, browse menus, and place food orders online. Restaurants (vendors) can manage their profiles, publish menu items, and handle customer orders, while administrators manage users, menu items, and platform transactions.

The platform provides a role-based experience for Customers, Vendors, and Admins, making online food ordering and restaurant management simple and efficient.

🌐 **Live Website:** [https://pizza-house-client-flame.vercel.app](https://pizza-house-client-flame.vercel.app)

---

## ✨ Key Features

### 👤 Customer Features

- Browse, search, and filter available pizza menu items.
- View detailed information about food items.
- Place food orders with delivery dates and addresses.
- Pay securely using Stripe Checkout.
- Track order status through the customer dashboard.
- Cancel pending orders.
- Manage personal account information.

### 🏪 Vendor (Restaurant) Features

- Create and manage restaurant profiles.
- Add, update, and delete menu items, including pizzas, sides, and drinks.
- Upload menu item images using ImgBB.
- View incoming customer orders.
- Accept or reject customer orders.
- Manage restaurant subscription plans.
- Access a dedicated vendor dashboard.

### 👨‍💼 Admin Features

- Manage registered customers and vendors.
- Review and manage published menu items.
- Monitor platform transactions.
- Manage platform activities through the admin dashboard.

### 💎 Premium Subscription

- Vendors can upgrade to a Premium subscription.
- Publish unlimited menu items with a Premium plan.
- Get featured placement on the homepage.
- Display a Premium badge on their restaurant profile.
- Enjoy additional promotional benefits.

### 🔐 Authentication & Security

- Secure authentication using Better Auth.
- Google OAuth authentication.
- JWT-based authentication and authorization.
- Role-based access control for Customers, Vendors, and Admins.
- Protected dashboard routes.
- Secure API communication.

### 💳 Payment System

- Stripe Checkout integration.
- Secure online payment processing.
- Stripe webhooks for payment event handling.
- Payment transaction management.

### 🖼️ Image Hosting

- ImgBB integration for menu item image hosting.
- Image upload support for restaurant menu items.

---

## 🛠️ Technology Stack

### Frontend

- Next.js (App Router)
- React
- TypeScript / JavaScript
- Tailwind CSS
- ShadCN UI
- Framer Motion / Motion
- Lucide React

### Authentication & Authorization

- Better Auth
- MongoDB Adapter
- JWT (JSON Web Token)
- Role-Based Authentication
- Google OAuth

### Backend

- Node.js
- Express.js
- MongoDB
- TypeScript / JavaScript

### Payment Integration

- Stripe Checkout
- Stripe Webhooks

### Image Hosting

- ImgBB

### Deployment & Tools

- Vercel – Application deployment
- MongoDB Atlas – Database hosting
- Git & GitHub – Version control
- Google Cloud Console – Google OAuth configuration

---

## 📦 Important NPM Packages

The main packages and libraries used in the project include:

**Frontend:**

- `next`
- `react`
- `react-dom`
- `typescript`
- `better-auth`
- `@better-auth/mongo-adapter`
- `tailwindcss`
- `lucide-react`
- `framer-motion`
- `stripe`

**Backend:**

- `express`
- `mongodb`
- `better-auth`
- `@better-auth/mongo-adapter`
- `jose`
- `cors`
- `dotenv`
- `stripe`

*Note: The exact installed dependencies may vary. Check the client and server `package.json` files for the complete lists.*

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repositories

**Frontend:**

```bash
git clone https://github.com/humayra-moslem/client-Pizza-House.git
cd client-Pizza-House
npm install
```

**Backend:**

```bash
git clone https://github.com/humayra-moslem/server-Pizza-House.git
cd server-Pizza-House
npm install
```

###

**Important:**

- Replace all placeholder values with your actual credentials.
- Configure Google OAuth redirect URLs correctly.
- Configure Stripe webhook endpoints in your Stripe Dashboard.
- Never upload `.env` or `.env.local` files to GitHub.
- Only expose public keys through `NEXT_PUBLIC_` environment variables. Keep secret keys on the backend.

### 3. Run the Backend Server

Navigate to the backend directory:

```bash
nodemon
```

Backend API:

```text
http://localhost:5000
```

### 4. Run the Frontend Application

Open another terminal and navigate to the frontend directory:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:3000
```

### 5. Open the Application

Visit:

[http://localhost:3000](http://localhost:3000)

---

## 🌍 Live Deployment

| Application | URL                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------ |
| Frontend    | [https://pizza-house-client-flame.vercel.app](https://pizza-house-client-flame.vercel.app) |
| Backend     | [https://pizza-house-server.vercel.app/](https://pizza-house-server.vercel.app/)           |

---

## 📁 GitHub Repositories

| Repository        | Link                                                                       |
| ----------------- | -------------------------------------------------------------------------- |
| Client Repository | [client-Pizza-House](https://github.com/humayra-moslem/client-Pizza-House) |
| Server Repository | [server-Pizza-House](https://github.com/humayra-moslem/server-Pizza-House) |

---

## 🔑 Environment Variables Summary

| Variable                             | Purpose                       |
| ------------------------------------ | ----------------------------- |
| `NEXT_PUBLIC_APP_URL`                | Frontend application URL      |
| `NEXT_PUBLIC_SERVER_BASE_URL`        | Backend API URL               |
| `BETTER_AUTH_URL`                    | Better Auth base URL          |
| `BETTER_AUTH_SECRET`                 | Authentication secret         |
| `GOOGLE_CLIENT_ID`                   | Google OAuth client ID        |
| `GOOGLE_CLIENT_SECRET`               | Google OAuth client secret    |
| `MONGO_URI`                          | MongoDB connection string     |
| `CLIENT_URL`                         | Frontend URL for backend CORS |
| `PORT`                               | Backend server port           |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe public key             |
| `STRIPE_SECRET_KEY`                  | Stripe secret key             |
| `STRIPE_WEBHOOK_SECRET`              | Stripe webhook signing secret |
| `IMGBB_API_KEY`                      | ImgBB image hosting API key   |

---

## 🚀 Future Improvements

- Real-time order tracking.
- Customer reviews and ratings.
- Restaurant location and delivery tracking.
- Advanced promotional offers and discount coupons.
- Enhanced delivery management.

---

## 👨‍💻 Author

**Humayra Moslem**

GitHub: [humayra-moslem](https://github.com/humayra-moslem)

**Pizza-House – Making Pizza Ordering Easier! 🍕**
