import React from 'react';
import { Users, TrendingDown, Award, Activity, Heart, AlertTriangle, DollarSign, Target, Scale } from 'lucide-react';

const kpiConfig = [
    { key: 'total_headcount', label: 'Total Headcount', icon: Users, color: '#0ea5e9', format: (v) => v?.toLocaleString() },
    { key: 'attrition_rate', label: 'Attrition Rate', icon: TrendingDown, color: '#ef4444', format: (v) => `${v}%` },
    { key: 'avg_performance_rating', label: 'Avg Performance', icon: Award, color: '#12a04e', format: (v) => v },
    { key: 'avg_engagement_score', label: 'Avg Engagement', icon: Activity, color: '#8b5cf6', format: (v) => v },
    { key: 'avg_job_satisfaction', label: 'Job Satisfaction', icon: Heart, color: '#ec4899', format: (v) => v },
    { key: 'anomalies_detected', label: 'Anomalies', icon: AlertTriangle, color: '#f59e0b', format: (v) => v },
    { key: 'underpaid_employees', label: 'Underpaid', icon: DollarSign, color: '#ef4444', format: (v) => v?.toLocaleString() },
    { key: 'project_success_rate', label: 'Project Success', icon: Target, color: '#12a04e', format: (v) => `${v}%` },
    { key: 'avg_work_life_balance', label: 'Work-Life Balance', icon: Scale, color: '#14b8a6', format: (v) => v },
];

export const KPICards = ({ kpis }) => {
    if (!kpis) return null;

    return (
        <div style={{ marginBottom: '2rem' }}>
            {/* Row 1: 4 KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                {kpiConfig.slice(0, 4).map((config, i) => {
                    const Icon = config.icon;
                    return (
                        <div key={config.key} className="kpi-card animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                            <div className="kpi-icon" style={{ background: `${config.color}15` }}>
                                <Icon size={20} color={config.color} />
                            </div>
                            <div>
                                <div className="kpi-label">{config.label}</div>
                                <div className="kpi-value">{config.format(kpis[config.key])}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
            {/* Row 2: 5 KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
                {kpiConfig.slice(4).map((config, i) => {
                    const Icon = config.icon;
                    return (
                        <div key={config.key} className="kpi-card animate-in" style={{ animationDelay: `${(i + 4) * 0.05}s` }}>
                            <div className="kpi-icon" style={{ background: `${config.color}15` }}>
                                <Icon size={20} color={config.color} />
                            </div>
                            <div>
                                <div className="kpi-label">{config.label}</div>
                                <div className="kpi-value">{config.format(kpis[config.key])}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
