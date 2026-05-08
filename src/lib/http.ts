import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

export const client = axios.create({
	baseURL: BASE_URL,
	headers: {
		Accept: "application/json",
	},
});

client.interceptors.request.use((config) => {
	if (typeof window === "undefined") return config;

	const token = localStorage.getItem("token");
	if (!token) return config;

	config.headers = config.headers ?? {};
	config.headers.Authorization = `Bearer ${token}`;
	return config;
});