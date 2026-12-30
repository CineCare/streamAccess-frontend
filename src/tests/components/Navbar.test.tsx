import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import store  from "../../providers/store";
import "@testing-library/jest-dom"; // Ajout de cette ligne

import { vi } from "vitest";
import IoSocketContext from "../../contexts/IoSocketContext";
import { IoProvider } from "../../interfaces/IIoProvider";

// Faux WebSocket : aucune connexion réelle pendant les tests
const io = {
	socket: { on: vi.fn(), off: vi.fn(), disconnect: vi.fn(), close: vi.fn() },
} as unknown as IoProvider;

describe("Navbar", () => {
	it("affiche le logo et le titre", () => {
		render(
			<Provider store={store}>
				<IoSocketContext.Provider value={io}>
					<BrowserRouter>
						<Navbar />
					</BrowserRouter>
				</IoSocketContext.Provider>
			</Provider>
		);

		expect(screen.getByText("StreamAccess")).toBeInTheDocument();
		expect(screen.getByTestId("user-avatar")).toBeInTheDocument(); // Utilisation de getByTestId
	});

	it("ouvre le menu utilisateur au clic sur l'avatar", () => {
		render(
			<Provider store={store}>
				<IoSocketContext.Provider value={io}>
					<BrowserRouter>
						<Navbar />
					</BrowserRouter>
				</IoSocketContext.Provider>
			</Provider>
		);

		const avatarButton = screen.getByTestId("user-avatar"); // Utilisation de getByTestId
		fireEvent.click(avatarButton);

		const logoutButton = screen.getByTestId("logout-button"); // Cible le bouton avec data-testid
		expect(logoutButton).toBeInTheDocument();

		expect(screen.getByText("Profil")).toBeInTheDocument();
	});

	it("ouvre le sélecteur de thème au clic sur l'icône de palette", () => {
		render(
			<Provider store={store}>
				<IoSocketContext.Provider value={io}>
					<BrowserRouter>
						<Navbar />
					</BrowserRouter>
				</IoSocketContext.Provider>
			</Provider>
		);

		const paletteButton = screen.getByRole("button", { name: "Ouvrir le sélecteur de thème" });
		fireEvent.click(paletteButton);

		expect(screen.getByText("Standard")).toBeInTheDocument();
		expect(screen.getByText("Doux")).toBeInTheDocument();
	});

	it("garde la connexion temps réel quand la barre se réaffiche", () => {
		const { unmount } = render(
			<Provider store={store}>
				<IoSocketContext.Provider value={io}>
					<BrowserRouter>
						<Navbar />
					</BrowserRouter>
				</IoSocketContext.Provider>
			</Provider>
		);
		vi.mocked(io.socket.off).mockClear();

		fireEvent.click(screen.getByTestId("user-avatar"));
		expect(io.socket.off).not.toHaveBeenCalled();

		unmount();
		expect(io.socket.off).toHaveBeenCalledWith("welcome");
		expect(io.socket.disconnect).not.toHaveBeenCalled();
		expect(io.socket.close).not.toHaveBeenCalled();
	});
});
