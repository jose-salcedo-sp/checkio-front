import { create } from "zustand";
import { client } from "#/lib/http";

type LoginPayload = {
	email: string;
	password: string;
};

type AuthStore = {
	token: string | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	error: string | null;
	login: (payload: LoginPayload) => Promise<void>;
	logout: () => void;
	clearError: () => void;
};

const TOKEN_KEY = "token";

const getStoredToken = () => {
	if (typeof window === "undefined") return null;
	return localStorage.getItem(TOKEN_KEY);
};

export const useAuthStore = create<AuthStore>((set) => ({
	token: getStoredToken(),
	isAuthenticated: Boolean(getStoredToken()),
	isLoading: false,
	error: null,
	login: async (payload) => {
		set({ error: null, isLoading: true });
		try {
			const { data: token } = await client.post<string>("/api/auth/login", payload);

			if (!token) {
				throw new Error("Missing auth token");
			}

			if (typeof window !== "undefined") {
				localStorage.setItem(TOKEN_KEY, token);
			}

			set({ token, isAuthenticated: true, isLoading: false });
		} catch (_error) {
			if (typeof window !== "undefined") {
				localStorage.removeItem(TOKEN_KEY);
			}
			set({
				error: "Invalid credentials",
				isAuthenticated: false,
				isLoading: false,
				token: null,
			});
		}
	},
	logout: () => {
		if (typeof window !== "undefined") {
			localStorage.removeItem(TOKEN_KEY);
		}
		set({ error: null, isAuthenticated: false, token: null });
	},
	clearError: () => set({ error: null }),
}));
