# run.py: Entry point for running the DiveScape Flask app
from app import create_app
app = create_app()

# Run the Flask development server if executed directly
if __name__ == '__main__':
    app.run(debug=True)
