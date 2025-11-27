# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🎯 Project Overview

This is a full-stack cruise supply chain management system (邮轮供应链管理系统) with separate frontend and backend applications. The system manages products, suppliers, orders, and data imports for cruise operations.

## 🏗️ Architecture

### Frontend (admin-frontend/)
- **Framework**: Next.js 15.2.4 with App Router
- **Language**: TypeScript 5.8.2
- **UI**: Tailwind CSS 4.0.17 + shadcn/ui (Radix UI components)
- **State Management**: TanStack Query 5.70.0 + Zustand 5.0.3
- **Forms**: React Hook Form 7.55.0 + Zod 3.24.2

### Backend (backend/)
- **Framework**: FastAPI 0.115.8
- **Language**: Python 3.9+
- **ORM**: SQLAlchemy 2.0.37
- **Authentication**: JWT with python-jose
- **Database**: PostgreSQL (via Supabase)

### Key Design Patterns
- **Frontend**: Component-based architecture with app router, API layer abstraction
- **Backend**: RESTful API with dependency injection, layered architecture (API → Services → CRUD → Models)
- **Database**: Relational design with foreign key constraints

## 🔧 Development Commands

### Frontend Commands
```bash
cd admin-frontend
npm run dev        # Start development server with Turbopack
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
```

### Backend Commands
```bash
cd backend
# Setup virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Database migrations
alembic upgrade head
python scripts/init_db.py

# Testing
python scripts/test_db.py
python scripts/test_system.py
pytest tests/ -v
```

## 📁 Key Directory Structure

```
admin-frontend/src/app/dashboard/
├── products/           # Product management with simplified upload
├── cruise-orders/      # Cruise order processing workflow
├── suppliers/          # Supplier management
├── data-upload/        # Generic data upload center
└── settings/           # Email templates and system settings

backend/app/
├── api/api_v1/endpoints/  # RESTful API endpoints
├── models/models.py       # SQLAlchemy database models
├── crud/                  # Database CRUD operations
├── services/              # Business logic layer
└── core/config.py         # Application configuration
```

## 🔄 Core Workflows

### Simplified Product Upload (New Feature)
The system has two product upload approaches:
1. **Simplified Upload** (`/dashboard/products/upload`): 3-step process with automatic processing
2. **Generic Data Upload** (`/dashboard/data-upload`): 5-step traditional workflow

### Cruise Order Processing
1. Excel file upload and parsing
2. Product matching against database
3. Supplier assignment by category
4. Email generation for quotation requests

## 🔑 Authentication & Security

- **JWT-based authentication** with 7-day token expiration
- **Role-based access control**: superadmin > admin > user
- **CORS configuration**: Dynamic based on environment
- **Password encryption**: bcrypt hashing
- **Production security**: Requires SECRET_KEY environment variable

## 💾 Database Architecture

### Core Models Relationship
```
products (main entity)
├── country_id → countries
├── category_id → categories  
├── supplier_id → suppliers
└── port_id → ports

cruise_orders
├── Contains parsed Excel data
└── Links to matched products

users
├── Role-based permissions
└── JWT authentication
```

## 🔧 Environment Configuration

### Frontend (.env.local for development)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_VERSION=/api/v1
NEXT_PUBLIC_ENV=development
```

### Backend (.env for development)
```bash
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=cruise_system_dev
SECRET_KEY=your-secret-key
BACKEND_CORS_ORIGINS=["http://localhost:3000"]
```

### Production Configuration
- Frontend: Uses `NEXT_PUBLIC_API_URL` pointing to Cloud Run
- Backend: Uses `env_vars.yaml` with Supabase database connection

## 🚀 Deployment

### Current Deployment
- **Frontend**: Vercel (https://curisedbfronted.vercel.app)
- **Backend**: Google Cloud Run (https://cruise-backend-1083982545507.asia-northeast1.run.app)
- **Database**: Supabase PostgreSQL

### Deployment Commands
```bash
# Frontend
cd admin-frontend && vercel --prod

