import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { datasetService } from '../services/datasetService';
import './MarketDetail.css';
import DatasetDetail from './DatasetDetail';
import PopulationChart from '../components/PopulationChart';
import ChartRenderer from '../components/ChartRenderer';

const CHART1 = "https://www.datumintell.in/content/images/2024/04/Screenshot-2024-04-18-at-10.30.36-AM.png";
const CHART2 = "https://www.datumintell.in/content/images/2024/04/Screenshot-2024-04-18-at-10.53.47-AM.png";
const CHART3 = "https://www.datumintell.in/content/images/2024/04/Screenshot-2024-04-18-at-11.12.40-AM.png";
const TABS = [
  { key: "executive", label: "Executive Summary" },
  { key: "method", label: "Methodology" },
  { key: "defs", label: "Definitions" },
  { key: "data", label: "Data" },
];

// Custom tabs for India Macroeconomics Indicator Report
const MACRO_TABS = [
  { key: "overview", label: "Overview" },
  { key: "indicators", label: "Economic Indicators" },
  { key: "gdp", label: "GDP Analysis" },
  { key: "inflation", label: "Inflation & Monetary Policy" },
  { key: "data", label: "Data" },
];

const CATEGORIES = ['Skincare', 'Haircare', 'Makeup'];

const MarketDetail = () => {
  const { marketName } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('datasetId');
  const { user } = useAuth();

  const [pageContent, setPageContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [datasetType, setDatasetType] = useState('forecast');

  // Check if this is the India Macroeconomics Indicator Report
  const isMacroReport = datasetId === 'india-macro';
  
  // Fetch page content from backend
  useEffect(() => {
    const fetchPageContent = async () => {
      if (datasetId && !datasetId.startsWith('sample-')) {
        try {
          setLoading(true);
          const response = await datasetService.getPageContent(datasetId);
          if (response.dataset) {
            setPageContent(response.dataset.pageContent || {});
            const type = response.dataset.datasetType || 'forecast';
            setDatasetType(type);
            
            // Redirect to InsightDetail if dataset type is 'insight'
            if (type === 'insight') {
              navigate(`/insights/${marketName}?datasetId=${datasetId}`, { replace: true });
              return;
            }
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
  }, [datasetId, marketName, navigate]);

  // Determine active tabs based on dataset type and pageContent
  const getActiveTabs = () => {
    if (isMacroReport) return MACRO_TABS;
    if (pageContent?.tabs && pageContent.tabs.length > 0) {
      return pageContent.tabs;
    }
    return TABS;
  };

  const activeTabs = getActiveTabs();
  const defaultTab = isMacroReport ? "overview" : (activeTabs[0]?.key || "executive");
  const [tab, setTab] = useState(defaultTab);

  // Reset tab when tabs change
  useEffect(() => {
    setTab(defaultTab);
  }, [datasetId, pageContent?.tabs]);

  // Get dynamic content or fallback to defaults
  const getTitle = () => {
    if (pageContent?.title) return pageContent.title;
    const title = marketName
      ? marketName.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
      : isMacroReport ? "India Macroeconomics Indicator Report" : "Market";
    return `Global Online ${title} Forecast 2023-28`;
  };

  const getSubtitle = () => {
    if (pageContent?.subtitle) return pageContent.subtitle;
    return "Key Findings of Datum's Global Online Population Forecast 2023 -28  • Source: Datum Intelligence";
  };

  const getKPIs = () => {
    if (pageContent?.kpis && pageContent.kpis.length > 0) {
      return pageContent.kpis;
    }
    return [
      ["6.1 bn", "Global Total Online Population (2025F)"],
      ["75%", "As % of Total Population (2025F)"],
      ["937 mn", "Global New Internet User Addition (2023-2028)"],
      ["352 mn", "North America Total Online Population (2028F)"],
    ];
  };

  const getIntroTitle = () => {
    if (pageContent?.introTitle) return pageContent.introTitle;
    return "Global Online Population to Reach 6.6 Billion by 2028";
  };

  const getIntroDescription = () => {
    if (pageContent?.introDescription) return pageContent.introDescription;
    const marketTitle = marketName
      ? marketName.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
      : "Market";
    return `The global online ${marketTitle.toLowerCase()} is expected to reach 6.6 billion by 2028, representing a significant increase from the current 5.7 billion internet users worldwide. This growth will be fueled by several factors, including improved internet infrastructure, affordable data plans, and widespread adoption of smartphones in developing countries. As the digital landscape expands, the internet will continue to play a crucial role in shaping various aspects of daily life, including communication, entertainment, education, and commerce. This projection underscores the importance of digital inclusion and highlights the immense potential for businesses and organizations to tap into the rapidly growing online market.`;
  };

  const getDrivers = () => {
    if (pageContent?.drivers && pageContent.drivers.length > 0) {
      return pageContent.drivers;
    }
    return [
      "Premiumisation trends",
      "Gen-Z adoption & social commerce",
      "Q-commerce trial & replenishment",
      "Accelerated online discovery"
    ];
  };

  const getChallenges = () => {
    if (pageContent?.challenges && pageContent.challenges.length > 0) {
      return pageContent.challenges;
    }
    return [
      "High acquisition costs",
      "Discounting pressure",
      "Category fragmentation",
      "Volatile offline productivity"
    ];
  };

  const getInsights = () => {
    if (pageContent?.insights && pageContent.insights.length > 0) {
      return pageContent.insights;
    }
    return [
      "Premiumisation accelerates fastest in metros.",
      "Q-commerce drives trial in Tier-2/3 cities.",
      "D2C brands benefit from deeper assortments and stronger fundamentals."
    ];
  };

  const getCategories = () => {
    if (pageContent?.categories && pageContent.categories.length > 0) {
      return pageContent.categories;
    }
    return CATEGORIES;
  };

  const getRelatedReports = () => {
    if (pageContent?.relatedReports && pageContent.relatedReports.length > 0) {
      return pageContent.relatedReports;
    }
    return [
      { name: "Beauty Market Report", link: "#" },
      { name: "Q-Commerce Beauty Tracker", link: "#" },
      { name: "Consumer Insights 2025", link: "#" }
    ];
  };

  const getTabContent = (tabKey) => {
    if (pageContent?.tabs && pageContent.tabs.length > 0) {
      const tabData = pageContent.tabs.find(t => t.key === tabKey);
      if (tabData && tabData.content) {
        return tabData.content;
      }
    }
    return null;
  };

  const marketTitle = marketName
    ? marketName.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
    : isMacroReport ? "India Macroeconomics Indicator Report" : "Market";

  if (loading) {
    return (
      <div className="market-detail">
        <div className="section">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="market-detail">

      {/* Title */}
      <section className="title-block">
        <h1>{getTitle()}</h1>
        <p>{getSubtitle()}</p>
      </section>

      {/* KPIs */}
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

      {/* Intro */}
      <section className="section">
        <h1>{getIntroTitle()}</h1>
        <p className="description">{getIntroDescription()}</p>
        {/* Render charts with position 'intro' */}
        {pageContent?.charts && pageContent.charts
          .filter(chart => chart.position === 'intro')
          .map((chart, i) => (
            <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
          ))}
      </section>

      {/* Drivers & Challenges */}
      <section className="section two-col">
        <div className="list-box">
          <h3>Market Drivers</h3>
          <ul>
            {getDrivers().map((driver, i) => (
              <li key={i}>{driver}</li>
            ))}
          </ul>
        </div>

        <div className="list-box">
          <h3>Market Challenges</h3>
          <ul>
            {getChallenges().map((challenge, i) => (
              <li key={i}>{challenge}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Insights */}
      <section className="section">
        <div className="insights-box">
          <p><strong>Analyst Insights</strong></p>
          {getInsights().map((insight, i) => (
            <p key={i}>{insight}</p>
          ))}
        </div>
      </section>

      {/* Tabs */}
      <section className="section">
        <div className="tab-header-container">

          <ul className="tab-list">

            {activeTabs.map(t => (
              <li key={t.key}>
                <button
                  onClick={() => setTab(t.key)}
                  className={`tab-btn ${tab === t.key ? "active" : ""}`}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Tab Content */}
        <div className="tab-content-container">

          {/* India Macroeconomics Report - Custom Tabs */}
          {isMacroReport && (
            <>
              {(() => {
                const tabContent = getTabContent(tab);
                
                // If tab content exists in backend, render it
                if (tabContent) {
                  return (
                    <div dangerouslySetInnerHTML={{ __html: tabContent.html || tabContent }} />
                  );
                }

                // Fallback to default macro tab content
                if (tab === "overview") {
                  return (
                    <div>
                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>India Macroeconomics Overview</h1>
                          <span>India's macroeconomic landscape continues to evolve, driven by robust GDP growth, controlled inflation, and strategic monetary policies. The economy demonstrates resilience with strong fundamentals supporting sustainable development across key sectors.</span>
                        </div>
                        <img src={CHART1} alt="Macro Overview Chart" className="chart-img" />
                      </div>
                    </div>
                  );
                }

                if (tab === "indicators") {
                  return (
                    <div>
                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>Key Economic Indicators</h1>
                          <span>India's economic indicators reflect a dynamic and growing economy. Key metrics including GDP growth rate, inflation, unemployment, and trade balance provide comprehensive insights into the nation's economic health and trajectory.</span>
                        </div>
                        <img src={CHART2} alt="Economic Indicators Chart" className="chart-img" />
                      </div>
                    </div>
                  );
                }

                if (tab === "gdp") {
                  return (
                    <div>
                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>GDP Analysis and Growth Trends</h1>
                          <span>India's GDP growth trajectory shows consistent expansion across sectors. The analysis covers sectoral contributions, growth drivers, and comparative performance against global benchmarks, highlighting India's position as one of the fastest-growing major economies.</span>
                        </div>
                        <img src={CHART3} alt="GDP Analysis Chart" className="chart-img" />
                      </div>
                    </div>
                  );
                }

                if (tab === "inflation") {
                  return (
                    <div className="method-box">
                      <p>
                        Inflation and monetary policy play crucial roles in India's economic stability. The Reserve Bank of India (RBI) employs various monetary tools including repo rates, reverse repo rates, and cash reserve ratios to manage inflation while supporting growth objectives. <br />
                        <br />
                        Current inflation trends reflect the balance between demand-side pressures and supply-side dynamics. Food inflation, fuel prices, and core inflation components are monitored closely to ensure price stability. <br />
                        <br />
                        Monetary policy decisions impact various economic sectors including banking, real estate, and consumer spending, making it essential for stakeholders to understand these mechanisms and their implications for business planning and investment decisions.
                      </p>
                    </div>
                  );
                }

                return null;
              })()}

              {tab === "data" && (
                <div className="text-xl">
                  {datasetId && !datasetId.startsWith('sample-') ? (
                    <DatasetDetail datasetId={datasetId} embedded={true} />
                  ) : (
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
                  )}
                  <div className="mt-4"></div>
                </div>
              )}
            </>
          )}

          {/* Standard Market Detail Tabs */}
          {!isMacroReport && (
            <>
              {/* Render tab content from backend or fallback to defaults */}
              {(() => {
                const tabContent = getTabContent(tab);
                
                // Render charts for this tab position
                const tabCharts = pageContent?.charts 
                  ? pageContent.charts.filter(chart => chart.position === tab)
                  : [];
                
                // If tab content exists in backend, render it
                if (tabContent) {
                  return (
                    <>
                      <div dangerouslySetInnerHTML={{ __html: tabContent.html || tabContent }} />
                      {/* Render charts for this tab */}
                      {tabCharts.map((chart, i) => (
                        <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
                      ))}
                    </>
                  );
                }

                // Fallback to default tab content
                if (tab === "executive") {
                  return (
                    <>
                      <div>
                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>Global Online Population to Reach 6.6 Billion by 2028</h1>
                          <span>The global online population is expected to reach 6.6 billion by 2028, representing a significant increase from the current 5.7 billion internet users worldwide. This growth will be fueled by several factors, including improved internet infrastructure, affordable data plans, and widespread adoption of smartphones in developing countries.
                                As the digital landscape expands, the internet will continue to play a crucial role in shaping various aspects of daily life, including communication, entertainment, education, and commerce. This projection underscores the importance of digital inclusion and highlights the immense potential for businesses and organizations to tap into the rapidly growing online market.</span>
                        </div>
                        <PopulationChart/>
                      </div>

                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>Asia Pacific Accounts for More Than 50% Online Users</h1>
                          <span>Asia Pacific, a region with rapid digital adoption and a thriving technology sector, is home to more than half of the world's internet users. With over 2.9 billion people online, the region accounts for more than 50% of the global online population, solidifying its position as a major player in the digital landscape.
                            This massive online population has driven Asia Pacific to become one of the fastest-growing digital markets. The region is a leader in cashless transactions, thanks to the widespread adoption of digital payment methods such as e-commerce, mobile payments, and social commerce.</span>
                        </div>
                        <img src={CHART2} alt="Chart 2" className="chart-img" />
                      </div>
                      <div className="chart-box">
                        <div className="chart-text">
                          <h1>Asia and MEA Leads Will Account for 85% of New Online Users</h1>
                          <span>Over the coming years, a staggering 937 million new internet users are projected to join the online world, with Asia and the Middle East and Africa (MEA) accounting for an impressive 85% of this growth. This significant expansion in internet adoption will bring millions of people online for the first time, driving digital innovation and economic development in these regions.</span>
                        </div>
                        <img src={CHART3} alt="Chart 3" className="chart-img" />
                      </div>
                      </div>
                      {/* Render charts for executive tab */}
                      {tabCharts.map((chart, i) => (
                        <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
                      ))}
                    </>
                  );
                }

                if (tab === "method") {
                  return (
                    <>
                      <div className="method-box">
                        <p>
                          Datum Forecast is a comprehensive, data-driven solution that offers invaluable insights into the factors shaping various industries. By providing a quantitative framework for assessing market drivers and inhibitors, it empowers clients to make well-informed investment decisions and develop strategic plans that capitalize on growth opportunities while mitigating potential risks. <br />
                          To forecast upcoming market trends and opportunities, our market sizing and forecasting team makes use of statistical models, time series analysis, and other forecasting approaches. <br />
                          To create precise estimates, we take into account elements like historical data, market drivers, economic indicators, consumer behaviour, and the competitive environment. <br />
                          Our forecasting and trend analysis enable businesses to anticipate market shifts, adapt their strategies, and stay ahead of the competition. <br />
                          Our dedicated team produces over 30 forecasts annually, enabling a comprehensive understanding of global market trends. <br />
                          Source: Datum Global Online Population Forecast 2023-28
                        </p>
                      </div>
                      {/* Render charts for method tab */}
                      {tabCharts.map((chart, i) => (
                        <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
                      ))}
                    </>
                  );
                }

                if (tab === "defs") {
                  return (
                    <>
                      <div className="text-xl space-y-6">
                        <p>
                          Online population. Total number of individuals or users who have access to the internet and regularly use it for various purposes, such as communication, information gathering, entertainment, shopping, and more (at least once in a month)
                        </p>
                      </div>
                      {/* Render charts for defs tab */}
                      {tabCharts.map((chart, i) => (
                        <ChartRenderer key={i} embedCode={chart.embedCode} title={chart.title} />
                      ))}
                    </>
                  );
                }

                return null;
              })()}

          {tab === "data" && (
            <div className="text-xl">
              {/* <table className="w-full border border-black border-collapse mb-6">
                <tbody></tbody>
              </table> */}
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
            </>
          )}

        </div>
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

      {/* CTA */}
      <section className="section cta-section">
        <h2>Unlock Full Market Data, Dashboards & Reports</h2>
        <button>Subscribe to Datum Premium</button>
      </section>

    </div>
  );
};

export default MarketDetail;
