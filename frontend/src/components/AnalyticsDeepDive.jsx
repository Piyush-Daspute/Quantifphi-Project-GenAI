import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
    DepartmentBarChart, AttritionPieChart, ProjectOutcomeChart, SkillRadarChart,
    CompensationScatter, TrainingComparisonChart, ResignedVsRetainedChart,
    HiringSourceChart, FeatureImportanceChart, ClusterDonutChart, RolePerformanceChart
} from './Charts';

const Section = ({ icon, title, reqs, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="accordion-section">
            <button className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
                <h3>
                    <span>{icon}</span>
                    <span>{title}</span>
                    <span className="badge badge-green">Reqs {reqs}</span>
                </h3>
                {isOpen ? <ChevronUp size={18} color="var(--text-secondary)" /> : <ChevronDown size={18} color="var(--text-secondary)" />}
            </button>
            {isOpen && <div className="accordion-content">{children}</div>}
        </div>
    );
};

export const AnalyticsDeepDive = ({ sectionData, mlInsights }) => {
    if (!sectionData) return <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>Loading analytics data...</div>;

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>Analytics Deep Dive</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    Expand each section to explore charts and data for all 25 business requirements.
                </p>
            </div>

            {/* Section 1: Performance & Skill Analytics */}
            <Section icon="🔍" title="Employee Performance & Skill Analytics" reqs="1-5" defaultOpen={true}>
                <div className="grid-2">
                    <div className="chart-container">
                        <div className="chart-title">Skill Ratings Profile (Avg across all employees)</div>
                        <SkillRadarChart data={sectionData.skill_avgs} />
                    </div>
                    <div className="chart-container">
                        <div className="chart-title">Performance by Role / Job Title</div>
                        <RolePerformanceChart data={sectionData.role_performance} />
                    </div>
                </div>
                <div style={{ marginTop: '1rem' }} className="chart-container">
                    <div className="chart-title">Avg Performance by Department</div>
                    <DepartmentBarChart data={sectionData.dept_performance} />
                </div>
            </Section>

            {/* Section 2: Training & Development */}
            <Section icon="📊" title="Training, Mentorship & Development" reqs="6-10">
                <div className="chart-container">
                    <div className="chart-title">Training Program Comparison (Basic vs Advanced)</div>
                    <TrainingComparisonChart data={sectionData.training_dist} />
                </div>
            </Section>

            {/* Section 3: Behavioral & Soft Skills */}
            <Section icon="🧠" title="Behavioral & Soft Skills Intelligence" reqs="11-14">
                <div className="grid-2">
                    <div className="chart-container">
                        <div className="chart-title">Soft Skills Cluster Distribution</div>
                        <ClusterDonutChart data={sectionData.cluster_dist} />
                    </div>
                    <div className="chart-container">
                        <div className="chart-title">Skill Ratings Radar</div>
                        <SkillRadarChart data={sectionData.skill_avgs} />
                    </div>
                </div>
            </Section>

            {/* Section 4: Project Performance */}
            <Section icon="💼" title="Project & Work Performance Analysis" reqs="15-18">
                <div className="grid-2">
                    <div className="chart-container">
                        <div className="chart-title">Project Outcome Distribution</div>
                        <ProjectOutcomeChart data={sectionData.project_outcomes} />
                    </div>
                    <div className="chart-container">
                        <div className="chart-title">Top Predictors of Project Success</div>
                        <FeatureImportanceChart data={mlInsights?.project_drivers} title="Project Success Drivers" />
                    </div>
                </div>
            </Section>

            {/* Section 5: Attrition & Retention */}
            <Section icon="📉" title="Attrition & Retention Intelligence" reqs="19-21">
                <div className="grid-2">
                    <div className="chart-container">
                        <div className="chart-title">Top Attrition Drivers (XGBoost)</div>
                        <FeatureImportanceChart data={mlInsights?.attrition_drivers} title="Attrition Feature Importance" />
                    </div>
                    <div className="chart-container">
                        <div className="chart-title">Resigned vs Retained Comparison</div>
                        <ResignedVsRetainedChart data={sectionData.resigned_vs_retained} />
                    </div>
                </div>
                <div style={{ marginTop: '1rem' }} className="chart-container">
                    <div className="chart-title">Attrition by Department</div>
                    <AttritionPieChart data={sectionData.attrition_by_dept} />
                </div>
            </Section>

            {/* Section 6: Compensation & Benefits */}
            <Section icon="💰" title="Compensation & Benefits Analysis" reqs="22-24">
                <div className="chart-container">
                    <div className="chart-title">Compensation vs Performance (Red = Underpaid)</div>
                    <CompensationScatter data={sectionData.comp_scatter} />
                </div>
            </Section>

            {/* Section 7: Recruitment & Hiring */}
            <Section icon="🎯" title="Recruitment & Hiring Effectiveness" reqs="25">
                <div className="chart-container">
                    <div className="chart-title">Hiring Source — Retention Rate</div>
                    <HiringSourceChart data={sectionData.hiring_data} />
                </div>
            </Section>
        </div>
    );
};
