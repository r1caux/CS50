from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")

@app.route("/greet", methods=["POST"]) # changed method in index.html to "post" (which doesn't show the key=value in the url). methods=[] is needed bc route only supports get method
def greet():
    name = request.form.get("name", "world")
    return render_template("greet.html", name=name)

# @app.route("/greet")
# def greet():
#     name = request.args.get("name", "world")
#     return render_template("greet.html", name=name)
