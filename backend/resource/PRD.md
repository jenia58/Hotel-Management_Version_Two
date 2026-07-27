# Hotel Management System — Product Requirements Document (PRD)

## 1. Project Overview

The **Hotel Management System** is a web-based platform designed to manage hotel rooms, users, bookings, payments, booking approvals, check-ins, cancellations, and customer notifications.

The system will contain two major interfaces:

1. **User / Customer Panel**
2. **Admin Panel**

The main objective is to provide a secure hotel room booking process while preventing fake bookings through phone verification, identity verification, deposit payments, and administrative approval.

---

# 2. Project Objectives

The system should allow:

* Customers to browse available hotel rooms.
* Customers to sort rooms by price.
* Customers to create secure accounts.
* Customers to verify their phone numbers using OTP.
* Customers to provide valid NID information.
* Customers to request a room booking.
* Customers to pay an initial booking deposit.
* Admins to review booking requests.
* Admins to approve or cancel booking requests.
* Customers to receive booking-related emails.
* Admins to manage rooms, bookings, and users.
* Customers to cancel reservations according to the cancellation policy.
* The system to maintain the complete booking lifecycle.

---

# 3. User Roles

## 3.1 Guest

A guest can:

* Visit the website.
* View available rooms.
* View room details.
* Sort rooms by price.
* Register an account.
* Login to an existing account.

A guest cannot book a room without completing the required account verification.

---

## 3.2 Registered User

A registered and verified user can:

* Login/logout.
* Browse rooms.
* View room information.
* Sort rooms by price.
* Submit booking requests.
* Pay the required booking deposit.
* View booking status.
* View previous bookings.
* Cancel eligible bookings.
* Receive email notifications.

---

## 3.3 Admin

The Admin can:

* Login to the Admin Dashboard.
* Add rooms.
* Update rooms.
* Delete rooms.
* View all rooms.
* View all users.
* View all bookings.
* Review booking requests.
* Check room availability.
* Approve bookings.
* Reject/cancel bookings.
* Change booking status.
* Manage check-ins.
* Mark bookings as completed.
* Review payment/deposit information.

---

# 4. Room Management Module

## 4.1 Add Room

The Admin should be able to create a new room.

### Required Room Fields

* Room ID
* Room Number
* Room Name/Title
* Room Type
* Description
* Price per night
* Maximum Guest Capacity
* Number of Beds
* Room Image
* Amenities
* Availability Status

### Example Room Types

* Single Room
* Double Room
* Deluxe Room
* Family Room
* Suite

### Room Status

Possible room availability statuses:

* Available
* Booked
* Occupied
* Maintenance
* Unavailable

---

# 5. Update Room

Admin can modify existing room information.

Admin should be able to update:

* Room name
* Room type
* Room number
* Price
* Description
* Guest capacity
* Number of beds
* Room image
* Amenities
* Availability

The system should update the room immediately after successful validation.

---

# 6. Delete Room

Admin can delete a room.

### Business Rules

A room should not be permanently deleted if:

* It currently has a confirmed booking.
* A customer is currently checked in.
* A future confirmed booking exists.

Recommended implementation:

Use **soft delete** instead of permanently removing the room from the database.

Example:

```text
isDeleted = true
```

Deleted rooms should no longer appear on the customer booking page.

---

# 7. Secure User Registration

To reduce fake accounts and fraudulent room bookings, the system should introduce multiple verification methods.

---

## 7.1 Phone Number Verification Using OTP

During registration or before making the first booking, the user must verify their phone number.

### Flow

1. User enters mobile number.
2. System validates the phone number.
3. System generates a one-time password.
4. OTP is sent to the user's phone.
5. User enters OTP.
6. System verifies OTP.
7. Phone number becomes verified.

### Recommended OTP Rules

* 6-digit numeric OTP.
* OTP expires after 5 minutes.
* OTP can only be used once.
* Maximum OTP attempts should be limited.
* Resend OTP should have a cooldown period.

Example:

```text
OTP: 583291
Expiry: 5 minutes
```

A booking should not proceed unless:

```text
phoneVerified = true
```

---

# 8. Email Verification / SMTP

SMTP should be configured for sending transactional emails.

For development/testing, a sandbox email service may be used.

Possible integrations include:

* SMTP Server
* Mailtrap or another sandbox SMTP service for development
* Production email service during deployment

Email verification can also be used to strengthen account security.

---

# 9. NID Verification

The user must provide NID information before completing a booking.

### Required Fields

* NID Number
* NID Holder Name

Optional future enhancement:

* NID Image Upload
* Automated NID verification

### Validation

