
import { neon } from "@neondatabase/serverless";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API: consultar reseñas
    if (url.pathname === "/api/reviews" && request.method === "GET") {
      try {
        if (!env.DATABASE_URL) {
          return Response.json(
            { error: "Falta configurar DATABASE_URL" },
            { status: 500 }
          );
        }

        const sql = neon(env.DATABASE_URL);
        const movieId = url.searchParams.get("movie_id");

        const reviews = movieId
          ? await sql`
              SELECT * FROM reviews
              WHERE movie_id = ${movieId}
              ORDER BY created_at DESC
            `
          : await sql`
              SELECT * FROM reviews
              ORDER BY created_at DESC
            `;

        return Response.json(reviews);
      } catch (error) {
        return Response.json(
          { error: "Error al consultar reseñas" },
          { status: 500 }
        );
      }
    }

    // API: guardar una reseña
    if (url.pathname === "/api/reviews" && request.method === "POST") {
      try {
        if (!env.DATABASE_URL) {
          return Response.json(
            { error: "Falta configurar DATABASE_URL" },
            { status: 500 }
          );
        }

        const data = await request.json();

        const { movie_id, username, rating, comment } = data;

        if (
          !movie_id ||
          !username ||
          !Number.isInteger(rating) ||
          rating < 1 ||
          rating > 5
        ) {
          return Response.json(
            { error: "Datos de reseña inválidos" },
            { status: 400 }
          );
        }

        const sql = neon(env.DATABASE_URL);

        const result = await sql`
          INSERT INTO reviews (movie_id, username, rating, comment)
          VALUES (
            ${movie_id},
            ${username},
            ${rating},
            ${comment || ""}
          )
          RETURNING *
        `;

        return Response.json(result[0], { status: 201 });
      } catch (error) {
        return Response.json(
          { error: "No se pudo guardar la reseña" },
          { status: 500 }
        );
      }
    }

    // Servir la página React
    return env.ASSETS.fetch(request);
  }
};
