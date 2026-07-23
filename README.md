# 🏥 CBO Frontend — Manmed Invoice Generator

Modern, responsive, and enterprise-grade React + Vite web application for managing Pharmacy / Medical Distributor Sales, Purchases, Inventory, Ledger, and Reports.

---

## 🏗️ Architecture & Directory Structure

This project follows a **Feature-Based & Service-Oriented Clean Architecture** designed for high scalability, easy maintenance, and zero code duplication.

```
src/
├── app/                  # Application Router & Global Provider Setup
│   └── AppRouter.tsx     # Centralized React Router definition using APP_ROUTES
├── components/           # Reusable UI Components
│   ├── common/           # Shared generic UI (DataTable, Modal, Button, Badge, Pagination)
│   ├── form/             # Generic Form Controls (InputField, Label, Select)
│   └── auth/             # Authentication Form Components (SignInForm)
├── config/               # Environment & Permissions Config
│   ├── env.ts            # Validates Vite environment variables (VITE_BACKEND_URL)
│   └── permissions.ts    # RBAC Role Definitions & Permission mappings
├── constants/            # Centralized Constants
│   └── index.ts          # APP_ROUTES, STORAGE_KEYS, API_ENDPOINTS, DATE_FORMATS, STATUS_COLORS
├── context/              # Global React Contexts
│   ├── PermissionContext.tsx # Dynamic Role & Permission Context
│   └── SidebarContext.tsx    # Responsive Sidebar Navigation Context
├── helper/               # Shared HTTP & Utility Helper Modules
│   ├── axiosInstance.ts  # Axios client with automatic bearer injection & silent refresh
│   └── BaseUrl.ts        # Exports validated BACKEND_URL from config/env
├── hooks/                # Custom React Hooks
│   └── useCrud.ts        # Generic CRUD hook for fetch, create, update, delete
├── services/             # Feature API Service Layer
│   ├── authService.ts    # Auth login, logout, permission checks
│   ├── sellService.ts    # Sales invoice CRUD & product search
│   ├── purchaseService.ts# Purchase invoice & entry CRUD
│   ├── supplierService.ts# Supplier management API calls
│   └── customerService.ts# Customer management API calls
├── pages/                # Thin Page Views (delegates logic to services & components)
└── types/                # Domain TypeScript Types & Interfaces
```

---

## ⚙️ Environment Configuration

The frontend uses Vite's `import.meta.env` and environment-specific configuration files:

| Environment | Config File | Trigger | Purpose |
|-------------|-------------|---------|---------|
| **Development** | `.env.development` | `npm run dev` | Local backend (`http://localhost:8000/api/v1`) |
| **Production** | `.env.production` | `npm run build` | Render/Production API URL |
| **Example** | `.env.example` | Template | Developer setup reference |

### Required Environment Variable
```env
VITE_BACKEND_URL=https://cbo-backend.onrender.com/api/v1
```

---

## 🚀 How to Add a New Feature in 3 Easy Steps

Adding a new module (e.g. `DoctorManagement`) is simple and modular:

### Step 1: Add Constants ([`src/constants/index.ts`](file:///c:/Users/MESPL/Desktop/CBO/CBO-Frontend/src/constants/index.ts))
```ts
export const APP_ROUTES = {
  // ...
  DOCTOR_LIST: "/doctors",
};

export const API_ENDPOINTS = {
  // ...
  DOCTORS: {
    BASE: "/doctors",
    BY_ID: (id: string) => `/doctors/${id}`,
  },
};
```

### Step 2: Create Service Module (`src/services/doctorService.ts`)
```ts
import axiosInstance from "@/helper/axiosInstance";
import { API_ENDPOINTS } from "@/constants";

export const doctorService = {
  async getDoctors() {
    const res = await axiosInstance.get(API_ENDPOINTS.DOCTORS.BASE);
    return res.data;
  },
};
```

### Step 3: Create Thin Page View (`src/pages/Doctor/DoctorList.tsx`)
```tsx
import { useEffect, useState } from "react";
import { doctorService } from "@/services/doctorService";
import { DataTable } from "@/components/common";

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    doctorService.getDoctors().then(data => setDoctors(data.data));
  }, []);

  return <DataTable data={doctors} columns={/* ... */} />;
}
```

---

## 🔒 Security & Authentication Flow

1. **Dual Token Flow**: Access token (15-min) is stored in cookies, long-lived Refresh Token (7-day) is set as an `HttpOnly` cookie by the server.
2. **Automatic Silent Refresh**: If an access token expires while using the app, [`axiosInstance.ts`](file:///c:/Users/MESPL/Desktop/CBO/CBO-Frontend/src/helper/axiosInstance.ts) automatically catches the `401 TokenExpired` signal, refreshes the token, queues concurrent requests, and retries seamlessly without logging the user out.

---

## 🛠️ Development & Build Commands

```bash
# Start local development server (reads .env.development)
npm run dev

# Verify TypeScript compilation and build production bundle (reads .env.production)
npm run build

# Preview production build locally
npm run preview
```