# Backend  
cd backend && gcloud run deploy cruise-backend --env-vars-file env_vars.yaml
```

## 📡 Key API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login with JWT response

### Product Management
- `GET /api/v1/products` - List products with pagination and filters
- `POST /api/v1/file-upload/products/upload-simple` - New simplified upload
- `POST /api/v1/file-upload/upload-data` - Generic data upload

### Cruise Orders
- `POST /api/v1/cruise-orders` - Create order from Excel upload
- `GET /api/v1/cruise-orders/{id}` - Get order details
- `POST /api/v1/order-utils/match` - Product matching service

## 🧪 Testing Strategy

### Backend Testing
- Database connection tests: `scripts/test_db.py`
- System integration tests: `scripts/test_system.py`
- Unit tests: `pytest tests/`

### Frontend Testing
- Development server testing via browser
- API integration testing through UI

## 🔧 Development Guidelines

### Code Organization
- **Frontend**: Component-based with TypeScript interfaces
- **Backend**: Layered architecture (API → CRUD → Models)
- **Database**: Use Alembic for schema migrations

### Error Handling
- Frontend: Centralized error handling with toast notifications
- Backend: Structured error responses with proper HTTP status codes
- User-friendly error messages for file upload failures

### Performance Considerations
- Frontend: React Query caching for API calls
- Backend: Database connection pooling and foreign key caching
- File uploads: Row-by-row processing to avoid memory issues

## 🛠️ Troubleshooting

### Common Issues
1. **CORS errors**: Check `ALLOWED_ORIGINS` in backend config
2. **Database connection**: Verify Supabase connection string
3. **Authentication failures**: Check JWT secret key configuration
4. **File upload errors**: Ensure proper column mapping and data validation

### Debug Endpoints
- `GET /debug/routes` - List all available API routes
- `GET /api/v1/system/status` - System health check
- `GET /api/v1/health` - Basic health endpoint

### Default Credentials
```
Email: admin@example.com  
Password: adminpassword
```

## 📝 Recent Updates

### Delivery Date Fix for Inquiry Excel (2025-10-07)
- **Problem**: Inquiry Excel files were showing current system date (e.g., `2025-10-07`) in H8 Delivery Date cell instead of original order delivery date from uploaded cruise Excel (e.g., `2025-10-01`)
- **Root Cause**: `convertToPurchaseOrderRequest()` function in `CruiseOrderEmailPreparation.tsx` was receiving `undefined` for the `deliveryDate` parameter, causing the fallback to use `new Date()` (current date)
- **Solution**: Added `deliveryDate` extraction from `supplier.products[0]?.deliveryDate` in three locations:
  - `handlePreviewExcel` function (line 411)
  - `handleDownloadExcel` function (line 436)
  - Excel preview modal (line 561)
- **Result**: Inquiry Excel files now correctly display the original order delivery date from the uploaded cruise Excel file, ensuring suppliers receive accurate delivery timing information

### bcrypt Version Lock Fix for Authentication (2025-10-07)
- **Problem**: Production login endpoint returning HTTP 500 error with `ValueError: password cannot be longer than 72 bytes` even for short passwords like "adminpassword" (13 characters)
- **Root Cause**: bcrypt 5.0.0 (released 2025-09-25) removed the `__about__` attribute that passlib 1.7.4 depends on for version detection, causing passlib to crash during password verification initialization
- **Solution**: Locked bcrypt version in `requirements.txt`:
  - Changed from `passlib[bcrypt]==1.7.4` (which auto-installs latest bcrypt)
  - To explicit versions: `passlib==1.7.4` and `bcrypt==4.2.1`
- **Deployment**: Redeployed backend to Google Cloud Run with locked dependencies
- **Result**: Login endpoint now works correctly, bcrypt 4.2.1 is compatible with passlib 1.7.4
- **Note**: This is a known compatibility issue documented in [bcrypt GitHub Issue #1079](https://github.com/pyca/bcrypt/issues/1079)

### PO Number Fix for Cruise Order Excel Generation (2025-09-18)
- **Problem**: Inquiry Excel files were showing system-generated PO numbers (e.g., `20250918ML`) instead of original order numbers from uploaded cruise Excel files
- **Root Cause**: Product assignment logic was using the first order's PO number for all products instead of mapping each product to its source order
- **Solution**: Implemented Strategy 1 with product-to-order mapping:
  - `CruiseOrderSupplierAssignment.tsx`: Added `createProductToOrderMapping` function to map product IDs to their source orders
  - `CruiseOrderEmailPreparation.tsx`: Standardized `convertToPurchaseOrderRequest` function calls
  - `excel-generator.ts`: Modified to use `originalPoNumber` and remove "PO" prefix formatting
  - Interface updates: Added `originalPoNumber` field to `ProductSupplierAssignment`
- **Result**: Excel inquiry files now correctly show original order numbers (e.g., `2025001`, `2025002`) without PO prefix, enabling suppliers to clearly identify which products belong to which original orders

### Unit Field Fix for Inquiry Excel (2025-09-19)
- **Problem**: Unit column (I22) in inquiry Excel files was showing hardcoded "CT" instead of correct product units from database (e.g., "KG" for BEET GOLD LARGE 25LB)
- **Root Cause**: Three-part issue:
  1. `ProductSupplierAssignment` interface missing `unit` field
  2. Frontend assignment logic not passing unit data from matched products
  3. Excel generator hardcoded `unit: 'CT'` instead of using database values
- **Solution**: Implemented comprehensive three-step fix:
  - **Interface**: Added `unit?: string` field to `ProductSupplierAssignment` interface in `CruiseOrderSupplierAssignment.tsx:77`
  - **Data Flow**: Modified `finalAssignments.push()` in `CruiseOrderSupplierAssignment.tsx:284` to pass `unit: product.matchResult.matched_product?.unit || ''`
  - **Excel Generation**: Updated `excel-generator.ts:211` to prioritize database unit: `unit: assignment.unit || assignment.matchResult?.matched_product?.unit || 'CT'`
- **Result**: Inquiry Excel files now display correct units from database (e.g., "KG", "L", "PCS") instead of hardcoded "CT"

### Pack Size Fix for Inquiry Excel (2025-09-19)
- **Problem**: Description/Pack Size column (F column) in inquiry Excel files was showing incorrect generated format like "100*1EA/CT" instead of proper packaging specifications like "6-10ct/10kg"
- **Root Cause**: Two-part issue:
  1. Backend matcher (`cruise_product_matcher.py`) was not returning `pack_size` field in matched product data
  2. Frontend Excel generator (`excel-generator.ts`) was generating artificial format `${quantity}*1EA/CT` instead of using database values
- **Solution**: Implemented comprehensive two-step fix:
  - **Backend**: Modified `cruise_product_matcher.py:100-110` to include `pack_size`, `unit_size`, and `unit` fields in `matched_product_dict`
  - **Frontend**: Updated `CruiseOrderSupplierAssignment.tsx:279-281` to pass `packSize` field through assignments
  - **Excel Generation**: Modified `excel-generator.ts:206-209` to prioritize `assignment.packSize` over generated format
- **Result**: Inquiry Excel files now display correct packaging specifications from database (e.g., "6-10ct/10kg") enabling suppliers to understand proper product packaging

### System Redeployment (2025-09-19)
- **Scope**: Full system redeployment with pack_size and unit field fixes
- **Backend Deployment**:
  - Google Cloud Run service `cruise-backend-00059-gk6` deployed successfully
  - URL maintained: `https://cruise-backend-1083982545507.asia-northeast1.run.app`
  - All fixes for pack_size and unit fields included
