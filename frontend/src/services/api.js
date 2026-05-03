import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const status = error.response?.status;

        const message =
            error.response?.data?.message ||
            error.response?.data?.error ||
            "Something went wrong";

        if (status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        } else if (status !== 422) {
            toast.error(message);
        }

        return Promise.reject(error.response?.data || error);
    }
);

export const authAPI = {
    register: (data) => api.post("/auth/register", data),
    login: (data) => api.post("/auth/login", data),
    firebaseAuth: (data) => api.post("/auth/firebase", data),
    getMe: () => api.get("/auth/me"),
};

export const usersAPI = {
    getAll: (params) => api.get("/users", { params }),
    getById: (id) => api.get(`/users/${id}`),
    update: (id, data) => api.put(`/users/${id}`, data),
    deactivate: (id) => api.delete(`/users/${id}`),
};

export const departmentsAPI = {
    getAll: () => api.get("/departments"),
    create: (data) => api.post("/departments", data),
    update: (id, data) => api.put(`/departments/${id}`, data),
    delete: (id) => api.delete(`/departments/${id}`),
};

export const classesAPI = {
    getAll: (params) => api.get("/classes", { params }),
    getById: (id) => api.get(`/classes/${id}`),
    create: (data) => api.post("/classes", data),
    update: (id, data) => api.put(`/classes/${id}`, data),
    delete: (id) => api.delete(`/classes/${id}`),

    enroll: (classId, studentId) =>
        api.post(`/classes/${classId}/enroll`, { studentId }),

    unenroll: (classId, studentId) =>
        api.post(`/classes/${classId}/unenroll`, { studentId }),
};

export const schedulesAPI = {
    getAll: (params) => api.get("/schedules", { params }),
    create: (data) => api.post("/schedules", data),
    update: (id, data) => api.put(`/schedules/${id}`, data),
    delete: (id) => api.delete(`/schedules/${id}`),
};

export const attendanceAPI = {
    mark: (data) => api.post("/attendance/mark", data),

    getByClass: (classId, params) =>
        api.get(`/attendance/class/${classId}`, { params }),

    getStudentPct: (studentId, params) =>
        api.get(`/attendance/student/${studentId}/percentage`, { params }),

    getAnalytics: (params) =>
        api.get("/attendance/analytics", { params }),
};

export const reportsAPI = {
    downloadCSV: (params) =>
        api.get("/reports/csv", {
            params,
            responseType: "blob",
        }),

    downloadPDF: (params) =>
        api.get("/reports/pdf", {
            params,
            responseType: "blob",
        }),
};

export default api;