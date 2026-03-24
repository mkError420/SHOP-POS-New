# Pharmacy POS - Offline Point of Sale System

A complete offline Pharmacy Point of Sale (POS) desktop application built with Electron, React, and SQLite.

## Features

- 🏥 **Product Management** - Add, edit, delete, and search medicines
- 💰 **POS Billing** - Fast billing system with cart management
- 📊 **Sales Reports** - Daily, monthly sales reports with charts
- 📦 **Inventory Management** - Stock tracking and low stock alerts
- 🧾 **Invoice Printing** - Generate and print professional invoices
- ⚡ **Offline First** - Works completely offline with local SQLite database
- 🖥️ **Desktop App** - Native Windows application with Electron

## Tech Stack

- **Frontend**: React.js with Vite
- **Desktop Framework**: Electron.js
- **Backend**: Node.js (inside Electron)
- **Database**: SQLite (local embedded)
- **State Management**: Zustand
- **Styling**: TailwindCSS
- **Build Tool**: Electron Builder

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Development

Start the development server:
```bash
npm run dev
```

## Build

Create Windows installer:
```bash
npm run dist
```

## Project Structure

```
pharmacy-pos/
├── electron/          # Electron main process files
├── database/          # Database schema and initialization
├── src/
│   ├── components/    # React components
│   ├── pages/         # Page components
│   ├── services/      # API services
│   ├── store/         # State management
│   └── utils/         # Utility functions
├── package.json
└── README.md
```

## Usage

1. **Add Products**: Navigate to Products page to add medicines with details like name, generic name, company, prices, stock, and expiry date.
2. **Create Sales**: Use the POS billing system to search medicines, add to cart, and generate invoices.
3. **View Reports**: Check sales reports and inventory status.
4. **Print Invoices**: Generate and print professional invoices for customers.

## Database Schema

The application uses SQLite with the following main tables:
- `products` - Medicine information
- `sales` - Sales records
- `sale_items` - Individual sale items

## Keyboard Shortcuts

- `Ctrl+K` - Quick product search
- `F1` - Navigate to Dashboard
- `F2` - Navigate to Products
- `F3` - Navigate to Sales (POS)
- `F4` - Navigate to Reports

## License

MKR License
