from flask import Flask, request, jsonify
from flask_cors import CORS  # Import CORS
import sqlite3

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes, allow all origins

# Function to lookup ingredient from the database
def lookup_ingredient(ingredient_name):
    try:
        connection = sqlite3.connect("ingredients.db")
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM ingredients WHERE name LIKE ?", (f"%{ingredient_name}%",))
        data = cursor.fetchone()
        connection.close()
    except sqlite3.Error as e:
        return {"error": f"Database error: {str(e)}"}

    if data:
        return {
            "name": data[1],
            "description": data[2],
            "health_rating": data[3],
            "warnings": data[4],
        }
    else:
        return {
            "name": ingredient_name,
            "description": "Not found in database.",
            "health_rating": None,
            "warnings": "No information available."
        }

# POST route to handle ingredient queries
@app.route("/get-rating", methods=["POST", "OPTIONS"])
def get_rating():
    if request.method == "OPTIONS":
        return jsonify({"message": "Options request handled"}), 200

    data = request.json
    if not data or "ingredientName" not in data:
        return jsonify({"error": "Ingredient name is required"}), 400

    ingredient_name = data["ingredientName"].strip().lower()
    print(f"Processing ingredient: {ingredient_name}")  # Debug log
    result = lookup_ingredient(ingredient_name)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True)