NID must:

```text
Contain digits only
Minimum length: 10 digits
Maximum length: 17 digits
```

Validation pattern:

```regex
^\d{10,17}$
```

Examples:

```text
Valid:
1234567890
1234567890123
12345678901234567

Invalid:
12345
ABC1234567
1234-567890
```

---

# 10. Room Booking Module

The user should be able to book an available room.

### Booking Form

The booking form should contain:

* Room
* Check-in Date
* Check-out Date
* Number of Guests
* Customer Name
* Email
* Phone Number
* NID Number
* Total Price
* Deposit Amount

---

# 11. Booking Validation

Before creating a booking, the system should check:

### User Validation

* User is logged in.
* User account is active.
* Phone number is verified.
* Required NID information exists.

### Date Validation

Check-in date:

```text
Must not be in the past.
```

Check-out date:

```text
Must be after check-in date.
```

### Capacity Validation

Number of guests must not exceed:

```text
Room Maximum Capacity
```

### Availability Validation

The selected room must not already have an overlapping confirmed booking.

---

# 12. Booking Workflow

The recommended booking process is:

```text
User Selects Room
        ↓
Selects Check-in / Check-out
        ↓
System Checks Availability
        ↓
User Login/Register
        ↓
Phone OTP Verification
        ↓
NID Validation
        ↓
Booking Request Created
        ↓
Deposit Payment
        ↓
Booking Status = Pending
        ↓
Admin Reviews Booking
        ↓
Admin Approves / Rejects
        ↓
Confirmed or Cancelled
        ↓
Email Notification Sent
```

---

# 13. Admin Booking Approval

Booking should not automatically become fully confirmed after a customer submits a request.

The Admin must review the request.

Admin should check:

* Customer details
* NID information
* Phone verification
* Room
* Booking dates
* Number of guests
* Room availability
* Deposit payment status

The Admin can then:

```text
Approve Booking
or
Reject Booking
```

---

# 14. Booking Status

Every booking must have a booking status.

Supported statuses:

### 1. Pending

The booking has been submitted and is waiting for admin approval.

```text
PENDING
```

---

### 2. Confirmed

Admin has approved the reservation.

```text
CONFIRMED
```

---

### 3. Checked In

The guest has arrived and checked into the hotel.

```text
CHECKED_IN
```

---

### 4. Completed

The guest has checked out and the stay is completed.

```text
COMPLETED
```

---

### 5. Cancelled

The reservation was cancelled by:

* User
* Admin
* System

```text
CANCELLED
```

---

# 15. Recommended Booking Status Lifecycle

```text
PENDING
   ↓
CONFIRMED
   ↓
CHECKED_IN
   ↓
COMPLETED
```

Alternative path:

```text
PENDING → CANCELLED
```

or:

```text
CONFIRMED → CANCELLED
```

Invalid status transitions should be prevented.

For example:

```text
COMPLETED → PENDING
```

should not be allowed.

---

# 16. Booking Deposit

A customer must pay a deposit before the booking can be confirmed.

Example booking:

```text
Total Booking Amount: $100

Deposit: $20
Remaining Amount: $80
```

The remaining amount will be paid during hotel check-in.

---

# 17. Payment Gateway

Stripe can be used for online deposit payments.

### Payment Flow

```text
Booking Request
      ↓
Payment Page
      ↓
Customer Pays $20
      ↓
Stripe Confirms Payment
      ↓
Payment Record Saved
      ↓
Booking Sent for Admin Approval
```

For development:

```text
Stripe Sandbox/Test Mode
```

should be used.

Production payments should use:

```text
Stripe Live Mode
```

when the system goes live.

---

# 18. Payment Information

Recommended payment fields:

* Payment ID
* Booking ID
* User ID
* Payment Gateway
* Transaction ID
* Amount
* Currency
* Payment Type
* Payment Status
* Payment Date

### Payment Type

```text
DEPOSIT
FULL_PAYMENT
REFUND
```

### Payment Status

```text
PENDING
PAID
FAILED
REFUNDED
PARTIALLY_REFUNDED
```

---

# 19. Remaining Payment

Example:

```text
Room Price: $100
Deposit Paid: $20
Remaining: $80
```

At check-in, Admin should record the remaining payment.

Booking payment status can then become:

```text
PAID
```

---

# 20. Cancellation Policy

The system should contain a clearly defined cancellation policy.

### Policy

Customers can cancel their room booking up to:

```text
48 hours before check-in.
```

If eligible, the customer receives:

```text
50% refund
```

of the refundable payment amount, minus any applicable service fee.

---

# 21. Cancellation Example

