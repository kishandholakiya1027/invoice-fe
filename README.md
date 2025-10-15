# Invoice Management System

A comprehensive invoice management system built with Next.js, Material-UI, and Razorpay integration.

## Features

### Finance Manager (Creditor) Functions:

- **Authentication**: Secure login system for finance managers
- **Create Invoices**: Generate invoices with customer details, amounts, and due dates
- **View Invoices**: Comprehensive invoice listing with search and filter capabilities
- **Generate Payment Links**: Create secure payment links for customers
- **Dashboard**: Overview of invoice statistics and quick actions

### Customer (Debtor) Functions:

- **No Login Required**: Customers can pay without creating accounts
- **Payment Links**: Secure payment processing through Razorpay
- **Payment Confirmation**: Real-time payment status updates

## Tech Stack

- **Frontend**: Next.js 15, React 19, Material-UI 5
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: NextAuth.js
- **Payments**: Razorpay integration
- **Styling**: Material-UI with custom theme

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000

# Razorpay Configuration (if using Razorpay)
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Integration

This application is designed to work with external APIs. The following endpoints are expected:

### Authentication Endpoints

- `POST /auth/login` - Login finance manager
- `POST /auth/register` - Register new finance manager
- `GET /auth/profile` - Get current user profile

### Invoice Endpoints

- `GET /invoices` - List invoices with search/filter
- `POST /invoices` - Create new invoice
- `GET /invoices/{id}` - Get specific invoice
- `PUT /invoices/{id}` - Update invoice
- `DELETE /invoices/{id}` - Delete invoice

### Payment Endpoints

- `POST /payments/generate-link` - Generate payment link for invoice
- `GET /payments/payment-page/{invoiceId}` - Get payment page for customer
- `POST /payments/callback` - Handle payment callback from Razorpay
- `GET /payments/verify/{invoiceId}` - Verify payment status

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new finance manager
- `POST /api/auth/[...nextauth]` - NextAuth.js endpoints

### Invoices

- `GET /api/invoices` - List invoices with search/filter
- `POST /api/invoices` - Create new invoice
- `GET /api/invoices/[id]` - Get specific invoice

### Payment Links

- `POST /api/payment-links` - Generate payment link
- `GET /api/payment-links/[token]` - Get invoice by payment token

### Payments

- `POST /api/payments/verify` - Verify Razorpay payment

## Test Cases

### Finance Manager Authentication

1. **Successful Login**: Valid credentials grant access to dashboard
2. **Invalid Credentials**: Incorrect credentials show error message

### Invoice Management

3. **Create Invoice**: Generate invoice with all required fields
4. **Missing Information**: Show validation errors for incomplete data
5. **View Invoices**: Display all invoices with pagination
6. **Search Invoices**: Filter by invoice number or customer name
7. **Filter Invoices**: Filter by payment status

### Payment Links

8. **Generate Payment Link**: Create secure payment URL
9. **Payment Processing**: Customer can pay through link
10. **Payment Confirmation**: Success/failure status updates
11. **Expired Links**: Handle expired payment links gracefully

## Razorpay Setup

1. Create a Razorpay account at [razorpay.com](https://razorpay.com)
2. Get your API keys from the dashboard
3. Add the keys to your environment variables
4. Configure webhook URLs for payment verification

## Database Schema

The system uses the following main entities:

- **Users**: Finance managers with authentication
- **Invoices**: Invoice records with customer details
- **PaymentLinks**: Secure payment tokens
- **Payments**: Payment transaction records

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Razorpay signature verification
- Input validation and sanitization
- Secure payment link generation

## Deployment

The application can be deployed to platforms like:

- Vercel (recommended for Next.js)
- Netlify
- AWS
- DigitalOcean

Make sure to:

1. Set up production database (PostgreSQL)
2. Configure environment variables
3. Set up Razorpay production keys
4. Configure domain for payment links

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
