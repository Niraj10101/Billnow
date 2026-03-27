import React, { useState, useMemo } from 'react';

function Reports({ bills }) {
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedQuarter, setSelectedQuarter] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const [generatedBills, setGeneratedBills] = useState([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Extract unique values
  const availableYears = useMemo(() => {
    const years = bills.map(b => {
      const parts = String(b.billingDate).split('-');
      return parts.length === 3 ? parts[2] : '';
    }).filter(y => y !== '');
    return [...new Set(years)].sort((a, b) => b - a);
  }, [bills]);

  const availableStates = useMemo(() => {
    const states = bills.map(b => b.customerDetails?.state).filter(Boolean);
    return [...new Set(states)].sort();
  }, [bills]);

  const availableCities = useMemo(() => {
    const cities = bills
      .filter(b => (!selectedState || b.customerDetails?.state === selectedState))
      .map(b => b.customerDetails?.city)
      .filter(Boolean);
    return [...new Set(cities)].sort();
  }, [bills, selectedState]);

  const handleGenerateCustom = () => {
    const results = bills.filter(b => {
      const parts = String(b.billingDate).split('-');
      if (parts.length !== 3) return false;
      const month = parseInt(parts[1], 10);
      const year = parts[2];
      const quarter = Math.ceil(month / 3);

      if (selectedYear && year !== selectedYear) return false;
      if (selectedMonth && String(month) !== selectedMonth) return false;
      if (selectedQuarter && String(quarter) !== selectedQuarter) return false;
      if (selectedState && b.customerDetails?.state !== selectedState) return false;
      if (selectedCity && b.customerDetails?.city !== selectedCity) return false;

      return true;
    });

    setGeneratedBills(results);
    setHasGenerated(true);
  };

  const handleQuickReport = (type) => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    let results = [];

    if (type === 'yearly') {
      setSelectedYear(String(currentYear));
      setSelectedMonth('');
      setSelectedQuarter('');
      results = bills.filter(b => {
         const year = String(b.billingDate).split('-')[2];
         return year === String(currentYear);
      });
    } else if (type === 'monthly') {
      setSelectedYear(String(currentYear));
      setSelectedMonth(String(currentMonth));
      setSelectedQuarter('');
      results = bills.filter(b => {
         const parts = String(b.billingDate).split('-');
         if(parts.length < 3) return false;
         return parseInt(parts[1], 10) === currentMonth && parts[2] === String(currentYear);
      });
    } else if (type === 'weekly') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);
      
      results = bills.filter(b => {
        const parts = String(b.billingDate).split('-');
        if(parts.length < 3) return false;
        const bDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        return bDate >= sevenDaysAgo && bDate <= today;
      });
      setSelectedYear('');
      setSelectedMonth('');
      setSelectedQuarter('');
    }

    setGeneratedBills(results);
    setHasGenerated(true);
  };

  const totalRevenue = generatedBills.reduce((sum, b) => sum + b.grandTotal, 0);
  const totalItemsSold = generatedBills.reduce((sum, b) => sum + b.totalItemsCount, 0);

  return (
    <div className="page-wrapper">
      <h2 className="page-title">Report Generation</h2>

      <div className="card shadow-sm mb-4 border-top-brand hover-lift">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <h5 className="section-title text-brand mb-0">Custom Filters</h5>
            <div className="btn-group shadow-sm">
              <button className="btn btn-outline-brand fw-semibold" onClick={() => handleQuickReport('weekly')}>🗓 Weekly Report</button>
              <button className="btn btn-outline-brand fw-semibold" onClick={() => handleQuickReport('monthly')}>📅 Monthly Report</button>
              <button className="btn btn-outline-brand fw-semibold" onClick={() => handleQuickReport('yearly')}>📆 Yearly Report</button>
            </div>
          </div>
          <div className="row g-3">
            <div className="col-md-2">
              <label className="form-label">Year</label>
              <select className="form-select" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                <option value="">All Years</option>
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Quarter</label>
              <select className="form-select" value={selectedQuarter} onChange={(e) => setSelectedQuarter(e.target.value)}>
                <option value="">All Quarters</option>
                <option value="1">Q1 (Jan-Mar)</option>
                <option value="2">Q2 (Apr-Jun)</option>
                <option value="3">Q3 (Jul-Sep)</option>
                <option value="4">Q4 (Oct-Dec)</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Month</label>
              <select className="form-select" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                <option value="">All Months</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={String(m)}>{new Date(0, m - 1).toLocaleString('default', { month: 'short' })}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">State Region</label>
              <select className="form-select" value={selectedState} onChange={(e) => { setSelectedState(e.target.value); setSelectedCity(''); }}>
                <option value="">All States</option>
                {availableStates.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">City Region</label>
              <select className="form-select" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} disabled={!selectedState}>
                <option value="">All Cities</option>
                {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4 text-end">
            <button className="btn btn-brand px-5 fw-bold" onClick={handleGenerateCustom}>
              📥 Generate Custom Report
            </button>
          </div>
        </div>
      </div>

      {hasGenerated && (
        <>
          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="card shadow-sm h-100 hover-lift bg-light">
                <div className="card-body text-center py-4">
                  <h6 className="text-muted text-uppercase fw-bold tracking-wide">Bills Generated</h6>
                  <h2 className="display-5 fw-bold text-dark mt-2">{generatedBills.length}</h2>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm h-100 hover-lift bg-light">
                <div className="card-body text-center py-4">
                  <h6 className="text-muted text-uppercase fw-bold tracking-wide">Items Sold</h6>
                  <h2 className="display-5 fw-bold text-dark mt-2">{totalItemsSold}</h2>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm h-100 hover-lift bg-light border-brand border-2">
                <div className="card-body text-center py-4">
                  <h6 className="text-brand text-uppercase fw-bold tracking-wide">Total Revenue (incl GST)</h6>
                  <h2 className="display-5 fw-bold text-brand mt-2">₹{totalRevenue.toFixed(2)}</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="section-title mb-3">Generated Report Results</h5>
              <div className="table-responsive">
                <table className="table table-striped table-hover table-bordered align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Invoice</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Region</th>
                      <th>Items</th>
                      <th>GST Collected</th>
                      <th className="text-end">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatedBills.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-4">
                          No bills found for the selected timeframe/region.
                        </td>
                      </tr>
                    ) : (
                      generatedBills.map((bill) => (
                        <tr key={bill.id}>
                          <td className="fw-semibold text-brand">{bill.invoiceNumber}</td>
                          <td>{bill.billingDate}</td>
                          <td>{bill.customerDetails?.customerName || 'N/A'}</td>
                          <td>
                            {bill.customerDetails?.city || '-'}
                            {bill.customerDetails?.city && bill.customerDetails?.state ? ', ' : ''}
                            {bill.customerDetails?.state || '-'}
                          </td>
                          <td>{bill.totalItemsCount}</td>
                          <td>₹{Number(bill.totalGst || 0).toFixed(2)}</td>
                          <td className="text-end fw-bold">₹{Number(bill.grandTotal).toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