Suppose:

```text
Deposit Paid = $20
Refund Rate = 50%
Service Fee = $2
```

Refund calculation:

```text
$20 × 50% = $10

Refund = $10 - $2

Final Refund = $8
```

The exact service fee should be configurable by the Admin/system.

---

# 22. Cancellation Restrictions

If cancellation occurs less than 48 hours before check-in:

```text
Refund = $0
```

unless the Admin manually approves an exception.

The cancellation policy should be displayed:

* On the room details page.
* Before booking confirmation.
* Inside booking details.

---

# 23. Booking Email Notifications

The system should automatically send emails for important booking events.

### Booking Request Email

```text
Your booking request has been received.
Status: Pending
```

### Booking Confirmed Email

```text
Your room booking has been confirmed.
```

The email should contain:

* Booking ID
* Room
* Check-in
* Check-out
* Deposit paid
* Remaining balance

---

### Booking Cancelled Email

```text
Your booking has been cancelled.
```

The email should include:

* Booking ID
* Cancellation date
* Reason
* Refund amount, if applicable

---

### Optional Future Emails

The system may later send:

* Check-in reminder
* Payment reminder
* Check-out reminder
* Booking completion email

---

# 24. Admin Booking Management

The Admin Dashboard should contain a **Bookings** section.

Admin can view:

* Booking ID
* Customer
* Room
* Check-in
* Check-out
* Total price
* Deposit
* Payment status
* Booking status
* Booking created date

Admin can filter bookings by:

* Pending
* Confirmed
* Checked In
* Completed
* Cancelled

---

# 25. Booking Details

Clicking a booking should display complete details.

### Customer Information

* Customer name
* Email
* Phone
* Phone verification status
* NID

### Room Information

* Room name
* Room number
* Room type
* Price

### Booking Information

* Check-in date
* Check-out date
* Number of nights
* Number of guests
* Booking status

### Payment Information

* Total amount
* Deposit
* Remaining amount
* Transaction ID
* Payment status

---

# 26. User Management

Admin should have a **Users** section.

Admin can view:

* User ID
* Name
* Email
* Phone
* Phone verification
* NID
* Registration date
* Number of bookings
* User status

User statuses may include:

```text
ACTIVE
BLOCKED
SUSPENDED
```

---

# 27. User Security Management

Admin should be able to suspend/block suspicious users.

Example reasons:

* Fake booking attempt
* Invalid NID
* Repeated payment failures
* Fraudulent activity
* Hotel policy violation

Blocked users should not be allowed to create new bookings.

---

# 28. booking.html Page

The `booking.html` page should show available hotel rooms.

Each room card should display:

* Room Image
* Room Name
* Room Type
* Price per Night
* Guest Capacity
* Amenities
* Availability
* Book Now button

---

# 29. Price Sorting

Users should be able to sort rooms according to price.

Required options:

```text
Price: Low to High
Price: High to Low
```

Optional additional sorting:

```text
Newest Room
Room Type
Guest Capacity
Availability
```

---

# 30. Room Filtering

Recommended filters:

* Room type
* Minimum price
* Maximum price
* Number of guests
* Number of beds
* Available dates

Example:

```text
Room Type: Deluxe
Guests: 2
Price: $50 – $150
Check-in: 20 August
Check-out: 22 August
```

---

# 31. Search Availability

Users should ideally provide:

```text
Check-in Date
Check-out Date
Number of Guests
```

before browsing rooms.

The system then returns only eligible available rooms.

---

# 32. Admin Dashboard

The Admin Dashboard should provide a summary.

### Dashboard Cards

* Total Rooms
* Available Rooms
* Occupied Rooms
* Pending Bookings
* Confirmed Bookings
* Checked-In Guests
* Completed Bookings
* Cancelled Bookings
* Total Users
* Total Revenue
* Deposits Received

---

# 33. Recommended Admin Navigation

```text
Dashboard

Rooms
 ├── All Rooms
 └── Add Room

Bookings
 ├── All Bookings
 ├── Pending
 ├── Confirmed
 ├── Checked In
 ├── Completed
 └── Cancelled

Users

Payments

Cancellations / Refunds

Settings
```

---

# 34. Customer Dashboard

Recommended navigation:

```text
Dashboard

My Bookings

Booking Details

Payments

Profile

Logout
```

---

# 35. Customer Booking History

Users should be able to see their previous and current bookings.

Information should include:

* Booking ID
* Room
* Check-in
* Check-out
* Price
* Deposit
* Remaining balance
* Payment status
* Booking status

---

# 36. Database Entities

The system will likely require the following major database entities:

