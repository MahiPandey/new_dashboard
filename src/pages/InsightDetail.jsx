import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { datasetService } from '../services/datasetService';
import './MarketDetail.css';
import DatasetDetail from './DatasetDetail';
import ChartRenderer from '../components/ChartRenderer';

const InsightDetail = () => {
  const { marketName } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('datasetId');
  const { user } = useAuth();

  const [pageContent, setPageContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState({}); // { tabKey: { sectionIndex: true } }

  // Fetch page content from backend
  useEffect(() => {
    const fetchPageContent = async () => {
      if (datasetId && !datasetId.startsWith('sample-')) {
        try {
          setLoading(true);
          const response = await datasetService.getPageContent(datasetId);
          if (response.dataset) {
            setPageContent(response.dataset.pageContent || {});
          }
        } catch (error) {
          console.error('Error fetching page content:', error);
          setPageContent({});
        } finally {
          setLoading(false);
        }
      } else {
        setPageContent({});
      }
    };

    fetchPageContent();
  }, [datasetId]);

  // Get active tabs from backend
  const getActiveTabs = () => {
    if (pageContent?.tabs && pageContent.tabs.length > 0) {
      return pageContent.tabs;
    }
    return [];
  };

  const activeTabs = getActiveTabs();
  const defaultTab = activeTabs[0]?.key || '';
  const [tab, setTab] = useState(defaultTab);

  // Reset tab when tabs change
  useEffect(() => {
    if (activeTabs.length > 0) {
      setTab(defaultTab);
    }
  }, [datasetId, pageContent?.tabs]);

  // Toggle section expansion
  const toggleSection = (tabKey, sectionIndex) => {
    setExpandedSections(prev => ({
      ...prev,
      [tabKey]: {
        ...prev[tabKey],
        [sectionIndex]: !prev[tabKey]?.[sectionIndex]
      }
    }));
  };

  // Get dynamic content
  const getTitle = () => {
    if (pageContent?.title) return pageContent.title;
    const title = marketName
      ? marketName.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
      : "Insight";
    return title;
  };

  const getSubtitle = () => {
    if (pageContent?.subtitle) return pageContent.subtitle;
    return "Source: Datum Intelligence";
  };

  const getKPIs = () => {
    if (pageContent?.kpis && pageContent.kpis.length > 0) {
      return pageContent.kpis;
    }
    return [];
  };

  const getIntroTitle = () => {
    if (pageContent?.introTitle) return pageContent.introTitle;
    return "";
  };

  const getIntroDescription = () => {
    if (pageContent?.introDescription) return pageContent.introDescription;
    return "";
  };

  const getDrivers = () => {
    if (pageContent?.drivers && pageContent.drivers.length > 0) {
      return pageContent.drivers;
    }
    return [];
  };

  const getChallenges = () => {
    if (pageContent?.challenges && pageContent.challenges.length > 0) {
      return pageContent.challenges;
    }
    return [];
  };

  const getInsights = () => {
    if (pageContent?.insights && pageContent.insights.length > 0) {
      return pageContent.insights;
    }
    return [];
  };

  const getCategories = () => {
    if (pageContent?.categories && pageContent.categories.length > 0) {
      return pageContent.categories;
    }
    return [];
  };

  const getRelatedReports = () => {
    if (pageContent?.relatedReports && pageContent.relatedReports.length > 0) {
      return pageContent.relatedReports;
    }
    return [];
  };

  if (loading) {
    return (
      <div className="market-detail">
        <div className="title-block">
          <div className="text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  const currentTab = activeTabs.find(t => t.key === tab);

  return (
    <div className="market-detail">
      {/* Title Block */}
      <section className="title-block">
        <h1>{getTitle()}</h1>
        <p>{getSubtitle()}</p>
      </section>

      {/* KPIs */}
      {getKPIs().length > 0 && (
        <section className="section">
          <div className="kpi-grid">
            {getKPIs().map((kpi, i) => {
              const value = Array.isArray(kpi) ? kpi[0] : kpi.value;
              const label = Array.isArray(kpi) ? kpi[1] : kpi.label;
              return (
                <div className="card" key={i}>
                  <h3>{value}</h3>
                  <p>{label}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Intro */}
      {(getIntroTitle() || getIntroDescription()) && (
        <section className="section">
          {getIntroTitle() && <h1>{getIntroTitle()}</h1>}
          {getIntroDescription() && <p className="description">{getIntroDescription()}</p>}
          {/* Render charts with position 'intro' */}
          {pageContent?.charts && pageContent.charts
            .filter(chart => chart.position === 'intro')
            .map((chart, i) => (
              <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
            ))}
        </section>
      )}

      {/* Drivers & Challenges */}
      {(getDrivers().length > 0 || getChallenges().length > 0) && (
        <section className="section two-col">
          {getDrivers().length > 0 && (
            <div className="list-box">
              <h3>Market Drivers</h3>
              <ul>
                {getDrivers().map((driver, i) => (
                  <li key={i}>{driver}</li>
                ))}
              </ul>
            </div>
          )}

          {getChallenges().length > 0 && (
            <div className="list-box">
              <h3>Market Challenges</h3>
              <ul>
                {getChallenges().map((challenge, i) => (
                  <li key={i}>{challenge}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Insights */}
      {getInsights().length > 0 && (
        <section className="section">
          <div className="insights-box">
            <p><strong>Analyst Insights</strong></p>
            {getInsights().map((insight, i) => (
              <p key={i}>{insight}</p>
            ))}
          </div>
        </section>
      )}

      {/* Tabs Navigation - Fully Dynamic, No Fixed Number */}
      {activeTabs.length > 0 && (
        <section className="section" style={{ paddingTop: '20px', paddingBottom: '10px' }}>
          <nav>
            <ul style={{ display: 'flex', gap: '48px', listStyle: 'none', padding: 0, margin: 0, borderBottom: '2px solid #e0e0e0', flexWrap: 'wrap' }}>
              {activeTabs.map((t) => (
                <li key={t.key}>
                  <button
                    onClick={() => setTab(t.key)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '12px 0',
                      fontSize: '18px',
                      fontWeight: tab === t.key ? '700' : '400',
                      color: tab === t.key ? '#111' : '#666',
                      cursor: 'pointer',
                      borderBottom: tab === t.key ? '2px solid #111' : '2px solid transparent',
                      marginBottom: '-2px',
                      transition: 'all 0.2s',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      )}
      
      {/* Show message if no tabs configured */}
      {activeTabs.length === 0 && (
        <section className="section">
          <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', textAlign: 'center', color: '#6b7280' }}>
            <p>No tabs configured. Please configure tabs in the admin panel.</p>
          </div>
        </section>
      )}

      {/* Tab Content */}
      <section className="section">
        {currentTab && (
          <div>
            {/* If tab has sections (insight type), render collapsible sections */}
            {currentTab.sections && currentTab.sections.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {currentTab.sections.map((section, sectionIndex) => {
                  const isExpanded = expandedSections[tab]?.[sectionIndex] ?? false;
                  
                  return (
                    <div key={sectionIndex} style={{ border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
                      {/* Section Heading (Collapsible) */}
                      <button
                        onClick={() => toggleSection(tab, sectionIndex)}
                        style={{
                          width: '100%',
                          padding: '5px 24px',
                          background: '#f9fafb',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '20px',
                          fontWeight: '600',
                          color: '#111',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#f3f4f6'}
                        onMouseLeave={(e) => e.target.style.background = '#f9fafb'}
                      >
                        <span>{section.heading || `Section ${sectionIndex + 1}`}</span>
                        <span style={{ fontSize: '24px', color: '#666' }}>
                          {isExpanded ? '−' : '+'}
                        </span>
                      </button>

                      {/* Section Content (Expanded) */}
                      {isExpanded && (
                        <div style={{ padding: '24px', background: '#fff' }}>
                          {/* Render content */}
                          {section.content?.html && (
                            <div 
                              dangerouslySetInnerHTML={{ __html: section.content.html }} 
                              style={{ marginBottom: section.charts && section.charts.length > 0 ? '24px' : '0' }}
                            />
                          )}
                          {section.content?.text && (
                            <div 
                              style={{ marginBottom: section.charts && section.charts.length > 0 ? '24px' : '0' }}
                            >
                              {section.content.text}
                            </div>
                          )}

                          {/* Render charts for this section */}
                          {section.charts && section.charts.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              {section.charts.map((chart, chartIndex) => (
                                <ChartRenderer 
                                  key={chartIndex} 
                                  embedCode={chart.embedCode} 
                                  title={chart.title} 
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* If no sections, render regular tab content */
              <>
                {currentTab.content?.html && (
                  <div dangerouslySetInnerHTML={{ __html: currentTab.content.html }} />
                )}
                {currentTab.content?.text && (
                  <div>{currentTab.content.text}</div>
                )}
              </>
            )}

            {/* Render charts for this tab (if charts are at tab level, not section level) */}
            {pageContent?.charts && pageContent.charts
              .filter(chart => chart.position === tab)
              .map((chart, i) => (
                <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
              ))}
          </div>
        )}

        {/* Data Tab Special Handling - Only if tab key is 'data' */}
        {tab === 'data' && !currentTab?.sections && (
          <div className="text-xl">
            {datasetId && !datasetId.startsWith('sample-') ? (
              <DatasetDetail datasetId={datasetId} embedded={true} />
            ) : datasetId && datasetId.startsWith('sample-') ? (
              <div className="no-data-container">
                <div className="no-data-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12H15M9 16H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L18.7071 8.70711C18.8946 8.89464 19 9.149 19 9.41421V19C19 20.1046 18.1046 21 17 21Z" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="no-data-title">No Data Available</h3>
                <p className="no-data-message">
                  {user 
                    ? "This is a sample dataset placeholder. No actual data is available for this sample."
                    : "This is a sample dataset. Please log in to view actual dataset data."
                  }
                </p>
                {!user && (
                  <button 
                    onClick={() => navigate('/login')}
                    className="no-data-button"
                  >
                    Login to View Data
                  </button>
                )}
              </div>
            ) : (
              <DatasetDetail embedded={true} />
            )}
            <div className="mt-4"></div>
          </div>
        )}
        
        {/* Show message if tabs exist but none selected */}
        {!currentTab && activeTabs.length > 0 && (
          <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', textAlign: 'center', color: '#6b7280' }}>
            <p>Please select a tab to view content.</p>
          </div>
        )}
      </section>

      {/* Categories */}
      {getCategories().length > 0 && (
        <section className="section categories">
          {getCategories().map((cat, i) => (
            <div key={i} className="category-tile">
              {cat} →
            </div>
          ))}
        </section>
      )}

      {/* Custom Positioned Charts */}
      {pageContent?.charts && pageContent.charts
        .filter(chart => chart.position === 'custom')
        .length > 0 && (
        <section className="section">
          <h3>Charts</h3>
          {pageContent.charts
            .filter(chart => chart.position === 'custom')
            .map((chart, i) => (
              <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
            ))}
        </section>
      )}

      {/* Related Reports */}
      {getRelatedReports().length > 0 && (
        <section className="section">
          <h3>Related Reports</h3>
          <div className="reports-grid">
            {getRelatedReports().map((report, i) => (
              <div key={i} className="card report-card">
                {report.link ? (
                  <a href={report.link}>{report.name} →</a>
                ) : (
                  <span>{report.name} →</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default InsightDetail;

