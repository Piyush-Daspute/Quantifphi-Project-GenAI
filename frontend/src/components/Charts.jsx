import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
    ScatterChart, Scatter,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LabelList
} from 'recharts';

const COLORS = ['#12a04e', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
const tooltipStyle = { backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontSize: '0.8rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' };
const gridStroke = '#e2e8f0';
const tickStyle = { fill: '#64748b', fontSize: 12 };

export const DepartmentBarChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>No data</div>;
    const chartData = Object.entries(data).map(([k, v]) => ({ name: k, value: v }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 15, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="name" tick={tickStyle} />
                <YAxis tick={tickStyle} />
                <RTooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="#12a04e" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="value" position="top" fill="#475569" fontSize={11} fontWeight={500} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export const AttritionPieChart = ({ data }) => {
    if (!data) return null;
    const chartData = Object.entries(data).map(([dept, vals]) => ({
        name: dept,
        resigned: vals.resigned,
        retained: vals.retained
    }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 15, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="name" tick={tickStyle} />
                <YAxis tick={tickStyle} />
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
                <Bar dataKey="retained" fill="#12a04e" name="Retained" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar dataKey="resigned" fill="#ef4444" name="Resigned" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export const ProjectOutcomeChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({ name: k, value: v }));
    const outcomeColors = { 'Successful': '#12a04e', 'Failed': '#ef4444', 'In Progress': '#f59e0b' };
    return (
        <ResponsiveContainer width="100%" height={280}>
            <PieChart>
                <Pie data={chartData} innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" cx="50%" cy="50%">
                    {chartData.map((entry, i) => (
                        <Cell key={i} fill={outcomeColors[entry.name] || COLORS[i % COLORS.length]} />
                    ))}
                </Pie>
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
            </PieChart>
        </ResponsiveContainer>
    );
};

export const SkillRadarChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({ subject: k, value: v }));
    return (
        <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} />
                <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 10]} />
                <Radar dataKey="value" stroke="#12a04e" fill="#12a04e" fillOpacity={0.3} />
                <RTooltip contentStyle={tooltipStyle} />
            </RadarChart>
        </ResponsiveContainer>
    );
};

export const CompensationScatter = ({ data }) => {
    if (!data || data.length === 0) return null;
    return (
        <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" dataKey="Performance_Rating" name="Performance" tick={tickStyle} />
                <YAxis type="number" dataKey="Employee_Compensation_Benefits" name="Compensation" tick={tickStyle} />
                <RTooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={data.filter(d => d.Compensation_Residual >= 0)} fill="#12a04e" name="Fair/Overpaid" opacity={0.6} />
                <Scatter data={data.filter(d => d.Compensation_Residual < 0)} fill="#ef4444" name="Underpaid" opacity={0.6} />
            </ScatterChart>
        </ResponsiveContainer>
    );
};

export const TrainingComparisonChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({
        name: k, avg_performance: v.avg_performance, count: v.count, avg_promotions: v.avg_promotions
    }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 15, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="name" tick={tickStyle} />
                <YAxis tick={tickStyle} />
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
                <Bar dataKey="avg_performance" fill="#12a04e" name="Avg Performance" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="avg_performance" position="top" fill="#475569" fontSize={11} />
                </Bar>
                <Bar dataKey="avg_promotions" fill="#0ea5e9" name="Avg Promotions" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="avg_promotions" position="top" fill="#475569" fontSize={11} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export const ResignedVsRetainedChart = ({ data }) => {
    if (!data || !data['Yes'] || !data['No']) return null;
    const metrics = ['avg_work_life_balance', 'avg_overtime', 'avg_engagement', 'avg_satisfaction'];
    const labels = { avg_work_life_balance: 'Work-Life', avg_overtime: 'Overtime', avg_engagement: 'Engagement', avg_satisfaction: 'Satisfaction' };
    const chartData = metrics.map(m => ({
        name: labels[m], Resigned: data['Yes'][m], Retained: data['No'][m]
    }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 15, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="name" tick={tickStyle} />
                <YAxis tick={tickStyle} />
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
                <Bar dataKey="Retained" fill="#12a04e" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="Retained" position="top" fill="#475569" fontSize={11} />
                </Bar>
                <Bar dataKey="Resigned" fill="#ef4444" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="Resigned" position="top" fill="#475569" fontSize={11} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export const HiringSourceChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({
        name: k.length > 12 ? k.slice(0, 12) + '…' : k, avg_performance: v.avg_performance, retention_rate: v.retention_rate, count: v.count
    }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 40, bottom: 5, left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" tick={tickStyle} />
                <YAxis type="category" dataKey="name" tick={tickStyle} width={80} />
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
                <Bar dataKey="retention_rate" fill="#12a04e" name="Retention %" radius={[0, 4, 4, 0]}>
                    <LabelList dataKey="retention_rate" position="right" fill="#475569" fontSize={11} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export const FeatureImportanceChart = ({ data, title }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([k, v]) => ({
            name: k.replace(/_/g, ' ').length > 20 ? k.replace(/_/g, ' ').slice(0, 20) + '…' : k.replace(/_/g, ' '),
            importance: parseFloat((v * 100).toFixed(1))
        }));
    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 40, bottom: 5, left: 120 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" tick={tickStyle} />
                <YAxis type="category" dataKey="name" tick={tickStyle} width={120} />
                <RTooltip contentStyle={tooltipStyle} />
                <Bar dataKey="importance" fill="#0ea5e9" name="Importance %" radius={[0, 4, 4, 0]}>
                    <LabelList dataKey="importance" position="right" fill="#475569" fontSize={11} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export const ClusterDonutChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({ name: `Cluster ${k}`, value: v }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <PieChart>
                <Pie data={chartData} innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" cx="50%" cy="50%">
                    {chartData.map((entry, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                </Pie>
                <RTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#475569' }} />
            </PieChart>
        </ResponsiveContainer>
    );
};

export const RolePerformanceChart = ({ data }) => {
    if (!data || Object.keys(data).length === 0) return null;
    const chartData = Object.entries(data).map(([k, v]) => ({ name: k, value: v }));
    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 15, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="name" tick={tickStyle} />
                <YAxis tick={tickStyle} domain={[0, 'auto']} />
                <RTooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="#8b5cf6" name="Avg Performance" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="value" position="top" fill="#475569" fontSize={11} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};