```text
User
Room
Booking
Payment
OTP
Cancellation
Refund
EmailLog
```

---

# 37. User Entity

Recommended fields:

```text
id
name
email
password
phone
phoneVerified
nidNumber
role
status
createdAt
updatedAt
```

---

# 38. Room Entity

Recommended fields:

```text
id
roomNumber
name
type
description
price
capacity
beds
amenities
image
status
isDeleted
createdAt
updatedAt
```

---

# 39. Booking Entity

Recommended fields:

```text
id
userId
roomId
checkIn
checkOut
numberOfGuests
numberOfNights
totalAmount
depositAmount
remainingAmount
bookingStatus
paymentStatus
adminApprovedBy
approvedAt
cancelledAt
createdAt
updatedAt
```

---

# 40. Payment Entity

Recommended fields:

```text
id
bookingId
userId
transactionId
stripePaymentIntentId
amount
currency
paymentType
status
createdAt
updatedAt
```

---

# 41. Cancellation Entity

Recommended fields:

```text
id
bookingId
userId
reason
cancelledBy
cancellationTime
eligibleForRefund
refundPercentage
serviceFee
refundAmount
createdAt
```

---

# 42. OTP Entity

Recommended fields:

```text
id
userId
phone
otpHash
expiresAt
used
attemptCount
createdAt
```

OTP itself should preferably not be stored in plain text.

---

# 43. Core API Requirements

## Room APIs

```http
POST   /api/v1/rooms
GET    /api/v1/rooms
GET    /api/v1/rooms/:id
PATCH  /api/v1/rooms/:id
DELETE /api/v1/rooms/:id
```

---

## Booking APIs

```http
POST   /api/v1/bookings
GET    /api/v1/bookings/my-bookings
GET    /api/v1/bookings/:id
POST   /api/v1/bookings/:id/cancel
```

Admin:

```http
GET    /api/v1/admin/bookings
PATCH  /api/v1/admin/bookings/:id/status
POST   /api/v1/admin/bookings/:id/approve
POST   /api/v1/admin/bookings/:id/reject
```

---

## User APIs

```http
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/users/me
PATCH  /api/v1/users/me
```

Admin:

```http
GET    /api/v1/admin/users
GET    /api/v1/admin/users/:id
PATCH  /api/v1/admin/users/:id/status
```

---

## OTP APIs

```http
POST /api/v1/auth/send-otp
POST /api/v1/auth/verify-otp
```

---

## Payment APIs

```http
POST /api/v1/payments/create-payment-intent
POST /api/v1/payments/confirm
GET  /api/v1/payments/:bookingId
```

Stripe webhook:

```http
POST /api/v1/webhooks/stripe
```

---

# 44. Room Availability Logic

The system must prevent double booking.

Suppose an existing booking is:

```text
Check-in: August 10
Check-out: August 15
```

Another customer should not be able to confirm the same room for dates overlapping:

```text
August 11 – August 14
```

Availability checks should consider active booking statuses such as:

```text
CONFIRMED
CHECKED_IN
```

Depending on the payment/approval workflow, `PENDING` bookings may also temporarily reserve a room.

---

# 45. Temporary Booking Hold

Recommended enhancement:

When a user reaches the payment step, the system can temporarily reserve the room.

Example:

```text
Booking Hold = 15 minutes
```

If payment is not completed within the allowed time:

```text
Hold expires
Room becomes available again
```

This reduces simultaneous booking conflicts.

---

# 46. Security Requirements

The system should implement:

* Password hashing.
* JWT/session-based authentication.
* Role-based authorization.
* OTP expiration.
* OTP rate limiting.
* Login rate limiting.
* Booking rate limiting.
* Server-side input validation.
* Secure payment processing.
* Stripe webhook signature verification.
* NID validation.
* Admin-only management routes.
* Protection against SQL/NoSQL injection.
* XSS protection.
* CSRF protection where applicable.

---

# 47. Booking Security Strategy

The combination of:

```text
Account Registration
        +
Email Verification
        +
Phone OTP Verification
        +
NID Information
        +
$20 Deposit
        +
Admin Approval
```

provides significantly stronger protection against fake bookings than normal account registration alone.

---

# 48. Important Business Rules

### Rule 1

A room cannot be double-booked.

### Rule 2

A user cannot create a valid booking without phone verification.

### Rule 3

NID must contain between 10 and 17 numeric digits.

### Rule 4

Deposit must be successfully paid before Admin confirmation.

### Rule 5

Admin approval is required before the booking becomes confirmed.

### Rule 6

Only valid booking status transitions should be allowed.

### Rule 7

