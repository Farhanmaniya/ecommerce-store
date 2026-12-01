# Weft - E-commerce Clothing Store

A full-stack e-commerce web app: a Laravel REST API and a React single-page frontend.
Customers can browse clothing, pick size and color, manage a cart and place orders.
Admins can manage products and orders.

## Tech stack

- Backend: Laravel 13, PHP 8.4, MySQL, Laravel Sanctum (token authentication)
- Frontend: React, Vite, Tailwind CSS, React Router, Axios

## Features

Customer
- Register, login, logout
- Product list with category filter, search and pagination
- Product detail with size and color variants and live stock
- Cart: add, update quantity, remove (stored on the server per user)
- Checkout with shipping details (cash on delivery) and order history

Admin
- Separate admin area with its own navigation
- Add, edit and delete products, including image upload and size/color/stock variants
- View all orders and change their status

## Requirements

- PHP 8.3 or newer (developed on 8.4) with these extensions enabled: pdo_mysql, mbstring, openssl, fileinfo, curl, zip
- Composer 2
- Node.js 20.19+ or 22+ and npm
- MySQL (XAMPP works)

## Setup: backend

1. Start MySQL (for example from the XAMPP control panel) and create an empty database named `ecommerce`
   (phpMyAdmin: New, name `ecommerce`, collation `utf8mb4_unicode_ci`).

2. Install and configure:

```bash
cd ecommerce-api
composer install
cp .env.example .env
php artisan key:generate
```

On Windows Command Prompt use `copy .env.example .env`.
If your MySQL user or password differs from `root` with an empty password, edit the `DB_` lines in `.env`.

3. Create the tables, sample data and the image link, then start the server:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

The API runs at http://127.0.0.1:8000/api

## Setup: frontend

In a second terminal:

```bash
cd ecommerce-web
npm install
npm run dev
```

Open http://localhost:5173

The frontend expects the API at http://127.0.0.1:8000/api.
To use a different address, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Test logins

| Role     | Email                | Password    |
|----------|----------------------|-------------|
| Admin    | admin@example.com    | 123@admin   |
| Customer | customer@example.com | password123 |

Admins are taken to the admin area (`/admin`) after login.
You can also register a new customer account from the Register page.

## Main API routes

All routes are under `/api`. Send `Accept: application/json`; protected routes need `Authorization: Bearer <token>`.

| Access   | Method and route                                   | Purpose                              |
|----------|----------------------------------------------------|--------------------------------------|
| Public   | POST /register, POST /login                        | Create account, get token            |
| Public   | GET /categories                                    | List categories                      |
| Public   | GET /products (search, category, page)             | Active products with variants        |
| Public   | GET /products/{slug}                               | Product detail                       |
| Customer | GET /me, POST /logout                              | Current user, revoke token           |
| Customer | GET/POST /cart, PUT/DELETE /cart/{id}              | Cart                                 |
| Customer | POST /orders, GET /orders, GET /orders/{id}        | Checkout and own orders              |
| Admin    | GET/POST /admin/products                           | List and create products             |
| Admin    | GET/PUT/DELETE /admin/products/{id}                | View, update, delete a product       |
| Admin    | POST /admin/categories, POST /admin/upload         | Create category, upload an image     |
| Admin    | GET /admin/orders, PUT /admin/orders/{id}/status   | All orders, change status            |

## How it works

- Authentication uses Sanctum personal access tokens. The token is stored in the browser and sent as a Bearer header.
- Admin routes are protected by an `admin` middleware that checks the user's role.
  The role cannot be set through registration.
- The cart is stored in the database per user. Prices and totals are always calculated on the server.
- Checkout runs in a database transaction and locks the stock rows, so stock cannot go below zero
  even with simultaneous orders.
- Order items keep a copy of the product name, size, color and price, so order history stays correct
  if a product is edited or deleted later.
- Each product has variants (size and color), and every variant has its own stock.
- All input is validated on the server. The frontend escapes all rendered values.

## Project structure

```
ecommerce-api/    Laravel API (routes/api.php, app/Http/Controllers, app/Models, database/migrations)
ecommerce-web/    React app (src/pages, src/components, src/layouts, src/context)
```

## Known limitations

- Payment is cash on delivery only (no payment gateway).
- Tokens do not expire and there is no rate limiting on login.
- Cancelling an order does not return the items to stock.

## Troubleshooting

- "could not find driver": enable `extension=pdo_mysql` in `php.ini`, then restart the terminal.
- Product images are missing: run `php artisan storage:link`.
- Network error in the browser: make sure `php artisan serve` is running on port 8000.
  If you use another port, set `VITE_API_URL` in `ecommerce-web/.env`.
- A generic 500 error: set `APP_DEBUG=true` in `.env` to see the error details.