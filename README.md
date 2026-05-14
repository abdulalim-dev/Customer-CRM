# Customer CRM - React Application

A modern, responsive Customer Relationship Management (CRM) application built with React 19, Vite, TypeScript, and Tailwind CSS. Perfect for managing customer data, tracking orders, and handling customer communications.

## Features

✨ **Modern UI/UX** - Clean, responsive design with Tailwind CSS
📊 **Dashboard** - Real-time statistics (total customers, delivered, pending, emails)
➕ **Add Customers** - Easy customer entry with comprehensive form fields
📋 **Customer List** - Sortable, searchable customer database
✏️ **Edit/Delete** - Manage existing customer records
📤 **Export** - Export to CSV formats (Facebook Ads, Full CRM data)
📥 **Import** - Import customers from CSV files
💾 **Auto-Save** - Persistent storage using browser's localStorage
📱 **Responsive** - Works seamlessly on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite 8
- **Language**: TypeScript 6
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Storage**: Browser LocalStorage

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Features Explained

### Dashboard
Displays real-time statistics:
- Total customers count
- Delivered orders
- Active/pending orders
- Customers with email addresses

### Customer Management
- **Quick Add Tab**: Fast entry form for new customers
- **CRM Tab**: View, search, and filter all customers
- **Search & Filter**: Find customers by name, phone, or product
- **Status Badges**: Visual status indicators (Interested, Pending, Shipped, Delivered)

### CSV Export/Import
- **Facebook Audience Format**: Auto-converts phone numbers to Bangladesh format (880XXXXXXXXXX)
- **Full CRM Export**: Complete data backup with all fields
- **CSV Import**: Add customers in bulk from spreadsheets

## Data Fields

Required:
- Name
- Phone

Optional:
- Email
- Facebook Profile Link
- City
- Division (8 Bangladesh divisions)
- Product/Interest
- Status (4 options)
- Follow-up Date
- Notes

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Performance

- Bundle: ~213 KB (JavaScript)
- CSS: ~13 KB (minified)
- Load time: < 1 second

## License

MIT