Cancellation/refund eligibility must be calculated based on check-in time.

### Rule 8

Users must receive booking confirmation/cancellation notifications.

### Rule 9

A room with an active/future confirmed booking should not be permanently deleted.

### Rule 10

A suspended or blocked user cannot create a booking.

---

# 49. Core Functional Requirements Summary

| ID    | Feature                    | Priority  |
| ----- | -------------------------- | --------- |
| FR-01 | Add Room                   | Must Have |
| FR-02 | Update Room                | Must Have |
| FR-03 | Delete Room                | Must Have |
| FR-04 | Room Listing               | Must Have |
| FR-05 | Price Sorting              | Must Have |
| FR-06 | User Registration          | Must Have |
| FR-07 | User Login                 | Must Have |
| FR-08 | Phone OTP Verification     | Must Have |
| FR-09 | Email/SMTP Integration     | Must Have |
| FR-10 | NID Validation             | Must Have |
| FR-11 | Room Booking               | Must Have |
| FR-12 | Room Availability Check    | Must Have |
| FR-13 | $20 Deposit Payment        | Must Have |
| FR-14 | Stripe Integration         | Must Have |
| FR-15 | Admin Booking Approval     | Must Have |
| FR-16 | Booking Status Management  | Must Have |
| FR-17 | Booking Confirmation Email | Must Have |
| FR-18 | Cancellation Email         | Must Have |
| FR-19 | Cancellation Policy        | Must Have |
| FR-20 | Refund Calculation         | Must Have |
| FR-21 | Admin Booking Management   | Must Have |
| FR-22 | Admin User Management      | Must Have |
| FR-23 | Customer Booking History   | Must Have |
| FR-24 | Check-In Management        | Must Have |
| FR-25 | Booking Completion         | Must Have |

---

# 50. MVP Scope

For the first production-ready version, implement:

```text
Authentication
       ↓
Phone OTP
       ↓
NID Validation
       ↓
Room Management
       ↓
Room Search & Sorting
       ↓
Booking
       ↓
Availability Validation
       ↓
$20 Stripe Deposit
       ↓
Admin Approval
       ↓
Booking Status Management
       ↓
Email Notifications
       ↓
Cancellation & Refund
       ↓
Check-In
       ↓
Completion
```

---

# 51. Future Enhancements

Possible future versions can include:

* Google login.
* Facebook login.
* Automated NID verification.
* Passport verification for foreign guests.
* Multiple hotel branches.
* Multiple room images.
* Room reviews and ratings.
* Promo codes.
* Dynamic pricing.
* Loyalty points.
* Online full payment.
* Invoice generation.
* QR-code check-in.
* Online check-in.
* Housekeeping management.
* Restaurant billing.
* Staff management.
* Revenue analytics.
* Occupancy reports.
* SMS booking confirmation.
* WhatsApp notifications.

---

# 52. Final Booking Architecture

```text
ROOM MANAGEMENT
      │
      ▼
ROOM SEARCH
      │
      ▼
AVAILABILITY
      │
      ▼
USER AUTHENTICATION
      │
      ▼
PHONE OTP + NID
      │
      ▼
BOOKING REQUEST
      │
      ▼
$20 DEPOSIT
      │
      ▼
PENDING
      │
      ▼
ADMIN REVIEW
   ┌──┴───────────┐
   ▼              ▼
CONFIRMED      CANCELLED
   │
   ▼
CHECKED IN
   │
   ▼
REMAINING $80 PAYMENT
   │
   ▼
COMPLETED
```

---

# 53. Success Criteria

The Hotel Management System will be considered successful when:

* Users can securely register.
* Fake bookings are significantly reduced through verification and deposits.
* Rooms cannot be double-booked.
* Admins can fully manage rooms.
* Admins can manage customers and bookings.
* Deposits can be securely collected.
* Booking approval is controlled by Admin.
* Booking lifecycle is clearly tracked.
* Cancellation/refund rules work automatically.
* Users receive appropriate email notifications.
* Customers can quickly find and sort available rooms.
* Admins have complete visibility of hotel booking activities.

---

## Final Core Modules

The project should therefore contain the following primary modules:

```text
1. Authentication
2. User Management
3. Phone OTP Verification
4. NID Verification
5. Room Management
6. Room Search & Availability
7. Booking Management
8. Admin Booking Approval
9. Payment & Deposit
10. Cancellation & Refund
11. Email Notification
12. Check-In / Check-Out
13. Admin Dashboard
14. Customer Dashboard
15. Booking History
```

These modules together provide a complete MVP foundation for a secure hotel room reservation and management platform.
