from flask import Blueprint, render_template, request, redirect, session, url_for, flash
import mysql.connector
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from functools import wraps

admin_bp = Blueprint('admin', __name__, template_folder='templates')

def get_db_connection():
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="mrit",  # your db password
        database="admission_db"
    )
    return conn

# ---------------- AUTH DECORATOR ----------------
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('logged_in'):
            flash('Please log in first.', 'warning')
            return redirect(url_for('admin.login'))
        return f(*args, **kwargs)
    return decorated_function

# ------------- LOGIN ROUTES --------------------
@admin_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        # Change to secure values in production!
        if username == 'admin' and password == 'admin@123':
            session['logged_in'] = True
            return redirect(url_for('admin.view_applications'))
        else:
            flash('Incorrect username or password', 'danger')
    return render_template('admin/login.html')

@admin_bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('admin.login'))

# ------------- ADMIN VIEWS ---------------------
@admin_bp.route('/applications')
@login_required
def view_applications():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM applications ORDER BY applied_at DESC')
    applications = cursor.fetchall()
    cursor.close()
    conn.close()
    return render_template('admin/applications.html', applications=applications)

@admin_bp.route('/applications/update/<int:app_id>', methods=['POST'])
@login_required
def update_status(app_id):
    new_status = request.form.get('status')
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE applications SET status = %s WHERE id = %s", (new_status, app_id))
    conn.commit()
    # Fetch applicant's email and name
    cursor.execute("SELECT email, name FROM applications WHERE id = %s", (app_id,))
    applicant = cursor.fetchone()
    if applicant:
        email = applicant[0]
        name = applicant[1]
        send_status_email(email, name, new_status)
    cursor.close()
    conn.close()
    return redirect('/admin/applications')

# ------------- EMAIL SENDING -------------------
def send_status_email(to_email, name, status):
    from_email = "nisargalokesh2@gmail.com"
    from_password = "ylfd cbrk cghy vkdd"  # Gmail App password
    subject = "Your Admission Application Status"
    google_form_link = "https://docs.google.com/forms/d/e/1FAIpQLSewa72emKy8eFGubWmcrhmni-WdjYxQqHlPjSVvu05GU2uhLA/viewform?usp=publish-editor"

    if status == "Accepted":
        body = (f"Dear {name},\n\nCongratulations! Your application has been ACCEPTED.\n"
                f"Please complete your admission by filling out this form:\n{google_form_link}\n\nBest regards,\nAdmissions Team")
    elif status == "Rejected":
        body = f"Dear {name},\n\nWe regret to inform you that your application has been REJECTED.\n\nBest regards,\nAdmissions Team"
    else:
        body = f"Dear {name},\n\nYour application status has been updated to {status}.\n\nBest regards,\nAdmissions Team"

    msg = MIMEMultipart()
    msg["From"] = from_email
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(from_email, from_password)
        server.sendmail(from_email, to_email, msg.as_string())
        server.quit()
        print(f"Email sent to {to_email} for status {status}")
    except Exception as e:
        print("Failed to send email:", e)
