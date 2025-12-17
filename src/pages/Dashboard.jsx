import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { datasetService } from '../services/datasetService';
import SubscriptionModal from '../components/SubscriptionModal';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  useEffect(() => {
    // Only load datasets if user is logged in
    if (user) {
      loadDatasets();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadDatasets = async () => {
    try {
      const data = await datasetService.getAllDatasets();
      setDatasets(data.datasets || []);
    } catch (error) {
      console.error('Failed to load datasets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDatasetClick = (datasetId) => {
    if (!user) {
      // Check if it's a sample dataset (not a real MongoDB ObjectId)
      if (datasetId.startsWith('sample-')) {
        // For sample datasets, just redirect to login without dataset ID
        // After login, user will see real datasets on dashboard
        navigate('/login');
      } else {
        // For real dataset IDs, redirect to login with the dataset ID as return path
        navigate(`/login?redirect=/dataset/${datasetId}`);
      }
    } else {
      // User is logged in, navigate directly to dataset
      navigate(`/dataset/${datasetId}`);
    }
  };

  const companies = [
    'Decathlon', 'Zudio', 'FirstCry', 'Nykaa', 'Blinkit', 'DMart'
  ];

  // Hardcoded sample datasets to show after actual datasets
  const hardcodedDatasets = [
    { id: 'india-macro', name: 'India Macroeconomics Indicator Report', description: 'Comprehensive macroeconomic indicators and analysis for India', fileType: 'xlsx', sheets: [] },
    { id: 'sample-1', name: 'Population Data', description: 'Comprehensive population data across India', fileType: 'csv', sheets: [] },
    { id: 'sample-2', name: 'Retail Market Analysis', description: 'Detailed retail market insights and trends', fileType: 'xlsx', sheets: ['Sheet1', 'Sheet2'] },
    { id: 'sample-3', name: 'Consumer Behavior Data', description: 'Consumer behavior patterns and analytics', fileType: 'csv', sheets: [] },
    { id: 'sample-retail', name: 'Retail', description: 'Retail market data and insights', fileType: 'csv', sheets: [] },
    { id: 'sample-ecommerce', name: 'eCommerce', description: 'E-commerce market trends and analysis', fileType: 'csv', sheets: [] },
    { id: 'sample-qcommerce', name: 'Q-Commerce', description: 'Quick commerce market data', fileType: 'csv', sheets: [] },
    { id: 'sample-beauty', name: 'Beauty', description: 'Beauty market insights and trends', fileType: 'csv', sheets: [] },
    { id: 'sample-fashion', name: 'Fashion', description: 'Fashion industry data and analytics', fileType: 'csv', sheets: [] },
    { id: 'sample-foodservice', name: 'Foodservice', description: 'Foodservice market data', fileType: 'csv', sheets: [] },
    { id: 'sample-payments', name: 'Payments', description: 'Payment industry insights and trends', fileType: 'csv', sheets: [] },
    { id: 'sample-airport-retail', name: 'Airport Retail', description: 'Airport retail market data', fileType: 'csv', sheets: [] },
    { id: 'sample-liquor', name: 'Liquor', description: 'Liquor market insights and trends', fileType: 'csv', sheets: [] },
    { id: 'sample-smartphones', name: 'Smartphones', description: 'Smartphone market data and analysis', fileType: 'csv', sheets: [] },
  ];

  // Get names of actual datasets to avoid duplicates
  const actualDatasetNames = datasets.map(d => d.name.toLowerCase().trim());
  
  // Filter out sample datasets that have the same name as actual datasets
  const filteredSampleDatasets = hardcodedDatasets.filter(
    sample => !actualDatasetNames.includes(sample.name.toLowerCase().trim())
  );
  
  // Combine actual datasets first, then filtered sample ones
  const allDatasets = user ? [...datasets, ...filteredSampleDatasets] : hardcodedDatasets;

  return (
    <div className="dashboard">
      <section className="hero">
        <input 
          className="search-box" 
          placeholder="Search markets, brands, cities, categories..." 
        />
      </section>

      <section className="kpi-grid">
        <div className="card">
          <h3>₹XXT</h3>
          <p>Retail Market Size</p>
        </div>
        <div className="card">
          <h3>₹XXB</h3>
          <p>Online Commerce</p>
        </div>
        <div className="card">
          <h3>₹XXB</h3>
          <p>Quick Commerce</p>
        </div>
        <div className="card">
          <h3>XXB Txns</h3>
          <p>UPI Payments (Monthly)</p>
        </div>
      </section>

      <section className="dashboards">
        <div className="dash-card">Retail Store Locator →</div>
        <div className="dash-card">UPI & Payments Monitor →</div>
        <div className="dash-card">Quick Commerce Tracker →</div>
      </section>

      <section className="charts">
        <div className="chart">Chart: Zudio Store Growth</div>
        <div className="chart">Chart: UPI Volume Trend</div>
        <div className="chart">Chart: Beauty Market YoY</div>
      </section>

      <section className="datasets-section">
        <h2 className="section-title">Available Datasets</h2>
        <div className="markets">
          {allDatasets.map((dataset) => (
            <div
              key={dataset.id}
              className="market-tile"
              onClick={() => {
                if (!user) {
                  if (dataset.id.startsWith('sample-')) {
                    navigate('/login');
                  } else {
                    // Determine route based on dataset type
                    const route = dataset.datasetType === 'insight' ? '/insights/dataset' : '/markets/dataset';
                    navigate(`/login?redirect=${route}?datasetId=${dataset.id}`);
                  }
                } else {
                  // Navigate based on dataset type
                  const route = dataset.datasetType === 'insight' ? '/insights/dataset' : '/markets/dataset';
                  navigate(`${route}?datasetId=${dataset.id}`);
                }
              }}
            >
              {dataset.name}
            </div>
          ))}
        </div>
      </section>


      <section className="companies">
        {companies.map((company, index) => (
          <div key={index} className="company-tile">{company}</div>
        ))}
      </section>

      <section className="reports">
        <div className="report-card">K-Beauty India 2025 →</div>
        <div className="report-card">Quick Commerce Outlook →</div>
        <div className="report-card">India Retail Landscape →</div>
      </section>

      {!user && (
        <section className="cta">
          <h2>Unlock India's Retail & Consumer Data</h2>
          <p>Full access to dashboards, charts, reports & weekly insights</p>
          <button onClick={() => setShowSubscriptionModal(true)}>Subscribe to Datum Premium</button>
        </section>
      )}

      {user && (
        <section className="cta">
          <h2>Unlock India's Retail & Consumer Data</h2>
          <p>Full access to dashboards, charts, reports & weekly insights</p>
          <button onClick={() => setShowSubscriptionModal(true)}>Upgrade to Premium</button>
        </section>
      )}

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
      />
    </div>
  );
};

export default Dashboard;
