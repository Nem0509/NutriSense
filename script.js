document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("ratingForm");

    if (form) {
        form.addEventListener("submit", async function (event) {
            event.preventDefault(); // Prevent form reload

            const ingredientNames = document
                .getElementById("ingredientName")
                .value.trim()
                .split(","); // Split input by commas

            const resultDiv = document.getElementById("result");

            // Remove duplicates and clean input
            const uniqueIngredientNames = [
                ...new Set(
                    ingredientNames.map((name) => name.trim().toLowerCase()).filter((name) => name !== "")
                ),
            ];

            // If no valid ingredients entered, alert the user
            if (uniqueIngredientNames.length === 0) {
                alert("Please enter at least one valid ingredient.");
                return;
            }

            resultDiv.innerHTML = ""; // Clear previous results
            resultDiv.classList.remove("hidden"); // Make result section visible

            const results = []; // Collect results for all ingredients
            const uniqueFetches = new Set(); // To track which ingredients have already been fetched

            // Use `Promise.all` to fetch data for all ingredients concurrently
            await Promise.all(
                uniqueIngredientNames.map(async (ingredientName) => {
                    if (uniqueFetches.has(ingredientName)) return; // Skip duplicate fetch requests

                    uniqueFetches.add(ingredientName); // Mark this ingredient as fetched
                    try {
                        const response = await fetch("http://127.0.0.1:5000/get-rating", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({ ingredientName }),
                        });

                        const data = await response.json();
                        results.push({
                            ingredientName,
                            data,
                        });
                    } catch (error) {
                        console.error(`Error fetching data for ${ingredientName}:`, error);
                        results.push({
                            ingredientName,
                            data: {
                                error: "Failed to fetch data. Please try again later.",
                            },
                        });
                    }
                })
            );

            // Append all results at once
            results.forEach(({ ingredientName, data }) => {
                const ingredientResult = document.createElement("div"); // Create a div for each result
                ingredientResult.classList.add("ingredient-result");

                // If there is an error, display it; otherwise, display the ingredient data
                if (data.error) {
                    ingredientResult.innerHTML = `
                        <h3>${ingredientName}:</h3>
                        <p><strong>Error:</strong> ${data.error}</p>
                    `;
                } else {
                    ingredientResult.innerHTML = `
                        <h3>${data.name || ingredientName}:</h3>
                        <p><strong>Description:</strong> ${data.description || "No description available"}</p>
                        <p><strong>Health Rating:</strong> ${data.health_rating || "N/A"}</p>
                        <p><strong>Warnings:</strong> ${data.warnings || "None"}</p>
                    `;
                }

                // Append the result to the result div
                resultDiv.appendChild(ingredientResult);
            });
        });
    } else {
        console.error("Form not found!");
    }
});
