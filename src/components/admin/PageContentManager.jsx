import React, { useState, useEffect } from 'react';
import { datasetService } from '../../services/datasetService';
import './PageContentManager.css';

const PageContentManager = ({ datasetId, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Default content matching what's currently shown in MarketDetail
  const defaultFormData = {
    datasetType: 'forecast',
    title: 'Global Online Market Forecast 2023-28',
    subtitle: "Key Findings of Datum's Global Online Population Forecast 2023 -28  • Source: Datum Intelligence",
    kpis: [
      { value: '6.1 bn', label: 'Global Total Online Population (2025F)' },
      { value: '75%', label: 'As % of Total Population (2025F)' },
      { value: '937 mn', label: 'Global New Internet User Addition (2023-2028)' },
      { value: '352 mn', label: 'North America Total Online Population (2028F)' }
    ],
    introTitle: 'Global Online Population to Reach 6.6 Billion by 2028',
    introDescription: 'The global online market is expected to reach 6.6 billion by 2028, representing a significant increase from the current 5.7 billion internet users worldwide. This growth will be fueled by several factors, including improved internet infrastructure, affordable data plans, and widespread adoption of smartphones in developing countries. As the digital landscape expands, the internet will continue to play a crucial role in shaping various aspects of daily life, including communication, entertainment, education, and commerce. This projection underscores the importance of digital inclusion and highlights the immense potential for businesses and organizations to tap into the rapidly growing online market.',
    drivers: [
      'Premiumisation trends',
      'Gen-Z adoption & social commerce',
      'Q-commerce trial & replenishment',
      'Accelerated online discovery'
    ],
    challenges: [
      'High acquisition costs',
      'Discounting pressure',
      'Category fragmentation',
      'Volatile offline productivity'
    ],
    insights: [
      'Premiumisation accelerates fastest in metros.',
      'Q-commerce drives trial in Tier-2/3 cities.',
      'D2C brands benefit from deeper assortments and stronger fundamentals.'
    ],
    charts: [],
    categories: ['Skincare', 'Haircare', 'Makeup'],
    relatedReports: [
      { name: 'Beauty Market Report', link: '#' },
      { name: 'Q-Commerce Beauty Tracker', link: '#' },
      { name: 'Consumer Insights 2025', link: '#' }
    ],
    tabs: [
      { 
        key: 'executive', 
        label: 'Executive Summary', 
        content: { 
          html: `<div>
  <div class="chart-box">
    <div class="chart-text">
      <h1>Global Online Population to Reach 6.6 Billion by 2028</h1>
      <span>The global online population is expected to reach 6.6 billion by 2028, representing a significant increase from the current 5.7 billion internet users worldwide. This growth will be fueled by several factors, including improved internet infrastructure, affordable data plans, and widespread adoption of smartphones in developing countries. As the digital landscape expands, the internet will continue to play a crucial role in shaping various aspects of daily life, including communication, entertainment, education, and commerce. This projection underscores the importance of digital inclusion and highlights the immense potential for businesses and organizations to tap into the rapidly growing online market.</span>
    </div>
  </div>
  <div class="chart-box">
    <div class="chart-text">
      <h1>Asia Pacific Accounts for More Than 50% Online Users</h1>
      <span>Asia Pacific, a region with rapid digital adoption and a thriving technology sector, is home to more than half of the world's internet users. With over 2.9 billion people online, the region accounts for more than 50% of the global online population, solidifying its position as a major player in the digital landscape. This massive online population has driven Asia Pacific to become one of the fastest-growing digital markets. The region is a leader in cashless transactions, thanks to the widespread adoption of digital payment methods such as e-commerce, mobile payments, and social commerce.</span>
    </div>
    <img src="https://www.datumintell.in/content/images/2024/04/Screenshot-2024-04-18-at-10.53.47-AM.png" alt="Chart 2" class="chart-img" />
  </div>
  <div class="chart-box">
    <div class="chart-text">
      <h1>Asia and MEA Leads Will Account for 85% of New Online Users</h1>
      <span>Over the coming years, a staggering 937 million new internet users are projected to join the online world, with Asia and the Middle East and Africa (MEA) accounting for an impressive 85% of this growth. This significant expansion in internet adoption will bring millions of people online for the first time, driving digital innovation and economic development in these regions.</span>
    </div>
    <img src="https://www.datumintell.in/content/images/2024/04/Screenshot-2024-04-18-at-11.12.40-AM.png" alt="Chart 3" class="chart-img" />
  </div>
</div>` 
        } 
      },
      { 
        key: 'method', 
        label: 'Methodology', 
        content: { 
          html: `<div class="method-box">
  <p>
    Datum Forecast is a comprehensive, data-driven solution that offers invaluable insights into the factors shaping various industries. By providing a quantitative framework for assessing market drivers and inhibitors, it empowers clients to make well-informed investment decisions and develop strategic plans that capitalize on growth opportunities while mitigating potential risks. <br />
    To forecast upcoming market trends and opportunities, our market sizing and forecasting team makes use of statistical models, time series analysis, and other forecasting approaches. <br />
    To create precise estimates, we take into account elements like historical data, market drivers, economic indicators, consumer behaviour, and the competitive environment. <br />
    Our forecasting and trend analysis enable businesses to anticipate market shifts, adapt their strategies, and stay ahead of the competition. <br />
    Our dedicated team produces over 30 forecasts annually, enabling a comprehensive understanding of global market trends. <br />
    Source: Datum Global Online Population Forecast 2023-28
  </p>
</div>` 
        } 
      },
      { 
        key: 'defs', 
        label: 'Definitions', 
        content: { 
          html: `<div class="text-xl space-y-6">
  <p>
    Online population. Total number of individuals or users who have access to the internet and regularly use it for various purposes, such as communication, information gathering, entertainment, shopping, and more (at least once in a month)
  </p>
</div>` 
        } 
      },
      { 
        key: 'data', 
        label: 'Data', 
        content: { 
          html: `<div class="text-xl">
  <!-- Data tab content is dynamically loaded from Excel files -->
</div>` 
        } 
      }
    ]
  };

  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    const fetchPageContent = async () => {
      if (!datasetId) {
        // If no datasetId, use defaults
        setFormData(defaultFormData);
        return;
      }
      
      try {
        setLoading(true);
        const response = await datasetService.getPageContent(datasetId);
        if (response.dataset && response.dataset.pageContent) {
          const pc = response.dataset.pageContent;
          const datasetType = response.dataset.datasetType || defaultFormData.datasetType;
          
          // For insight type, use empty tabs if none exist; for forecast, use defaults
          const defaultTabs = datasetType === 'insight' ? [] : defaultFormData.tabs;
          
          // Merge saved content with defaults (use saved if exists, otherwise use default)
          setFormData({
            datasetType: datasetType,
            title: pc.title || defaultFormData.title,
            subtitle: pc.subtitle || defaultFormData.subtitle,
            kpis: pc.kpis && pc.kpis.length > 0 ? pc.kpis : defaultFormData.kpis,
            introTitle: pc.introTitle || defaultFormData.introTitle,
            introDescription: pc.introDescription || defaultFormData.introDescription,
            drivers: pc.drivers && pc.drivers.length > 0 ? pc.drivers : defaultFormData.drivers,
            challenges: pc.challenges && pc.challenges.length > 0 ? pc.challenges : defaultFormData.challenges,
            insights: pc.insights && pc.insights.length > 0 ? pc.insights : defaultFormData.insights,
            charts: pc.charts && pc.charts.length > 0 ? pc.charts : defaultFormData.charts,
            categories: pc.categories && pc.categories.length > 0 ? pc.categories : defaultFormData.categories,
            relatedReports: pc.relatedReports && pc.relatedReports.length > 0 ? pc.relatedReports : defaultFormData.relatedReports,
            tabs: pc.tabs && pc.tabs.length > 0 ? pc.tabs : defaultTabs
          });
          
          // Ensure tabs have sections array for insight type
          if (datasetType === 'insight') {
            setFormData(prev => ({
              ...prev,
              tabs: prev.tabs.map(tab => ({
                ...tab,
                sections: tab.sections || []
              }))
            }));
          }
        } else {
          // No saved content, use defaults
          // Try to fetch dataset type if datasetId exists
          const fetchDatasetType = async () => {
            try {
              const response = await datasetService.getPageContent(datasetId);
              if (response.dataset?.datasetType === 'insight') {
                setFormData({ ...defaultFormData, datasetType: 'insight', tabs: [] });
              } else {
                setFormData(defaultFormData);
              }
            } catch (err) {
              // If can't fetch, use defaults
              setFormData(defaultFormData);
            }
          };
          
          if (datasetId) {
            fetchDatasetType();
          } else {
            setFormData(defaultFormData);
          }
        }
      } catch (err) {
        console.error('Error loading page content, using defaults:', err);
        // On error, use defaults
        setFormData(defaultFormData);
        setError('Failed to load saved content. Using default values.');
      } finally {
        setLoading(false);
      }
    };

    fetchPageContent();
  }, [datasetId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!datasetId) {
      setError('Dataset ID is missing');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      console.log('Updating page content for dataset:', datasetId, formData);
      const response = await datasetService.updatePageContent(datasetId, formData);
      console.log('Update response:', response);
      setSuccess('Page content updated successfully!');
      setTimeout(() => {
        if (onClose) onClose();
      }, 1500);
    } catch (err) {
      console.error('Error updating page content:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update page content';
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const updateKPIs = (index, field, value) => {
    const newKPIs = [...formData.kpis];
    newKPIs[index][field] = value;
    setFormData({ ...formData, kpis: newKPIs });
  };

  const updateArray = (field, index, value) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData({ ...formData, [field]: newArray });
  };

  const updateRelatedReport = (index, field, value) => {
    const newReports = [...formData.relatedReports];
    newReports[index][field] = value;
    setFormData({ ...formData, relatedReports: newReports });
  };

  const updateTabContent = (index, value) => {
    const newTabs = [...formData.tabs];
    newTabs[index].content.html = value;
    setFormData({ ...formData, tabs: newTabs });
  };

  const addTab = () => {
    const newTab = {
      key: `tab-${Date.now()}`,
      label: 'New Tab',
      content: { html: '' },
      sections: []
    };
    setFormData({ ...formData, tabs: [...formData.tabs, newTab] });
  };

  const removeTab = (index) => {
    const newTabs = formData.tabs.filter((_, i) => i !== index);
    setFormData({ ...formData, tabs: newTabs });
  };

  const updateTabKey = (index, value) => {
    const newTabs = [...formData.tabs];
    newTabs[index].key = value;
    setFormData({ ...formData, tabs: newTabs });
  };

  const updateTabLabel = (index, value) => {
    const newTabs = [...formData.tabs];
    newTabs[index].label = value;
    setFormData({ ...formData, tabs: newTabs });
  };

  const addSection = (tabIndex) => {
    const newTabs = [...formData.tabs];
    if (!newTabs[tabIndex].sections) {
      newTabs[tabIndex].sections = [];
    }
    newTabs[tabIndex].sections.push({
      heading: '',
      content: { html: '' },
      charts: []
    });
    setFormData({ ...formData, tabs: newTabs });
  };

  const removeSection = (tabIndex, sectionIndex) => {
    const newTabs = [...formData.tabs];
    newTabs[tabIndex].sections = newTabs[tabIndex].sections.filter((_, i) => i !== sectionIndex);
    setFormData({ ...formData, tabs: newTabs });
  };

  const updateSection = (tabIndex, sectionIndex, field, value) => {
    const newTabs = [...formData.tabs];
    if (field === 'heading') {
      newTabs[tabIndex].sections[sectionIndex].heading = value;
    } else if (field === 'content') {
      newTabs[tabIndex].sections[sectionIndex].content.html = value;
    }
    setFormData({ ...formData, tabs: newTabs });
  };

  const addSectionChart = (tabIndex, sectionIndex) => {
    const newTabs = [...formData.tabs];
    if (!newTabs[tabIndex].sections[sectionIndex].charts) {
      newTabs[tabIndex].sections[sectionIndex].charts = [];
    }
    newTabs[tabIndex].sections[sectionIndex].charts.push({
      title: '',
      embedCode: ''
    });
    setFormData({ ...formData, tabs: newTabs });
  };

  const updateSectionChart = (tabIndex, sectionIndex, chartIndex, field, value) => {
    const newTabs = [...formData.tabs];
    newTabs[tabIndex].sections[sectionIndex].charts[chartIndex][field] = value;
    setFormData({ ...formData, tabs: newTabs });
  };

  const removeSectionChart = (tabIndex, sectionIndex, chartIndex) => {
    const newTabs = [...formData.tabs];
    newTabs[tabIndex].sections[sectionIndex].charts = newTabs[tabIndex].sections[sectionIndex].charts.filter((_, i) => i !== chartIndex);
    setFormData({ ...formData, tabs: newTabs });
  };

  const addChart = () => {
    setFormData({
      ...formData,
      charts: [...formData.charts, { title: '', embedCode: '', position: 'custom' }]
    });
  };

  const updateChart = (index, field, value) => {
    const newCharts = [...formData.charts];
    newCharts[index][field] = value;
    setFormData({ ...formData, charts: newCharts });
  };

  const removeChart = (index) => {
    const newCharts = formData.charts.filter((_, i) => i !== index);
    setFormData({ ...formData, charts: newCharts });
  };

  if (loading) {
    return <div className="page-content-loading">Loading page content...</div>;
  }

  return (
    <div className="page-content-manager">
      <div className="page-content-header">
        <h2>Manage Page Content</h2>
        {onClose && (
          <button onClick={onClose} className="close-button">×</button>
        )}
      </div>

      {error && <div className="page-content-error">{error}</div>}
      {success && <div className="page-content-success">{success}</div>}

      <form onSubmit={handleSubmit} className="page-content-form">
        {/* Dataset Type */}
        <div className="form-group">
          <label>Dataset Type</label>
          <select
            value={formData.datasetType}
            onChange={(e) => setFormData({ ...formData, datasetType: e.target.value })}
          >
            <option value="forecast">Forecast</option>
            <option value="insight">Insight</option>
          </select>
        </div>

        {/* Title & Subtitle */}
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Global Online Market Forecast 2023-28"
          />
        </div>

        <div className="form-group">
          <label>Subtitle</label>
          <input
            type="text"
            value={formData.subtitle}
            onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            placeholder="Key findings and source information"
          />
        </div>

        {/* KPIs */}
        <div className="form-group">
          <label>KPIs (Key Performance Indicators)</label>
          {formData.kpis.map((kpi, i) => (
            <div key={i} className="kpi-row">
              <input
                type="text"
                value={kpi.value}
                onChange={(e) => updateKPIs(i, 'value', e.target.value)}
                placeholder="Value (e.g., 6.1 bn)"
                className="kpi-value"
              />
              <input
                type="text"
                value={kpi.label}
                onChange={(e) => updateKPIs(i, 'label', e.target.value)}
                placeholder="Label (e.g., Global Total Online Population)"
                className="kpi-label"
              />
            </div>
          ))}
        </div>

        {/* Intro */}
        <div className="form-group">
          <label>Introduction Title</label>
          <input
            type="text"
            value={formData.introTitle}
            onChange={(e) => setFormData({ ...formData, introTitle: e.target.value })}
            placeholder="Introduction section title"
          />
        </div>

        <div className="form-group">
          <label>Introduction Description</label>
          <textarea
            value={formData.introDescription}
            onChange={(e) => setFormData({ ...formData, introDescription: e.target.value })}
            placeholder="Introduction description text"
            rows="4"
          />
        </div>

        {/* Drivers & Challenges */}
        <div className="form-row">
          <div className="form-group">
            <label>Market Drivers</label>
            {formData.drivers.map((driver, i) => (
              <input
                key={i}
                type="text"
                value={driver}
                onChange={(e) => updateArray('drivers', i, e.target.value)}
                placeholder={`Driver ${i + 1}`}
              />
            ))}
          </div>

          <div className="form-group">
            <label>Market Challenges</label>
            {formData.challenges.map((challenge, i) => (
              <input
                key={i}
                type="text"
                value={challenge}
                onChange={(e) => updateArray('challenges', i, e.target.value)}
                placeholder={`Challenge ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="form-group">
          <label>Analyst Insights</label>
          {formData.insights.map((insight, i) => (
            <input
              key={i}
              type="text"
              value={insight}
              onChange={(e) => updateArray('insights', i, e.target.value)}
              placeholder={`Insight ${i + 1}`}
            />
          ))}
        </div>

        {/* Charts */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label>Charts</label>
            <button type="button" onClick={addChart} className="add-button" style={{ padding: '6px 12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
              + Add Chart
            </button>
          </div>
          {(formData.charts || []).map((chart, i) => (
            <div key={i} className="chart-item" style={{ marginBottom: '16px', padding: '16px', border: '1px solid #d1d5db', borderRadius: '6px', background: '#f9fafb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong>Chart {i + 1}</strong>
                <button type="button" onClick={() => removeChart(i)} className="remove-button" style={{ padding: '4px 8px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                  Remove
                </button>
              </div>
              <input
                type="text"
                value={chart.title || ''}
                onChange={(e) => updateChart(i, 'title', e.target.value)}
                placeholder="Chart Title (optional)"
                style={{ width: '100%', marginBottom: '8px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
              <select
                value={chart.position || 'custom'}
                onChange={(e) => updateChart(i, 'position', e.target.value)}
                style={{ width: '100%', marginBottom: '8px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              >
                <option value="intro">Intro Section (after intro text)</option>
                {formData.tabs.map((tab) => (
                  <option key={tab.key} value={tab.key}>{tab.label} Tab</option>
                ))}
                <option value="custom">Custom Position (separate section before Related Reports)</option>
              </select>
              <textarea
                value={chart.embedCode || ''}
                onChange={(e) => updateChart(i, 'embedCode', e.target.value)}
                placeholder="Paste chart embed code here (iframe, script, etc.)"
                rows="6"
                style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', fontFamily: 'monospace', fontSize: '12px' }}
              />
              {chart.embedCode && (
                <div style={{ marginTop: '8px', padding: '8px', background: '#e5e7eb', borderRadius: '4px', fontSize: '12px', color: '#6b7280' }}>
                  Preview will be shown on the frontend
                </div>
              )}
            </div>
          ))}
          {(!formData.charts || formData.charts.length === 0) && (
            <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '8px' }}>No charts added. Click "Add Chart" to add one.</p>
          )}
        </div>

        {/* Categories */}
        <div className="form-group">
          <label>Categories</label>
          {formData.categories.map((category, i) => (
            <input
              key={i}
              type="text"
              value={category}
              onChange={(e) => updateArray('categories', i, e.target.value)}
              placeholder={`Category ${i + 1}`}
            />
          ))}
        </div>

        {/* Related Reports */}
        <div className="form-group">
          <label>Related Reports</label>
          {formData.relatedReports.map((report, i) => (
            <div key={i} className="report-row">
              <input
                type="text"
                value={report.name}
                onChange={(e) => updateRelatedReport(i, 'name', e.target.value)}
                placeholder="Report name"
                className="report-name"
              />
              <input
                type="text"
                value={report.link}
                onChange={(e) => updateRelatedReport(i, 'link', e.target.value)}
                placeholder="Link URL"
                className="report-link"
              />
            </div>
          ))}
        </div>

        {/* Tabs Management */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <label>
              {formData.datasetType === 'insight' ? 'Tabs & Sections (Collapsible)' : 'Tab Content (HTML)'}
            </label>
            <button 
              type="button" 
              onClick={addTab}
              style={{ padding: '8px 10px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}
            >
              + Add Tab
            </button>
          </div>
          
          {formData.tabs.length === 0 && (
            <p style={{ color: '#6b7280', fontStyle: 'italic', marginBottom: '16px' }}>
              No tabs added. Click "Add Tab" to create tabs. For insight type, tabs can have collapsible sections.
            </p>
          )}
          
          {formData.tabs.map((tab, tabIndex) => (
            <div key={tabIndex} className="tab-content-group" style={{ marginBottom: '24px', padding: '16px', border: '1px solid #d1d5db', borderRadius: '8px', background: '#f9fafb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={tab.key}
                    onChange={(e) => updateTabKey(tabIndex, e.target.value)}
                    placeholder="Tab Key (e.g., overview, data)"
                    style={{ width: '200px', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '12px' }}
                  />
                  <input
                    type="text"
                    value={tab.label}
                    onChange={(e) => updateTabLabel(tabIndex, e.target.value)}
                    placeholder="Tab Label (e.g., Overview, Data)"
                    style={{ flex: 1, padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' }}
                  />
                </div>
                <button 
                  type="button" 
                  onClick={() => removeTab(tabIndex)}
                  style={{ padding: '6px 12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                >
                  Remove Tab
                </button>
              </div>
              
              {formData.datasetType === 'insight' ? (
                /* Insight Type: Sections */
                <div>
                  {(!tab.sections || tab.sections.length === 0) && (
                    <p style={{ color: '#6b7280', fontStyle: 'italic', marginBottom: '12px' }}>
                      No sections added. Click "Add Section" to add collapsible sections.
                    </p>
                  )}
                  {(tab.sections || []).map((section, sectionIndex) => (
                    <div key={sectionIndex} style={{ marginBottom: '16px', padding: '16px', border: '1px solid #e5e7eb', borderRadius: '6px', background: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <strong style={{ fontSize: '16px' }}>Section {sectionIndex + 1}</strong>
                        <button 
                          type="button" 
                          onClick={() => removeSection(tabIndex, sectionIndex)}
                          style={{ padding: '4px 8px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Remove Section
                        </button>
                      </div>
                      
                      <input
                        type="text"
                        value={section.heading || ''}
                        onChange={(e) => updateSection(tabIndex, sectionIndex, 'heading', e.target.value)}
                        placeholder="Section Heading (e.g., Market Overview)"
                        style={{ width: '100%', marginBottom: '12px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      />
                      
                      <textarea
                        value={section.content?.html || ''}
                        onChange={(e) => updateSection(tabIndex, sectionIndex, 'content', e.target.value)}
                        placeholder="Section Content (HTML)"
                        rows="4"
                        style={{ width: '100%', marginBottom: '12px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', fontFamily: 'monospace', fontSize: '12px' }}
                      />
                      
                      {/* Section Charts */}
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <label style={{ fontSize: '14px', fontWeight: '500' }}>Section Charts</label>
                          <button 
                            type="button" 
                            onClick={() => addSectionChart(tabIndex, sectionIndex)}
                            style={{ padding: '4px 8px', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                          >
                            + Add Chart
                          </button>
                        </div>
                        {(section.charts || []).map((chart, chartIndex) => (
                          <div key={chartIndex} style={{ marginBottom: '12px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '4px', background: '#f9fafb' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ fontSize: '12px', fontWeight: '500' }}>Chart {chartIndex + 1}</span>
                              <button 
                                type="button" 
                                onClick={() => removeSectionChart(tabIndex, sectionIndex, chartIndex)}
                                style={{ padding: '2px 6px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                              >
                                Remove
                              </button>
                            </div>
                            <input
                              type="text"
                              value={chart.title || ''}
                              onChange={(e) => updateSectionChart(tabIndex, sectionIndex, chartIndex, 'title', e.target.value)}
                              placeholder="Chart Title (optional)"
                              style={{ width: '100%', marginBottom: '8px', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '12px' }}
                            />
                            <textarea
                              value={chart.embedCode || ''}
                              onChange={(e) => updateSectionChart(tabIndex, sectionIndex, chartIndex, 'embedCode', e.target.value)}
                              placeholder="Paste chart embed code here"
                              rows="3"
                              style={{ width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', fontFamily: 'monospace', fontSize: '11px' }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button 
                    type="button" 
                    onClick={() => addSection(tabIndex)}
                    style={{ marginTop: '12px', padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}
                  >
                    + Add Section to {tab.label}
                  </button>
                </div>
              ) : (
                /* Forecast Type: Regular HTML Content */
                <textarea
                  value={tab.content.html || ''}
                  onChange={(e) => updateTabContent(tabIndex, e.target.value)}
                  placeholder={`HTML content for ${tab.label} tab`}
                  rows="6"
                  className="tab-content-textarea"
                />
              )}
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={saving} className="save-button">
            {saving ? 'Saving...' : 'Save Page Content'}
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default PageContentManager;

