const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema(
  {
    lineId: Number,
    productId: Number,
    productName: String,
    quantity: Number,
    price: Number,
    subtotal: Number,
    gstAmount: Number,
    cgst: Number,
    sgst: Number,
    total: Number,
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    id: Number,
    serialNumber: String,
    productName: String,
    price: Number,
    availableQuantity: Number,
    gstPercent: Number,
  },
  { _id: false }
);

const billSchema = new mongoose.Schema(
  {
    id: Number,
    invoiceNumber: String,
    billingDate: String,
    customerDetails: {
      customerName: String,
      phoneNumber: String,
      state: String,
      city: String,
    },
    items: [billItemSchema],
    subtotal: Number,
    totalGst: Number,
    totalCgst: Number,
    totalSgst: Number,
    grandTotal: Number,
    totalItemsCount: Number,
  },
  { _id: false }
);

const appStateSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'billnow-main-state',
    },
    userId: String,
    role: {
      type: String,
      default: '',
    },
    activePage: {
      type: String,
      default: 'Dashboard',
    },
    products: {
      type: [productSchema],
      default: [],
    },
    bills: {
      type: [billSchema],
      default: [],
    },
    currentInvoice: {
      type: Number,
      default: 1,
    },
    currentProductSerial: {
      type: Number,
      default: 1,
    },
    revenue: {
      type: Number,
      default: 0,
    },
    customerDetails: {
      customerName: {
        type: String,
        default: '',
      },
      phoneNumber: {
        type: String,
        default: '',
      },
      state: {
        type: String,
        default: '',
      },
      city: {
        type: String,
        default: '',
      },
    },
    currentBillItems: {
      type: [billItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('AppState', appStateSchema);
