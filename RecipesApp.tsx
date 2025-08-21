import React, { useEffect, useState } from "react";
import { X, Search } from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

// --- Types ---
type Recipe = {
  id: number;
  title: string;
  cuisine: string;
  rating: number;
  total_time: number;
  serves: number;
  description?: string;
};

// --- Star Rating ---
function StarRating({ value }: { value: number }) {
  const rounded = Math.round((value || 0) * 2) / 2;
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="text-yellow-500">
          {rounded >= star ? "★" : "☆"}
        </span>
      ))}
    </div>
  );
}

export default function RecipesApp() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Add form
  const [newRecipe, setNewRecipe] = useState<Partial<Recipe>>({});

  // Edit form
  const [editMode, setEditMode] = useState(false);
  const [editRecipe, setEditRecipe] = useState<Partial<Recipe>>({});

  // Filters
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // show 5 recipes per page

  // Fetch all recipes
  const fetchRecipes = () => {
    setLoading(true);
    fetch(`${API_BASE}/recipes`)
      .then((res) => res.json())
      .then((data: Recipe[]) => {
        setRecipes(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  // Add recipe
  const handleAddRecipe = async () => {
    if (!newRecipe.title || !newRecipe.cuisine) {
      alert("Title and Cuisine are required!");
      return;
    }
    const id = recipes.length ? Math.max(...recipes.map((r) => r.id)) + 1 : 1;
    const recipe: Recipe = {
      id,
      title: newRecipe.title!,
      cuisine: newRecipe.cuisine!,
      rating: newRecipe.rating ?? 0,
      total_time: newRecipe.total_time ?? 0,
      serves: newRecipe.serves ?? 1,
      description: newRecipe.description ?? "",
    };

    await fetch(`${API_BASE}/recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(recipe),
    });

    setNewRecipe({});
    fetchRecipes();
  };

  // Delete recipe
  const handleDelete = async (id: number) => {
    await fetch(`${API_BASE}/recipes/${id}`, { method: "DELETE" });
    fetchRecipes();
    setSelectedRecipe(null);
  };

  // Update recipe
  const handleUpdate = async () => {
    if (!selectedRecipe) return;

    const updated: Recipe = {
      ...selectedRecipe,
      ...editRecipe,
    };

    await fetch(`${API_BASE}/recipes/${selectedRecipe.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });

    setEditMode(false);
    setSelectedRecipe(updated);
    fetchRecipes();
  };

  // --- Filter + Sort ---
  const filteredRecipes = recipes
    .filter(
      (r) =>
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "time") return a.total_time - b.total_time;
      return a.title.localeCompare(b.title);
    });

  // --- Pagination ---
  const totalPages = Math.ceil(filteredRecipes.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRecipes = filteredRecipes.slice(
    startIndex,
    startIndex + pageSize
  );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Recipes</h1>

      {/* Add Recipe Form */}
      <div className="mb-6 p-4 border rounded">
        <h2 className="text-lg font-semibold mb-2">Add New Recipe</h2>
        <input
          placeholder="Title"
          className="border p-2 mr-2"
          value={newRecipe.title || ""}
          onChange={(e) => setNewRecipe({ ...newRecipe, title: e.target.value })}
        />
        <input
          placeholder="Cuisine"
          className="border p-2 mr-2"
          value={newRecipe.cuisine || ""}
          onChange={(e) =>
            setNewRecipe({ ...newRecipe, cuisine: e.target.value })
          }
        />
        <button
          className="bg-blue-500 text-white px-3 py-2 rounded"
          onClick={handleAddRecipe}
        >
          Add
        </button>
      </div>

      {/* 🔎 Search + Sort Bar */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center border px-2 rounded w-64">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            placeholder="Search by title or cuisine..."
            className="p-2 w-full outline-none"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <select
          className="border p-2 rounded"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="title">Sort by Title</option>
          <option value="rating">Sort by Rating</option>
          <option value="time">Sort by Time</option>
        </select>
      </div>

      {/* Recipes Table */}
      {loading && <p>Loading recipes...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && (
        <>
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-left">Title</th>
                <th className="p-2 text-left">Cuisine</th>
                <th className="p-2 text-left">Rating</th>
                <th className="p-2 text-left">Time</th>
                <th className="p-2 text-left">Serves</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecipes.map((r) => (
                <tr
                  key={r.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => {
                    setSelectedRecipe(r);
                    setEditMode(false);
                    setEditRecipe({});
                  }}
                >
                  <td className="p-2">{r.title}</td>
                  <td className="p-2">{r.cuisine}</td>
                  <td className="p-2">
                    <StarRating value={r.rating} />
                  </td>
                  <td className="p-2">{r.total_time ?? "-"}</td>
                  <td className="p-2">{r.serves ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="flex justify-center items-center mt-4 gap-2">
            <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Drawer (same as before with Edit/Update/Delete buttons) */}
      {selectedRecipe && (
        <div className="fixed top-0 right-0 w-96 h-full bg-white border-l shadow-lg p-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b pb-2 mb-4">
            <h2 className="text-xl font-semibold">{selectedRecipe.title}</h2>
            <button onClick={() => setSelectedRecipe(null)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          {!editMode ? (
            <>
              <p className="mb-4 text-gray-700">
                {selectedRecipe.description || "No description available"}
              </p>
              <p>⏱ Time: {selectedRecipe.total_time ?? "-"} mins</p>
              <p>🍽 Serves: {selectedRecipe.serves ?? "-"}</p>
              <p>
                ⭐ Rating: <StarRating value={selectedRecipe.rating} />
              </p>

              <div className="flex gap-2 mt-4">
                <button
                  className="bg-yellow-500 text-white px-3 py-2 rounded"
                  onClick={() => {
                    setEditMode(true);
                    setEditRecipe(selectedRecipe);
                  }}
                >
                  Edit
                </button>
                <button
                  className="bg-red-500 text-white px-3 py-2 rounded"
                  onClick={() => handleDelete(selectedRecipe.id)}
                >
                  Delete
                </button>
              </div>
            </>
          ) : (
            <>
              <input
                className="border p-2 w-full mb-2"
                value={editRecipe.title || ""}
                onChange={(e) =>
                  setEditRecipe({ ...editRecipe, title: e.target.value })
                }
              />
              <input
                className="border p-2 w-full mb-2"
                value={editRecipe.cuisine || ""}
                onChange={(e) =>
                  setEditRecipe({ ...editRecipe, cuisine: e.target.value })
                }
              />
              <input
                className="border p-2 w-full mb-2"
                type="number"
                placeholder="Rating"
                value={editRecipe.rating ?? ""}
                onChange={(e) =>
                  setEditRecipe({
                    ...editRecipe,
                    rating: parseFloat(e.target.value),
                  })
                }
              />
              <textarea
                className="border p-2 w-full mb-2"
                placeholder="Description"
                value={editRecipe.description ?? ""}
                onChange={(e) =>
                  setEditRecipe({ ...editRecipe, description: e.target.value })
                }
              />

              <div className="flex gap-2 mt-2">
                <button
                  className="bg-green-500 text-white px-3 py-2 rounded"
                  onClick={handleUpdate}
                >
                  Save
                </button>
                <button
                  className="bg-gray-400 text-white px-3 py-2 rounded"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