- **Frontend Deployment**:
  - Vercel production build completed successfully
  - URL maintained: `https://curisedbfronted.vercel.app`
  - Environment variables correctly configured
- **Verification**: Both services responding correctly, API root path returns `{"message":"Welcome to Cruise System API"}`
- **Result**: All Excel generation fixes now live in production environment

### Product Code Fix for Inquiry Excel (2025-09-18)
- **Problem**: 商品コード column (C column) in inquiry Excel files was showing blank values
- **Root Cause**: Frontend was using `cruise_product.item_code` (from Excel file, often empty) instead of `matched_product.code` (from database)
- **Solution**: Modified `CruiseOrderSupplierAssignment.tsx:265` to prioritize database product code:
  ```typescript
  productCode: product.matchResult.matched_product?.code || product.matchResult.cruise_product.item_code || ''
  ```
- **Result**: Inquiry Excel files now display proper product codes from database, enabling suppliers to accurately identify products

### System Fixes and Redeployment (2025-09-11)
- **Sidebar Scrolling Fix**: Modified `/components/layout/Sidebar.tsx` to enable vertical scrolling for menu navigation, ensuring all menu items including "System Management" are accessible
- **Excel Download Bug Fix**: Fixed circular reference error in `EmailEditorPanel.tsx` where React event objects were being passed to API calls, causing JSON serialization failures
- **Parameter Transmission Fix**: Corrected `convertToPurchaseOrderRequest` function calls to pass complete supplier objects instead of just products arrays
- **Missing Dependency**: Added `PyYAML==6.0.1` to `backend/requirements.txt` to resolve import errors
- **Full System Redeployment**:
  - Backend: Successfully deployed to Google Cloud Run with updated dependencies
  - Frontend: Successfully deployed to Vercel with updated API endpoints
  - Health checks passed for both services
  - CORS configuration verified and working

### Simplified Product Upload (2025-07-14)
- New upload endpoint with automatic duplicate handling
- Row-by-row database insertion to prevent batch INSERT issues
- Enhanced error reporting with field-level validation
- Separate from existing generic upload system for zero risk