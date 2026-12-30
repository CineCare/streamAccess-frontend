import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import socketIOClient from "socket.io-client";
import WSProvider from "../../providers/WSProvider";

const socket = vi.hoisted(() => ({ connect: vi.fn(), disconnect: vi.fn() }));
vi.mock("socket.io-client", () => ({ default: vi.fn(() => socket) }));

describe("WSProvider", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		localStorage.setItem("accessToken", "mockToken");
	});

	it("se connecte au backend configuré avec le jeton de l'utilisateur", () => {
		render(<WSProvider>contenu</WSProvider>);

		expect(socketIOClient).toHaveBeenCalledWith(
			"http://backend.test/events",
			expect.objectContaining({ extraHeaders: { Authorization: "Bearer mockToken" } })
		);
	});

	it("garde une seule connexion et la ferme en quittant l'espace connecté", () => {
		const { rerender, unmount } = render(<WSProvider>page 1</WSProvider>);
		rerender(<WSProvider>page 2</WSProvider>);

		expect(socketIOClient).toHaveBeenCalledTimes(1);
		expect(socket.connect).toHaveBeenCalledTimes(1);
		expect(socket.disconnect).not.toHaveBeenCalled();

		unmount();
		expect(socket.disconnect).toHaveBeenCalledTimes(1);
	});
});
