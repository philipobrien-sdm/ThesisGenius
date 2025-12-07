import { GrowthMetrics, JournalEntry, ReflectionNote } from "../types";

// Helper for simple bar chart CSS
const renderBar = (value: number, colorClass: string) => {
  const percent = (value / 5) * 100;
  return `<div style="background-color: #f1f5f9; width: 100%; height: 20px; border-radius: 4px; overflow: hidden; margin-top: 5px;">
    <div style="width: ${percent}%; height: 100%; background-color: ${colorClass};"></div>
  </div>`;
};

// Helper for formatted date
const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

// Helper to convert Markdown roughly to HTML (basic implementation)
const simpleMarkdownToHtml = (md: string) => {
    return md
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^\- (.*$)/gim, '<li>$1</li>')
        .replace(/\n/gim, '<br />')
        .replace(/\*\*(.*)\*\*/gim, '<b>$1</b>');
};

export const generateHtmlPortfolio = (
  metrics: GrowthMetrics,
  journals: JournalEntry[],
  notes: ReflectionNote[]
) => {
  const metricKeys = Object.keys(metrics) as Array<keyof GrowthMetrics>;

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thesis Portfolio Export</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #334155; max-width: 900px; margin: 0 auto; padding: 40px; background-color: #f8fafc; }
        h1 { color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
        h2 { color: #334155; margin-top: 30px; }
        .card { background: white; border-radius: 8px; padding: 25px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); margin-bottom: 30px; }
        .metric-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
        .metric-item { background: #f8fafc; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0; }
        .metric-label { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: bold; }
        .metric-value { font-size: 1.5rem; font-weight: bold; color: #0f172a; margin: 5px 0; }
        .journal-entry { border-left: 4px solid #6366f1; padding-left: 20px; margin-bottom: 40px; }
        .journal-meta { font-size: 0.9rem; color: #94a3b8; margin-bottom: 15px; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; background: #e0e7ff; color: #4338ca; font-size: 0.75rem; margin-right: 5px; }
        .print-btn { background: #4f46e5; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; float: right; }
        @media print { .print-btn { display: none; } body { background: white; padding: 0; } .card { box-shadow: none; border: 1px solid #ddd; } }
    </style>
</head>
<body>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    
    <h1>Thesis Learning Portfolio</h1>
    <p>Generated on ${new Date().toLocaleDateString()}</p>

    <div class="card">
        <h2>Growth Metrics Summary</h2>
        <div class="metric-grid">
            ${metricKeys.map(key => `
                <div class="metric-item">
                    <div class="metric-label">${key.replace(/([A-Z])/g, ' $1').trim()}</div>
                    <div class="metric-value">${metrics[key]}/5</div>
                    ${renderBar(metrics[key], metrics[key] >= 4 ? '#10b981' : metrics[key] >= 3 ? '#6366f1' : '#f59e0b')}
                </div>
            `).join('')}
        </div>
    </div>

    <h2>Journal Entries</h2>
    <div class="card">
        ${journals.length === 0 ? '<p>No journal entries recorded.</p>' : ''}
        ${journals.map(entry => `
            <div class="journal-entry">
                <h3>${entry.title}</h3>
                <div class="journal-meta">
                    ${formatDate(entry.createdAt)} • ${entry.type} Report
                </div>
                <div>
                    ${simpleMarkdownToHtml(entry.content)}
                </div>
            </div>
        `).join('<hr style="border:0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />')}
    </div>

    <h2>Reflection History Log</h2>
    <div class="card">
        <ul style="list-style-type: none; padding: 0;">
        ${notes.slice().reverse().map(note => `
            <li style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px dashed #e2e8f0;">
                <div style="font-weight: bold; margin-bottom: 5px;">${formatDate(note.timestamp)}</div>
                <div>${note.summary}</div>
                <div style="margin-top: 10px;">
                    ${note.topic_tags.map(tag => `<span class="badge">#${tag}</span>`).join('')}
                </div>
            </li>
        `).join('')}
        </ul>
    </div>

</body>
</html>
  `;
  return htmlContent;
};
