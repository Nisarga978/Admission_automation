from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# Add a secret key for session management
app.secret_key = 'a5cff5b60dc3c263146048b0a7d743c99eec6cc571ec8b1da342cafd8d62ee90'  # Change to a secure key in prod

# Database connection (you can use this or your get_db_connection in your blueprint)
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="mrit",  # Replace with your actual DB password
    database="admission_db"
)

# Home/landing page: College info, programs, virtual admissions info, etc.
@app.route('/')
def home():
    return render_template('home.html')

# Example of a route to display the application form (for virtual admission)
@app.route('/applyform')
def apply_form():
    return render_template('apply.html')


@app.route('/apply', methods=['POST'])
def apply():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    marks = data.get('marks')
    selected_course = data.get('selected_course')
    file_link = data.get('file_link')
    cursor = db.cursor()
    sql = """
        INSERT INTO applications (name, email, phone, marks, selected_course, file_link)
        VALUES (%s, %s, %s, %s, %s, %s)
    """
    values = (name, email, phone, marks, selected_course, file_link)
    try:
        cursor.execute(sql, values)
        db.commit()
        return jsonify({"message": "Application submitted successfully"})
    except Exception as e:
        db.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# Register the admin blueprint here
from admin.routes import admin_bp
app.register_blueprint(admin_bp, url_prefix='/admin')

if __name__ == "__main__":
    app.run(debug=True)
