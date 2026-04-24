'use client';

import { useState } from 'react';

export default function Home() {
  const [input, setInput] = useState('["A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"]');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setResponse(null);

    try {
      let data;
      try {
        data = JSON.parse(input);
      } catch (e) {
        throw new Error("Invalid JSON format. Please enter an array like [\"A->B\", \"C->D\"]");
      }

      if (!Array.isArray(data)) {
        throw new Error("Input must be a JSON array of strings.");
      }

      const res = await fetch('/api/bfhl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Something went wrong');
      }

      setResponse(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <header style={{ marginBottom: '3rem' }}>
        <h1 className="title">SRM Engineering Challenge</h1>
        <p className="subtitle">Interactive Graph Hierarchy Processor & API Visualizer</p>
      </header>

      <section className="card">
        <div className="input-group">
          <label htmlFor="node-input">Enter Node Edges (JSON Array)</label>
          <textarea
            id="node-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='["A->B", "A->C", ...]'
          />
        </div>
        <button className="btn" onClick={handleSubmit} disabled={loading}>
          {loading ? <div className="loader" /> : 'Process Graph'}
        </button>
        {error && <p style={{ color: '#ef4444', marginTop: '1rem', fontSize: '0.9rem' }}>{error}</p>}
      </section>

      {response && (
        <div className="results-grid">
          {/* Identity Section */}
          <div className="card result-card" style={{ gridColumn: '1 / -1' }}>
            <h3>👤 Investigator Identity</h3>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-value" style={{ fontSize: '1rem' }}>{response.user_id}</div>
                <div className="stat-label">User ID</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" style={{ fontSize: '1rem' }}>{response.email_id}</div>
                <div className="stat-label">Email</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" style={{ fontSize: '1rem' }}>{response.college_roll_number}</div>
                <div className="stat-label">Roll Number</div>
              </div>
            </div>
          </div>

          {/* Summary Section */}
          <div className="card result-card">
            <h3>📊 Processing Summary</h3>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-value">{response.summary.total_trees}</div>
                <div className="stat-label">Valid Trees</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{response.summary.total_cycles}</div>
                <div className="stat-label">Cycles Detected</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{response.summary.largest_tree_root || 'N/A'}</div>
                <div className="stat-label">Largest Root</div>
              </div>
            </div>
          </div>

          {/* Hierarchies Section */}
          <div className="card result-card" style={{ gridColumn: 'span 2' }}>
            <h3>🌳 Discovered Hierarchies</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {response.hierarchies.map((h: any, i: number) => (
                <div key={i} style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>Root: <span style={{ color: 'var(--accent)' }}>{h.root}</span></span>
                    {h.has_cycle ? (
                      <span className="badge badge-red">CYCLE DETECTED</span>
                    ) : (
                      <span className="stat-label">Depth: {h.depth}</span>
                    )}
                  </div>
                  <pre className="tree-view">
                    {JSON.stringify(h.tree, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </div>

          {/* Errors & Duplicates Section */}
          <div className="card result-card">
            <h3>⚠️ Edge Case Handling</h3>
            <div style={{ marginBottom: '1.5rem' }}>
              <div className="stat-label" style={{ marginBottom: '0.5rem' }}>Invalid Entries</div>
              {response.invalid_entries.length > 0 ? (
                response.invalid_entries.map((e: string, i: number) => (
                  <span key={i} className="badge badge-red">{e}</span>
                ))
              ) : <p style={{ color: '#64748b', fontSize: '0.9rem' }}>None</p>}
            </div>
            <div>
              <div className="stat-label" style={{ marginBottom: '0.5rem' }}>Duplicate Edges</div>
              {response.duplicate_edges.length > 0 ? (
                response.duplicate_edges.map((e: string, i: number) => (
                  <span key={i} className="badge badge-purple">{e}</span>
                ))
              ) : <p style={{ color: '#64748b', fontSize: '0.9rem' }}>None</p>}
            </div>
          </div>
        </div>
      )}

      <footer style={{ marginTop: '4rem', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', paddingBottom: '2rem' }}>
        Built with Next.js • TailwindCSS-free • Real-time Graph Processing
      </footer>
    </main>
  );
}
