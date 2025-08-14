# iFreeiCloud IMEI Check Service

A beautiful React application with user accounts and a credit system for IMEI check services.

## Features

- User authentication (login/register)
- Credit system with packages and bonus credits
- Multiple IMEI check services with different credit costs
- Check history and user dashboard
- Beautiful Material UI interface
- Responsive design for mobile and desktop

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or remote)

### Installation

1. Clone the repository
2. Install dependencies for both client and server:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Configuration

The server uses a `.env` file in the server directory with the following variables:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ifree-check
JWT_SECRET=your-jwt-secret-key-123456
IFREE_API_KEY=SPU-N8X-COC-TGX-HYC-0VB-6KR-TNM
```

### Running the Application

You can start both the server and client with:

```bash
# In the root directory
npm run dev
```

Or start them separately:

```bash
# Start the server
cd server
npm run dev

# Start the client (in another terminal)
cd client
npm start
```

## Test Accounts

For testing purposes, you can use the following accounts:

- **Admin User**:
  - Email: admin@test.com
  - Password: admin123

- **Regular User**:
  - Email: user@test.com
  - Password: user123

## Adding IMEI Check Services

To add more IMEI check services, edit the `server/config/services.js` file. Each service requires:

- `id`: Numeric ID for the service (matching the iFreeiCloud API service ID)
- `name`: Display name for the service
- `description`: Short description of the service
- `creditCost`: Number of credits required to use this service
- `endpoint`: API endpoint URL

Example:

```javascript
{
  id: 999,
  name: 'New Service',
  description: 'Description of the new service',
  creditCost: 5,
  endpoint: 'https://api.ifreeicloud.co.uk'
}
```

## Creating Test IMEI Checks

For admin users, you can create test IMEI checks by sending a POST request to:

```
POST /api/imei/create-test-checks
```

This will add test checks for service 0 and service 131 to your user account.

## API Key

The application uses your iFreeiCloud API key:

```
SPU-N8X-COC-TGX-HYC-0VB-6KR-TNM
```

This key is stored in the `.env` file and is used for all API requests.
