from flask import Flask, request, jsonify, render_template # Added render_template
from sql_connection import get_sql_connection
import mysql.connector
import json

import product_dao
import orders_dao
import uom_dao

# --- START: Flask Configuration Update ---
# Assuming server.py is in 'backend/' and the HTML/static folders are at the project root:
# 1. template_folder='../' tells Flask to look in the parent directory for HTML files (like index.html).
# 2. static_folder='../static' tells Flask where to find the static folder (which contains js/ and css/).
app = Flask(__name__, 
            template_folder='../',
            static_folder='../static') 
# --- END: Flask Configuration Update ---

connection = get_sql_connection()

# --- START: Frontend Routes ---
@app.route('/')
def home():
    # Serves index.html from the project root (parent directory)
    return render_template('index.html')

@app.route('/manage-product.html')
def manage_product_page():
    # Serves manage-product.html from the project root (parent directory)
    return render_template('manage-product.html')
# --- END: Frontend Routes ---

@app.route('/getUOM', methods=['GET'])
def get_uom():
    response = uom_dao.get_uoms(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/getProducts', methods=['GET'])
def get_products():
    response = product_dao.get_all_products(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/insertProduct', methods=['POST'])
def insert_product():
    request_payload = json.loads(request.form['data'])
    product_id = product_dao.insert_new_product(connection, request_payload)
    response = jsonify({
        'product_id': product_id
    })
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/getAllOrders', methods=['GET'])
def get_all_orders():
    response = orders_dao.get_all_orders(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/insertOrder', methods=['POST'])
def insert_order():
    request_payload = json.loads(request.form['data'])
    order_id = orders_dao.insert_order(connection, request_payload)
    response = jsonify({
        'order_id': order_id
    })
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/deleteProduct', methods=['POST'])
def delete_product():
    return_id = product_dao.delete_product(connection, request.form['product_id'])
    response = jsonify({
        'product_id': return_id
    })
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

if __name__ == "__main__":
    print("Starting Python Flask Server For Grocery Store Management System")
    # Added debug=True for easier development/troubleshooting
    app.run(port=5000, debug=True)