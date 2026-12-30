import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchMovieById, fetchStreamUrl, createMovie } from "../../services/FetcherService";

beforeEach(() => {
	vi.clearAllMocks();
});

describe("FetcherService", () => {
	it("fetchMovieById should fetch movie details by ID", async () => {
		vi.spyOn(global.localStorage, "getItem").mockReturnValue("mockToken");
		vi.spyOn(global, "fetch").mockResolvedValue(
			new Response(JSON.stringify({ id: 1, title: "Test Movie" }), {
				status: 200,
				headers: { "Content-Type": "application/json" },
			})
		);

		const movie = await fetchMovieById(1);
		expect(movie).toEqual({ id: 1, title: "Test Movie" });
		expect(global.fetch).toHaveBeenCalledWith(
			"http://backend.test/movies/1",
			expect.objectContaining({
				headers: expect.objectContaining({
					Authorization: "Bearer mockToken",
				}),
			})
		);
	});

	it("fetchStreamUrl should return the backend stream URL without calling it", async () => {
		const fetchSpy = vi.spyOn(global, "fetch");

		await expect(fetchStreamUrl()).resolves.toBe("http://backend.test/streams/");
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it("createMovie should send a POST request with form data", async () => {
		vi.spyOn(global.localStorage, "getItem").mockReturnValue("mockToken");
		vi.spyOn(global, "fetch").mockResolvedValue(
			new Response(JSON.stringify({ id: 2, title: "New Movie" }), { status: 201 })
		);

		const movie = await createMovie({
			title: "New Movie",
			description: "Description",
			releaseDate: "2024-01-01",
		});
		expect(movie).toEqual({ id: 2, title: "New Movie" });

		expect(global.fetch).toHaveBeenCalledWith(
			"http://backend.test/movies",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({
					title: "New Movie",
					description: "Description",
					releaseDate: "2024-01-01",
				}),
			})
		);
	});
});
