import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Lightbulb, AlertCircle, CheckCircle, Brain } from 'lucide-react';

const sectionMeta = {
    section_1: { icon: '🔍', title: 'Performance & Skill Analytics', reqs: '1-5' },
    section_2: { icon: '📊', title: 'Training & Development', reqs: '6-10' },
    section_3: { icon: '🧠', title: 'Behavioral & Soft Skills', reqs: '11-14' },
    section_4: { icon: '💼', title: 'Project Performance', reqs: '15-18' },
    sections_5_7: { icon: '📉💰🎯', title: 'Attrition, Compensation & Hiring', reqs: '19-25' },
};

const formatKeyToLabel = (key) => {
    return key
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
};

const splitIntoPoints = (text) => {
    if (typeof text !== 'string') return [];
    // Split on numbered lists, bullet points, or sentences
    let points = text.split(/(?:\d+\.\s|\n-\s|\n•\s|\.\s+(?=[A-Z]))/g)
        .map(p => p.trim())
        .filter(p => p.length > 10);
    // If we couldn't split well, just split into ~2 sentence chunks
    if (points.length <= 1) {
        const sentences = text.split(/\.\s+/g).filter(s => s.length > 5);
        points = [];
        for (let i = 0; i < sentences.length; i += 2) {
            points.push(sentences.slice(i, i + 2).join('. ').trim());
        }
    }
    return points.map(p => p.endsWith('.') ? p : p + '.');
};

const highlightText = (text) => {
    if (typeof text !== 'string') return text;
    const highlighted = text.replace(/(\b\d+(?:\.\d+)?%?\b)/g, '<span class="highlight-number">$1</span>');
    return <span dangerouslySetInnerHTML={{ __html: highlighted }} />;
};

const InsightCard = ({ label, value }) => {
    if (typeof value === 'string') {
        const points = splitIntoPoints(value);
        return (
            <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <Lightbulb size={14} color="#12a04e" />
                    <span className="highlight-key" style={{ fontSize: '0.85rem' }}>{label}</span>
                </div>
                <ul className="insight-list">
                    {points.map((point, i) => (
                        <li key={i}>
                            <span className="insight-bullet" />
                            {highlightText(point)}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }

    if (Array.isArray(value)) {
        return (
            <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <CheckCircle size={14} color="#12a04e" />
                    <span className="highlight-key" style={{ fontSize: '0.85rem' }}>{label}</span>
                </div>
                {value.map((item, i) => {
                    if (typeof item === 'object' && item !== null) {
                        return (
                            <div key={i} style={{ 
                                padding: '0.75rem 1rem', marginBottom: '0.5rem', 
                                background: 'rgba(18, 160, 78, 0.06)', borderRadius: '8px',
                                borderLeft: '3px solid #12a04e'
                            }}>
                                {item.creative_name && <div style={{ fontWeight: 600, color: '#12a04e', fontSize: '0.85rem', marginBottom: '0.25rem' }}>{item.creative_name}</div>}
                                {item.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{highlightText(item.description)}</div>}
                                {typeof item === 'string' && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{highlightText(item)}</div>}
                            </div>
                        );
                    }
                    return (
                        <li key={i} className="insight-list" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.4rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            <span className="insight-bullet" />
                            {highlightText(String(item))}
                        </li>
                    );
                })}
            </div>
        );
    }

    if (typeof value === 'object' && value !== null) {
        return (
            <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <Brain size={14} color="#0ea5e9" />
                    <span className="highlight-key" style={{ fontSize: '0.85rem' }}>{label}</span>
                </div>
                <ul className="insight-list">
                    {Object.entries(value).map(([k, v]) => (
                        <li key={k}>
                            <span className="insight-bullet" />
                            <span><span className="highlight-key">{formatKeyToLabel(k)}:</span> {highlightText(String(v))}</span>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }

    return null;
};

export const AIInsightPanel = ({ sectionKey, insightData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const meta = sectionMeta[sectionKey] || { icon: '✨', title: sectionKey, reqs: '' };

    if (!insightData || (typeof insightData === 'object' && Object.keys(insightData).length === 0)) return null;

    return (
        <div className="accordion-section">
            <button className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
                <h3>
                    <span>{meta.icon}</span>
                    <span>{meta.title}</span>
                    {meta.reqs && <span className="badge badge-green">Reqs {meta.reqs}</span>}
                </h3>
                {isOpen ? <ChevronUp size={18} color="var(--text-secondary)" /> : <ChevronDown size={18} color="var(--text-secondary)" />}
            </button>
            {isOpen && (
                <div className="accordion-content">
                    {Object.entries(insightData).map(([key, value]) => (
                        <InsightCard key={key} label={formatKeyToLabel(key)} value={value} />
                    ))}
                </div>
            )}
        </div>
    );
};

export const AIInsightsPage = ({ insights }) => {
    if (!insights) return <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>No AI insights available. Run the LLM pipeline first.</div>;

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Sparkles size={22} color="#12a04e" />
                    AI-Generated Insights
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    LLM narratives powered by your local Ollama instance. Each section maps to specific business requirements.
                </p>
            </div>
            {Object.entries(insights).map(([key, data]) => (
                <AIInsightPanel key={key} sectionKey={key} insightData={data} />
            ))}
        </div>
    );
};
