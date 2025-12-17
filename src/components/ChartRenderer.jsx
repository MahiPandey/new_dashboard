import React, { useEffect, useRef } from 'react';

/**
 * Component to safely render chart embed codes (iframes, scripts, etc.)
 */
const ChartRenderer = ({ embedCode, title }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!embedCode || !containerRef.current) return;

    // Clear previous content
    containerRef.current.innerHTML = '';

    // Create a temporary div to parse the HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = embedCode;

    // Extract script tags separately (they need special handling)
    const scripts = tempDiv.querySelectorAll('script');
    const nonScriptContent = embedCode.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

    // Set the non-script content
    containerRef.current.innerHTML = nonScriptContent;

    // Execute scripts
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.appendChild(document.createTextNode(oldScript.innerHTML));
      containerRef.current.appendChild(newScript);
    });
  }, [embedCode]);

  if (!embedCode) {
    return null;
  }

  return (
    <div className="chart-container" style={{ margin: '20px 0', width: '100%' }}>
      {title && <h3 style={{ marginBottom: '12px', fontSize: '18px', fontWeight: '600' }}>{title}</h3>}
      <div 
        ref={containerRef}
        className="chart-embed"
        style={{ 
          width: '100%',
          minHeight: '400px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />
    </div>
  );
};

export default ChartRenderer;

