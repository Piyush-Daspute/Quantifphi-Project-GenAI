import React, { useEffect, useState, useCallback } from 'react';
import { fetchKPIs, fetchInsights, fetchData, fetchSectionData, fetchFilters } from './api';
import { KPICards } from './components/KPICards';
import { AIInsightsPage } from './components/AIInsightPanel';
import { DepartmentBarChart, AttritionPieChart, ProjectOutcomeChart, CompensationScatter } from './components/Charts';
import { AnalyticsDeepDive } from './components/AnalyticsDeepDive';
import { DataExplorer } from './components/DataExplorer';
import { ChatWidget } from './components/ChatWidget';
import { LayoutDashboard, BarChart3, Sparkles, Database, Filter } from 'lucide-react';
import quantiphiLogo from './assets/quantiphi-logo.png';
import './index.css';

const TABS = [
    { id: 'dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { id: 'analytics', icon: <BarChart3 size={16} />, label: 'Analytics Deep Dive' },
    { id: 'insights', icon: <Sparkles size={16} />, label: 'AI Insights' },
    { id: 'explorer', icon: <Database size={16} />, label: 'Data Explorer' },
];

export default function App() {
    const [kpis, setKpis] = useState(null);
    const [insights, setInsights] = useState(null);
    const [mlInsights, setMlInsights] = useState(null);
    const [data, setData] = useState(null);
    const [sectionData, setSectionData] = useState(null);
    const [filterOptions, setFilterOptions] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    
    // Filters
    const [filters, setFilters] = useState({ department: 'All', job_title: 'All', resignation: 'All' });

    // Initial load
    useEffect(() => {
        const load = async () => {
            try {
                const [filterData, kpiData, insightData, rawData, secData] = await Promise.all([
                    fetchFilters(),
                    fetchKPIs(),
                    fetchInsights(),
                    fetchData(),
                    fetchSectionData()
                ]);
                setFilterOptions(filterData);
                setKpis(kpiData);
                setInsights(insightData.narratives);
                setMlInsights(insightData.ml);
                setData(rawData);
                setSectionData(secData);
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    // Reload KPIs and section data when filters change
    const applyFilters = useCallback(async (newFilters) => {
        setFilters(newFilters);
        try {
            const [kpiData, secData, rawData] = await Promise.all([
                fetchKPIs(newFilters),
                fetchSectionData(newFilters),
                fetchData(newFilters)
            ]);
            setKpis(kpiData);
            setSectionData(secData);
            setData(rawData);
        } catch (err) {
            console.error("Failed to apply filters", err);
        }
    }, []);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        applyFilters(newFilters);
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner" />
                <h2 style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Initializing Analytics Engine...</h2>
            </div>
        );
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'analytics':
                return <AnalyticsDeepDive sectionData={sectionData} mlInsights={mlInsights} />;
            case 'insights':
                return <AIInsightsPage insights={insights} />;
            case 'explorer':
                return <DataExplorer data={data} />;
            case 'dashboard':
            default:
                return (
                    <>
                        <KPICards kpis={kpis} />
                        
                        <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                            <div className="chart-container">
                                <div className="chart-title">Headcount by Department</div>
                                <DepartmentBarChart data={sectionData?.dept_headcount} />
                            </div>
                            <div className="chart-container">
                                <div className="chart-title">Attrition by Department</div>
                                <AttritionPieChart data={sectionData?.attrition_by_dept} />
                            </div>
                        </div>

                        <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                            <div className="chart-container">
                                <div className="chart-title">Project Outcomes</div>
                                <ProjectOutcomeChart data={sectionData?.project_outcomes} />
                            </div>
                            <div className="chart-container">
                                <div className="chart-title">Compensation vs Performance</div>
                                <CompensationScatter data={sectionData?.comp_scatter} />
                            </div>
                        </div>

                        {/* Executive AI Summary */}
                        {insights?.section_1 && (
                            <div className="card" style={{ marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                    <Sparkles size={16} color="#12a04e" />
                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Executive AI Summary</span>
                                </div>
                                <ul className="insight-list">
                                    {Object.entries(insights.section_1).slice(0, 3).map(([key, value]) => (
                                        <li key={key}>
                                            <span className="insight-bullet" />
                                            <span>
                                                <strong>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</strong>{' '}
                                                {typeof value === 'string' ? value.slice(0, 200) + (value.length > 200 ? '…' : '') : JSON.stringify(value).slice(0, 200)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </>
                );
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Top Navigation */}
            <nav className="top-nav">
                <div className="nav-brand">
                    <span>HR AI Analytics</span>
                </div>

                <div className="nav-tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Filters */}
                <div className="nav-filters">
                    <Filter size={14} color="var(--text-muted)" />
                    {filterOptions?.departments && (
                        <select
                            className="filter-select"
                            value={filters.department}
                            onChange={e => handleFilterChange('department', e.target.value)}
                        >
                            {filterOptions.departments.map(d => (
                                <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>
                            ))}
                        </select>
                    )}
                    {filterOptions?.job_titles && (
                        <select
                            className="filter-select"
                            value={filters.job_title}
                            onChange={e => handleFilterChange('job_title', e.target.value)}
                        >
                            {filterOptions.job_titles.map(d => (
                                <option key={d} value={d}>{d === 'All' ? 'All Job Titles' : d}</option>
                            ))}
                        </select>
                    )}
                    {filterOptions?.resignation_status && (
                        <select
                            className="filter-select"
                            value={filters.resignation}
                            onChange={e => handleFilterChange('resignation', e.target.value)}
                        >
                            {filterOptions.resignation_status.map(d => (
                                <option key={d} value={d}>{d === 'All' ? 'All Status' : d === 'Yes' ? 'Resigned' : 'Retained'}</option>
                            ))}
                        </select>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <main className="page-content">
                {renderContent()}
            </main>

            {/* Chat Widget */}
            <ChatWidget />
        </div>
    );
}
