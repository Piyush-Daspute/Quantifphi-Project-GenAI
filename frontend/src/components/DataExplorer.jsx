import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, AlertTriangle, DollarSign } from 'lucide-react';

const COLS_TO_SHOW = [
    'Employee_ID', 'Department', 'Job_Title', 'Performance_Rating',
    'Employee_Engagement_Score', 'Employee_Job_Satisfaction_Score',
    'Employee_Resignation_Status', 'Training_Program', 'Project_Outcome',
    'Anomaly_Flag', 'Compensation_Residual'
];

const ROWS_PER_PAGE = 25;

export const DataExplorer = ({ data }) => {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [sortCol, setSortCol] = useState(null);
    const [sortAsc, setSortAsc] = useState(true);

    const filtered = useMemo(() => {
        if (!data) return [];
        let result = data;
        if (search) {
            const q = search.toLowerCase();
            result = result.filter(row =>
                COLS_TO_SHOW.some(col => String(row[col] ?? '').toLowerCase().includes(q))
            );
        }
        if (sortCol) {
            result = [...result].sort((a, b) => {
                const valA = a[sortCol] ?? '';
                const valB = b[sortCol] ?? '';
                if (typeof valA === 'number' && typeof valB === 'number') {
                    return sortAsc ? valA - valB : valB - valA;
                }
                return sortAsc ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
            });
        }
        return result;
    }, [data, search, sortCol, sortAsc]);

    const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
    const pageData = filtered.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

    const handleSort = (col) => {
        if (sortCol === col) {
            setSortAsc(!sortAsc);
        } else {
            setSortCol(col);
            setSortAsc(true);
        }
    };

    if (!data) return <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>Loading data...</div>;

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>Data Explorer</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        {filtered.length} employees • Search, sort, and cross-verify
                    </p>
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by ID, department..."
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(0); }}
                        style={{ paddingLeft: '2.25rem' }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <span className="badge badge-red" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}>
                    <AlertTriangle size={12} style={{ marginRight: '4px' }} /> Red rows = Anomaly
                </span>
                <span className="badge badge-amber" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}>
                    <DollarSign size={12} style={{ marginRight: '4px' }} /> Amber rows = Underpaid
                </span>
            </div>

            <div className="data-table-container" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            {COLS_TO_SHOW.map(col => (
                                <th key={col} onClick={() => handleSort(col)}>
                                    {col.replace(/_/g, ' ')}
                                    {sortCol === col ? (sortAsc ? ' ▲' : ' ▼') : ''}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {pageData.map((row, i) => {
                            const isAnomaly = row.Anomaly_Flag === -1;
                            const isUnderpaid = (row.Compensation_Residual ?? 0) < 0;
                            return (
                                <tr key={i} className={isAnomaly ? 'anomaly' : isUnderpaid ? 'underpaid' : ''}>
                                    {COLS_TO_SHOW.map(col => (
                                        <td key={col}>
                                            {col === 'Anomaly_Flag' ? (
                                                row[col] === -1 ? <span className="badge badge-red">Anomaly</span> : <span className="badge badge-green">Normal</span>
                                            ) : col === 'Compensation_Residual' ? (
                                                <span style={{ color: (row[col] ?? 0) < 0 ? '#ef4444' : '#12a04e' }}>
                                                    {typeof row[col] === 'number' ? row[col].toFixed(0) : row[col]}
                                                </span>
                                            ) : col === 'Employee_Resignation_Status' ? (
                                                row[col] === 'Yes' ? <span className="badge badge-red">Yes</span> : <span className="badge badge-green">No</span>
                                            ) : (
                                                String(row[col] ?? '')
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="pagination">
                    <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
                        <ChevronLeft size={14} />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 7) {
                            pageNum = i;
                        } else if (page < 4) {
                            pageNum = i;
                        } else if (page >= totalPages - 4) {
                            pageNum = totalPages - 7 + i;
                        } else {
                            pageNum = page - 3 + i;
                        }
                        return (
                            <button key={pageNum} className={page === pageNum ? 'active' : ''} onClick={() => setPage(pageNum)}>
                                {pageNum + 1}
                            </button>
                        );
                    })}
                    <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page === totalPages - 1}>
                        <ChevronRight size={14} />
                    </button>
                </div>
            )}
        </div>
    );
};
