import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import Layout from './components/Layout';
import AuthPage from './components/AuthPage';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Billing from './pages/Billing';
import Bills from './pages/Bills';
import Reports from './pages/Reports';

const defaultCustomerDetails = {
  customerName: '',
  phoneNumber: '',
};

function App() {
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('billnow-token') || '');
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [role, setRole] = useState('');
  const [activePage, setActivePage] = useState('Dashboard');

  // Main business states requested for the app
  const [products, setProducts] = useState([]);
  const [bills, setBills] = useState([]);
  const [currentInvoice, setCurrentInvoice] = useState(1);
  const [currentProductSerial, setCurrentProductSerial] = useState(1);
  const [revenue, setRevenue] = useState(0);

  // Current billing form and invoice line items
  const [customerDetails, setCustomerDetails] = useState(defaultCustomerDetails);
  const [currentBillItems, setCurrentBillItems] = useState([]);
  const [isStateLoading, setIsStateLoading] = useState(true);

  const isHydratingRef = useRef(true);

  useEffect(() => {
    const verifySession = async () => {
      if (!authToken) {
        setIsAuthLoading(false);
        setIsStateLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!response.ok) {
          throw new Error('Session expired');
        }

        const data = await response.json();
        setCurrentUser(data.user);
        setRole(data.user.role);
      } catch (error) {
        localStorage.removeItem('billnow-token');
        setAuthToken('');
        setCurrentUser(null);
        setRole('');
      } finally {
        setIsAuthLoading(false);
      }
    };

    verifySession();
  }, [authToken]);

  // Load all app data from MongoDB after successful login
  useEffect(() => {
    if (!authToken || !currentUser) {
      return;
    }

    const loadAppState = async () => {
      try {
        setIsStateLoading(true);
        isHydratingRef.current = true;

        const response = await fetch('/api/state', {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to load app data');
        }

        const state = await response.json();

  setRole(currentUser.role);
        setActivePage(state.activePage || 'Dashboard');
        setProducts(state.products || []);
        setBills(state.bills || []);
        setCurrentInvoice(state.currentInvoice || 1);
        setCurrentProductSerial(state.currentProductSerial || 1);
        setRevenue(state.revenue || 0);
        setCustomerDetails(state.customerDetails || { ...defaultCustomerDetails });
        setCurrentBillItems(state.currentBillItems || []);
      } catch (error) {
        console.error('Unable to load MongoDB data:', error.message);
      } finally {
        isHydratingRef.current = false;
        setIsStateLoading(false);
      }
    };

    loadAppState();
  }, [authToken, currentUser]);

  // Save app data to MongoDB whenever state changes
  useEffect(() => {
    if (isHydratingRef.current || !authToken || !currentUser) {
      return;
    }

    const saveAppState = async () => {
      try {
        await fetch('/api/state', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            activePage,
            products,
            bills,
            currentInvoice,
            currentProductSerial,
            revenue,
            customerDetails,
            currentBillItems,
          }),
        });
      } catch (error) {
        console.error('Unable to save MongoDB data:', error.message);
      }
    };

    saveAppState();
  }, [
    role,
    activePage,
    products,
    bills,
    currentInvoice,
    currentProductSerial,
    revenue,
    customerDetails,
    currentBillItems,
    authToken,
    currentUser,
  ]);

  const handleAuthSuccess = ({ token, user }) => {
    localStorage.setItem('billnow-token', token);
    setAuthToken(token);
    setCurrentUser(user);
    setRole(user.role);
    setActivePage('Dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('billnow-token');
    setAuthToken('');
    setCurrentUser(null);
    setRole('');
    setActivePage('Dashboard');
    setProducts([]);
    setBills([]);
    setCurrentInvoice(1);
    setCurrentProductSerial(1);
    setRevenue(0);
    setCustomerDetails({ ...defaultCustomerDetails });
    setCurrentBillItems([]);
    setIsStateLoading(false);
    isHydratingRef.current = true;
  };

  const handleAddProduct = (newProductData) => {
    const serialNumber = `PRD-${String(currentProductSerial).padStart(4, '0')}`;
    const newProduct = {
      id: Date.now(),
      serialNumber,
      ...newProductData,
    };

    setProducts((prevProducts) => [...prevProducts, newProduct]);
    setCurrentProductSerial((prev) => prev + 1);
  };

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) => (product.id === updatedProduct.id ? updatedProduct : product))
    );
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prevProducts) => prevProducts.filter((product) => product.id !== productId));
  };

  const handleAddBillItem = (productId, quantity) => {
    const selectedProduct = products.find((product) => product.id === productId);

    if (!selectedProduct) {
      return { success: false, message: 'Product not found.' };
    }

    if (selectedProduct.availableQuantity < quantity) {
      return { success: false, message: 'Insufficient stock for selected product.' };
    }

    const subtotal = selectedProduct.price * quantity;
    const gstPercent = selectedProduct.gstPercent || 0;
    const gstAmount = (subtotal * gstPercent) / 100;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    const total = subtotal + gstAmount;

    const billLine = {
      lineId: Date.now() + Math.random(),
      productId: selectedProduct.id,
      productName: selectedProduct.productName,
      quantity,
      price: selectedProduct.price,
      subtotal,
      gstAmount,
      cgst,
      sgst,
      total,
    };

    // Reduce stock immediately when item is added to invoice
    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === productId
          ? { ...product, availableQuantity: product.availableQuantity - quantity }
          : product
      )
    );

    setCurrentBillItems((prevItems) => [...prevItems, billLine]);
    return { success: true };
  };

  const handleRemoveBillItem = (lineId) => {
    const lineToRemove = currentBillItems.find((item) => item.lineId === lineId);

    if (!lineToRemove) {
      return;
    }

    // Restore stock when a bill line is removed
    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === lineToRemove.productId
          ? { ...product, availableQuantity: product.availableQuantity + lineToRemove.quantity }
          : product
      )
    );

    setCurrentBillItems((prevItems) => prevItems.filter((item) => item.lineId !== lineId));
  };

  const handleClearBill = () => {
    // Restore stock for all current invoice items
    setProducts((prevProducts) => {
      const restoredProducts = [...prevProducts];

      currentBillItems.forEach((item) => {
        const productIndex = restoredProducts.findIndex((product) => product.id === item.productId);

        if (productIndex !== -1) {
          restoredProducts[productIndex] = {
            ...restoredProducts[productIndex],
            availableQuantity: restoredProducts[productIndex].availableQuantity + item.quantity,
          };
        }
      });

      return restoredProducts;
    });

    setCurrentBillItems([]);
    setCustomerDetails({ ...defaultCustomerDetails });
  };

  const handleGenerateBill = () => {
    if (currentBillItems.length === 0) {
      return { success: false, message: 'Please add at least one product to generate bill.' };
    }

    const subtotal = currentBillItems.reduce((sum, item) => sum + item.subtotal, 0);
    const totalGst = currentBillItems.reduce((sum, item) => sum + item.gstAmount, 0);
    const totalCgst = currentBillItems.reduce((sum, item) => sum + item.cgst, 0);
    const totalSgst = currentBillItems.reduce((sum, item) => sum + item.sgst, 0);
    const grandTotal = currentBillItems.reduce((sum, item) => sum + item.total, 0);

    const totalItemsCount = currentBillItems.reduce((sum, item) => sum + item.quantity, 0);
    const invoiceNumber = `INV-${String(currentInvoice).padStart(4, '0')}`;

    const d = new Date();
    const billingDate = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;

    const newBill = {
      id: Date.now(),
      invoiceNumber,
      billingDate,
      customerDetails,
      items: currentBillItems,
      subtotal,
      totalGst,
      totalCgst,
      totalSgst,
      grandTotal,
      totalItemsCount,
    };

    setBills((prevBills) => [...prevBills, newBill]);
    setRevenue((prevRevenue) => prevRevenue + grandTotal);

    // Prepare fresh invoice
    setCurrentInvoice((prevInvoice) => prevInvoice + 1);
    setCurrentBillItems([]);
    setCustomerDetails({ ...defaultCustomerDetails });

    return { success: true };
  };

  const renderPage = () => {
    if (activePage === 'Dashboard') {
      return (
        <Dashboard
          role={role}
          products={products}
          bills={bills}
          revenue={revenue}
          onNavigate={setActivePage}
        />
      );
    }

    if (activePage === 'Products' && role === 'Admin') {
      return (
        <Products
          products={products}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      );
    }

    if (activePage === 'Billing') {
      return (
        <Billing
          products={products}
          currentInvoice={currentInvoice}
          customerDetails={customerDetails}
          setCustomerDetails={setCustomerDetails}
          currentBillItems={currentBillItems}
          onAddBillItem={handleAddBillItem}
          onRemoveBillItem={handleRemoveBillItem}
          onGenerateBill={handleGenerateBill}
          onClearBill={handleClearBill}
        />
      );
    }

    if (activePage === 'Bills') {
      return <Bills bills={bills} />;
    }

    if (activePage === 'Reports' && role === 'Admin') {
      return <Reports bills={bills} />;
    }

    return (
      <Dashboard
        role={role}
        products={products}
        bills={bills}
        revenue={revenue}
        onNavigate={setActivePage}
      />
    );
  };

  if (isAuthLoading || isStateLoading) {
    return (
      <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="card shadow-sm p-4">
          <h5 className="mb-2">Loading BillNow</h5>
          <p className="text-muted mb-0">Please wait...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <Layout
      role={role}
      userName={currentUser.name}
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    >
      {renderPage()}
    </Layout>
  );
}

export default App;
