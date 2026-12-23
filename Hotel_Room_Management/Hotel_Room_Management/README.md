# Hotel Room Booking Management System — Modules 1, 2 and 3

FSD Workshop-1 / Mid Term Assessment 2 (Set 2).

## Technology stack
Node.js, Express.js, MongoDB, Mongoose, Postman and GitHub.

## Setup
1. Open this project folder in VS Code.
2. Install packages:
   ```bash
   npm install
   ```
3. Create `.env` in the project root (or rename `.env.example` to `.env`) and add your MongoDB Atlas connection string:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/hotelRoomDB
   ```
   Replace the placeholders with your Atlas database user and cluster details. Do not upload `.env` to GitHub.
4. Start the server:
   ```bash
   npm run dev
   ```
   Expected: `MongoDB connected successfully` and `Server running at http://localhost:5000`.

## Module 1 — Room Management
Fields: `roomNumber`, `roomType` (Single/Double/Deluxe), `pricePerNight`, `capacity`, `amenities`, `status` (Available/Maintenance).

| Method | Endpoint | Function |
|---|---|---|
| POST | `/api/rooms` | Add room |
| GET | `/api/rooms` | Retrieve all rooms |
| GET | `/api/rooms/:id` | Retrieve room by ID |
| PUT | `/api/rooms/:id` | Update room |
| DELETE | `/api/rooms/:id` | Delete room |

Example POST body:
```json
{
  "roomNumber": "101",
  "roomType": "Single",
  "pricePerNight": 1500,
  "capacity": 1,
  "amenities": ["WiFi", "AC", "TV"],
  "status": "Available"
}
```

## Module 2 — Customer Management
Fields: `customerName`, `email`, `phone`, `address`, `idProofType` (Aadhaar/Passport/Driving License), `createdAt` (automatically set).

| Method | Endpoint | Function |
|---|---|---|
| POST | `/api/customers` | Register customer |
| GET | `/api/customers` | Retrieve all customers |
| GET | `/api/customers/:id` | Retrieve customer by ID |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

Example POST body:
```json
{
  "customerName": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "address": "Ghaziabad, Uttar Pradesh",
  "idProofType": "Aadhaar"
}
```

Email must be unique. `createdAt` is generated automatically.

## Module 3 — Booking Management
Fields: `customerId` (Customer ObjectId reference), `roomId` (Room ObjectId reference), `checkInDate`, `checkOutDate`, `numberOfGuests`, `totalAmount`, `bookingStatus` (Confirmed/Cancelled), `bookingDate` (automatically set).

| Method | Endpoint | Function |
|---|---|---|
| POST | `/api/bookings` | Create a room booking |
| GET | `/api/bookings` | Retrieve all bookings |
| GET | `/api/bookings/:id` | Retrieve booking by ID |
| GET | `/api/bookings/customer/:customerId` | Retrieve bookings for a customer |
| PUT | `/api/bookings/:id/cancel` | Cancel a booking |

Example POST body (use IDs returned by the Room and Customer POST requests):
```json
{
  "customerId": "PASTE_CUSTOMER_OBJECT_ID",
  "roomId": "PASTE_ROOM_OBJECT_ID",
  "checkInDate": "2027-01-10",
  "checkOutDate": "2027-01-12",
  "numberOfGuests": 1
}
```

The API calculates `totalAmount` as the number of nights multiplied by the room's `pricePerNight`. It checks that the customer and room exist, the room is Available, the guest count does not exceed capacity, and the check-out date is after check-in. Booking cancellation changes `bookingStatus` to `Cancelled`.

## Recommended testing order in Postman
1. Create a room and copy its `_id`.
2. Register a customer and copy their `_id`.
3. Create a booking using both IDs.
4. Test GET all / GET by ID / GET customer bookings.
5. Test the booking cancellation endpoint.
6. Test customer and room update/delete endpoints.

## Error handling
The APIs return appropriate HTTP status codes for invalid input (400), duplicate room number/email (409), missing records (404), and unexpected server errors (500). Mongoose schema validation is enabled on create and update.

## Project structure
```text
Hotel_Room_Management_Module_1/
├── controllers/
│   ├── bookingController.js
│   ├── customerController.js
│   └── roomController.js
├── models/
│   ├── Booking.js
│   ├── Customer.js
│   └── Room.js
├── routes/
│   ├── bookingRoutes.js
│   ├── customerRoutes.js
│   └── roomRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

**Scope note:** The supplied classroom photos show the Module 2 fields and endpoints clearly. The top of the Module 3 field table is partly outside the photo; this implementation includes `customerId` and `roomId` as ObjectId references because the visible instruction requires Mongoose ObjectId relationships between Booking, Customer and Room. Please compare those two field names with the full original PDF before final submission.

## Frontend
Files are in `public/`. Copy `.env.example` to `.env`, set `MONGO_URI`, run `npm install` and `npm start`, then open http://localhost:5000.
