import React, { useEffect, useState, useMemo } from 'react';
import { datasetService } from '../services/datasetService';
import './ExcelViewer.css';

const ExcelViewer = ({ datasetId, sheetName }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  useEffect(() => {
    if (!datasetId) {
      setData([]);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await datasetService.getDatasetData(datasetId, sheetName);
        if (!cancelled) {
          setData(response.dataset.data || []);
          setCurrentPage(1); // Reset to first page when data changes
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load data');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [datasetId, sheetName]);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) {
      return data;
    }

    const searchLower = searchTerm.toLowerCase();
    return data.filter(row => {
      return Object.values(row).some(value => 
        String(value || '').toLowerCase().includes(searchLower)
      );
    });
  }, [data, searchTerm]);

  // Detect which columns are numeric (for right alignment)
  const numericColumns = useMemo(() => {
    if (!data || data.length === 0) return new Set();
    const numeric = new Set();
    const headers = Object.keys(data[0]);
    // Check first 50 rows to determine column types
    const sampleSize = Math.min(50, data.length);
    for (let i = 0; i < sampleSize; i++) {
      headers.forEach(header => {
        const value = data[i][header];
        if (value !== null && value !== undefined && value !== '') {
          const numValue = Number(value);
          if (!isNaN(numValue) && isFinite(numValue)) {
            numeric.add(header);
          }
        }
      });
    }
    return numeric;
  }, [data]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  if (loading) {
    return (
      <div className="excel-viewer-loading">
        <div className="loading-spinner"></div>
        <p>Loading data...</p>
      </div>
    );
  }

  if (error) {
    return <div className="excel-viewer-error">Error: {error}</div>;
  }

  if (!loading && !error && data.length === 0) {
    return (
      <div className="excel-viewer-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 12H15M9 16H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L18.7071 8.70711C18.8946 8.89464 19 9.149 19 9.41421V19C19 20.1046 18.1046 21 17 21Z" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <p>No data to display. Click on a sheet name above to load data.</p>
      </div>
    );
  }

  if (!loading && !error && data.length > 0) {
    const headers = Object.keys(data[0]);

    return (
      <div className="excel-viewer">
        {/* Toolbar */}
        <div className="excel-viewer-toolbar">
          <div className="excel-viewer-search">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="text"
              placeholder="Search in data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="clear-search"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="excel-viewer-controls">
            <label className="items-per-page-label">
              Rows per page:
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="items-per-page-select"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={200}>200</option>
                <option value={500}>500</option>
              </select>
            </label>
          </div>
        </div>

        {/* Results info */}
        <div className="excel-viewer-info">
          <span>
            Showing {startIndex + 1} - {Math.min(endIndex, filteredData.length)} of {filteredData.length} rows
            {searchTerm && ` (filtered from ${data.length} total)`}
          </span>
        </div>

        {/* Table */}
        <div className="excel-viewer-table-wrapper">
          <table className="excel-viewer-table">
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, i) => (
                <tr key={i}>
                  {headers.map((header, j) => {
                    const rawValue = row[header];
                    let cellValue = '';
                    
                    // Format numbers, preserving percentages
                    if (rawValue !== null && rawValue !== undefined && rawValue !== '') {
                      // Check if value is already a formatted string with %
                      const stringValue = String(rawValue);
                      if (stringValue.includes('%')) {
                        // Already a percentage string, use as-is
                        cellValue = stringValue;
                      } else {
                        const numValue = Number(rawValue);
                        if (!isNaN(numValue) && isFinite(numValue)) {
                          // Check if this looks like a percentage (between 0 and 1, or header suggests percentage)
                          const headerLower = header.toLowerCase();
                          const isPercentageColumn = headerLower.includes('%') || 
                                                    headerLower.includes('percent') || 
                                                    headerLower.includes('penetration') ||
                                                    headerLower.includes('rate');
                          
                          // If value is between 0 and 1 (exclusive) and column suggests percentage, format as %
                          if (isPercentageColumn && numValue >= 0 && numValue <= 1 && numValue !== 0 && numValue !== 1) {
                            // Format as percentage with 2 decimal places
                            cellValue = (numValue * 100).toFixed(2) + '%';
                          } else if (isPercentageColumn && numValue > 1 && numValue <= 100) {
                            // Already in percentage form (0-100), just add %
                            cellValue = numValue.toFixed(2) + '%';
                          } else {
                            // Regular number, format to 2 decimal places
                            cellValue = numValue.toFixed(2);
                          }
                        } else {
                          cellValue = stringValue;
                        }
                      }
                    }
                    
                    // Highlight search matches
                    const highlightedValue = searchTerm && cellValue
                      ? cellValue.split(new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')).map((part, idx) =>
                          part.toLowerCase() === searchTerm.toLowerCase() ? (
                            <mark key={idx}>{part}</mark>
                          ) : (
                            part
                          )
                        )
                      : cellValue;

                    const isNumeric = numericColumns.has(header);
                    
                    return (
                      <td 
                        key={j} 
                        title={cellValue}
                        style={isNumeric ? { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } : {}}
                        className={isNumeric ? 'numeric-cell' : ''}
                      >
                        {highlightedValue}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="excel-viewer-pagination">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              ««
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              ‹
            </button>

            <div className="pagination-info">
              Page {currentPage} of {totalPages}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              ›
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              »»
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default ExcelViewer;
