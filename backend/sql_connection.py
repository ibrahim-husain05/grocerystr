import mysql.connector
__cnx=None
def get_sql_connection():
        global __cnx
        if __cnx is None:
                
          __cnx = mysql.connector.connect(user='root', password='ibr@123',
                                host='127.0.0.1',
                                database='gsgrocerystore')
        return __cnx
