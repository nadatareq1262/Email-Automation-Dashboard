import React, { useState } from 'react';


export default function AIContentGenerator() {
  const [formData, setFormData] = useState({
    topic: '',
    tone: 'Professional',
    targetAudience: '',
    targetEmail: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const apiUrls = [
      import.meta.env.VITE_API_URL || 'http://localhost:8000',
      'http://localhost:8001'
    ];

    try {
      let lastError = null;

      for (const baseUrl of apiUrls) {
        try {
          const response = await fetch(`${baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
          });

          const data = await response.json();
          if (!response.ok) throw new Error(data.message || 'Something went wrong');

          setResult(data);
          return;
        } catch (err) {
          lastError = err;
        }
      }

      throw lastError || new Error('Unable to connect to the API server.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-container">
      <div className="ai-card">
        {/* Header */}
        <div className="ai-header">
          <span className="ai-badge">AI + Automation Pipeline</span>
          <h1 className="ai-title">AI Content Generator</h1>
          <p className="ai-subtitle">
            Generate tailored content & trigger automated workflows seamlessly.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="ai-form">
          <div className="ai-input-group">
            <label className="ai-label">Topic / Product Description</label>
            <input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="e.g. Next-Gen React Development Agency"
              required
              className="ai-input"
            />
          </div>

          <div className="ai-row">
            <div className="ai-input-group">
              <label className="ai-label">Tone of Voice</label>
              <select
                name="tone"
                value={formData.tone}
                onChange={handleChange}
                className="ai-select"
              >
                <option value="Professional">Professional</option>
                <option value="Casual & Friendly">Casual & Friendly</option>
                <option value="Persuasive / Sales">Persuasive / Sales</option>
                <option value="Technical">Technical</option>
              </select>
            </div>

            <div className="ai-input-group">
              <label className="ai-label">Target Audience</label>
              <input
                type="text"
                name="targetAudience"
                value={formData.targetAudience}
                onChange={handleChange}
                placeholder="e.g. Tech Founders & CTOs"
                required
                className="ai-input"
              />
            </div>
          </div>

          <div className="ai-input-group">
            <label className="ai-label">Automation Email Recipient</label>
            <input
              type="email"
              name="targetEmail"
              value={formData.targetEmail}
              onChange={handleChange}
              placeholder="name@company.com"
              required
              className="ai-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ai-button"
          >
            {loading ? ' Generating & Automating...' : 'Generate Content'}
          </button>
        </form>

        {/* Error Message */}
        {error && <div className="ai-error-box">⚠️ {error}</div>}

        {/* Results */}
        {result && (
          <div className="ai-result-box">
            <div className="ai-result-header">
              <h3>Generated Output</h3>
              {result.automationStatus && (
                <span className="ai-automation-badge">
                  ✓ Automated via Webhook
                </span>
              )}
            </div>
            <p className="ai-result-text">{result.text || result.content}</p>
          </div>
        )}
      </div>
    </div>
  );
}