import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export const fetchFilters = async () => {
    const response = await axios.get(`${API_BASE_URL}/filters`);
    return response.data;
};

export const fetchKPIs = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.department) params.append('department', filters.department);
    if (filters.job_title) params.append('job_title', filters.job_title);
    if (filters.resignation) params.append('resignation', filters.resignation);
    const response = await axios.get(`${API_BASE_URL}/kpis?${params.toString()}`);
    return response.data;
};

export const fetchSectionData = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.department) params.append('department', filters.department);
    if (filters.job_title) params.append('job_title', filters.job_title);
    if (filters.resignation) params.append('resignation', filters.resignation);
    const response = await axios.get(`${API_BASE_URL}/section-data?${params.toString()}`);
    return response.data;
};

export const fetchInsights = async () => {
    const response = await axios.get(`${API_BASE_URL}/insights`);
    return response.data;
};

export const fetchData = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.department) params.append('department', filters.department);
    if (filters.job_title) params.append('job_title', filters.job_title);
    if (filters.resignation) params.append('resignation', filters.resignation);
    const response = await axios.get(`${API_BASE_URL}/data?${params.toString()}`);
    return response.data;
};

export const sendChatMessage = async (question, history = []) => {
    const response = await axios.post(`${API_BASE_URL}/chat`, { question, history });
    return response.data;
};
