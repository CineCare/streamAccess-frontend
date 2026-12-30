import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import CommentSection from "../../components/CommentSection/CommentSection";
import store from "../../providers/store";
import "@testing-library/jest-dom";
import { vi } from "vitest";
import { fetchMovieComments } from "../../services/FetcherService";

vi.mock("../../services/FetcherService", async (importOriginal) => ({
	...(await importOriginal<typeof import("../../services/FetcherService")>()),
	fetchMovieComments: vi.fn(),
}));

const comment = (id: number) => ({
	id,
	userId: id,
	userName: `Utilisateur ${id}`,
	content: `Commentaire ${id}`,
	createdAt: "2025-01-01T00:00:00.000Z",
});

describe("CommentSection", () => {
	it("affiche le nombre de commentaires du film", async () => {
		vi.mocked(fetchMovieComments).mockResolvedValue([comment(1), comment(2)] as never);
		render(
			<Provider store={store}>
				<CommentSection movieId={7} />
			</Provider>
		);

		const commentCount = await screen.findByText("Commentaires (2)", { selector: "h6" }); // Cible uniquement le h6
		expect(commentCount).toBeInTheDocument();
		expect(fetchMovieComments).toHaveBeenCalledWith(7);
	});

	it("ajoute un commentaire lorsqu'il est soumis", () => {
		render(
			<Provider store={store}>
				<CommentSection />
			</Provider>
		);

		const input = screen.getByPlaceholderText("Écrivez un commentaire...");
		const submitButton = screen.getByText("Envoyer");

		fireEvent.change(input, { target: { value: "Nouveau commentaire" } });
		fireEvent.click(submitButton);

		expect(screen.getByText("Nouveau commentaire")).toBeInTheDocument();
	});
});
