import time
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

def conectar_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="papeleria_piolin"
    )

# 1. OBTENER TODOS LOS USUARIOS (GET)
@app.route('/usuarios', methods=['GET'])
def obtener_usuarios():
    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    cursor.execute("SELECT id_usuario, nombre, correo, rol FROM usuarios WHERE activo = 1")
    usuarios = cursor.fetchall()
    cursor.close()
    conexion.close()
    return jsonify(usuarios)

# 2. CREAR UN USUARIO NUEVO / REGISTRO (POST)
@app.route('/usuarios', methods=['POST'])
def crear_usuario():
    data = request.json or {}
    nombre = data.get('nombre')
    correo = data.get('correo')
    password = data.get('contraseña_hash', '123')
    rol = data.get('rol', 'empleado')

    conexion = conectar_db()
    cursor = conexion.cursor()
    sql = "INSERT INTO usuarios (nombre, correo, contraseña_hash, rol, activo) VALUES (%s, %s, %s, %s, 1)"
    cursor.execute(sql, (nombre, correo, password, rol))
    conexion.commit()
    cursor.close()
    conexion.close()
    return jsonify({"success": True, "mensaje": "Usuario creado con éxito"})

# 3. ACTUALIZAR UN USUARIO EXISTENTE (PUT)
@app.route('/usuarios/<int:id>', methods=['PUT'])
def actualizar_usuario(id):
    data = request.json or {}
    nombre = data.get('nombre')
    correo = data.get('correo')
    rol = data.get('rol')

    conexion = conectar_db()
    cursor = conexion.cursor()
    sql = "UPDATE usuarios SET nombre = %s, correo = %s, rol = %s WHERE id_usuario = %s"
    cursor.execute(sql, (nombre, correo, rol, id))
    conexion.commit()
    cursor.close()
    conexion.close()
    return jsonify({"success": True, "mensaje": "Usuario actualizado"})

# 4. ELIMINAR UN USUARIO PERMANENTE DE LA BASE DE DATOS (DELETE)
@app.route('/usuarios/<int:id>', methods=['DELETE'])
def eliminar_usuario(id):
    conexion = conectar_db()
    cursor = conexion.cursor()
    sql = "DELETE FROM usuarios WHERE id_usuario = %s"
    cursor.execute(sql, (id,))
    conexion.commit()
    cursor.close()
    conexion.close()
    return jsonify({"success": True, "mensaje": "Usuario borrado permanentemente"})

# 5. INICIAR SESIÓN (POST /login) - Acepta correo o nombre de usuario
@app.route('/login', methods=['POST'])
def login():
    data = request.json or {}
    identificador = data.get('correo') or data.get('usuario')
    password = data.get('contraseña_hash')

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    sql = """
        SELECT id_usuario, nombre, correo, rol
        FROM usuarios
        WHERE (correo = %s OR nombre = %s)
          AND contraseña_hash = %s
          AND activo = 1
    """
    cursor.execute(sql, (identificador, identificador, password))
    usuario = cursor.fetchone()
    cursor.close()
    conexion.close()

    if usuario:
        return jsonify({"success": True, "usuario": usuario})
    else:
        return jsonify({"success": False, "mensaje": "Usuario o contraseña incorrectos"}), 401

# 6. RECUPERAR / ACTUALIZAR CONTRASEÑA (POST /recuperar)
@app.route('/recuperar', methods=['POST'])
def recuperar_contraseña():
    data = request.json or {}
    correo = data.get('correo')
    nueva_password = data.get('nueva_contraseña')

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    
    cursor.execute("SELECT id_usuario FROM usuarios WHERE correo = %s AND activo = 1", (correo,))
    usuario = cursor.fetchone()

    if not usuario:
        cursor.close()
        conexion.close()
        return jsonify({"success": False, "mensaje": "El correo no está registrado en el sistema."}), 404

    cursor.execute("UPDATE usuarios SET contraseña_hash = %s WHERE correo = %s", (nueva_password, correo))
    conexion.commit()
    cursor.close()
    conexion.close()

    return jsonify({"success": True, "mensaje": "Contraseña actualizada con éxito."})

# 7. OBTENER TODOS LOS PRODUCTOS (GET /productos)
@app.route('/productos', methods=['GET'])
def obtener_productos():
    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    cursor.execute("""
        SELECT
            id_producto AS id,
            codigo,
            nombre,
            descripcion,
            imagen,
            precio_venta AS precio,
            stock_actual AS stock,
            stock_minimo,
            id_categoria AS categoria
        FROM productos
        WHERE activo = 1
        ORDER BY id_producto DESC
    """)
    productos = cursor.fetchall()
    
    for p in productos:
        p['icon'] = 'cube-outline'
        p['color'] = '#3B82F6'
        precio_num = float(p['precio']) if p['precio'] is not None else 0.0
        p['precio'] = f"${precio_num:.2f}"
        p['stock'] = int(p['stock']) if p['stock'] is not None else 0
        p['stock_minimo'] = int(p['stock_minimo']) if p['stock_minimo'] is not None else 5
        
    cursor.close()
    conexion.close()
    return jsonify(productos)

# 8. CREAR UN PRODUCTO NUEVO (POST /productos)
@app.route('/productos', methods=['POST'])
def crear_producto():
    data = request.json or {}
    nombre = (data.get('nombre') or '').strip()
    descripcion = (data.get('descripcion') or '').strip() or None
    imagen = data.get('imagen') or None
    precio = float(data.get('precio') or 0)
    stock = int(data.get('stock') or 0)
    stock_minimo = int(data.get('stock_minimo') if data.get('stock_minimo') is not None else 5)
    categoria = int(data.get('categoria') or 1)
    codigo = (data.get('codigo') or '').strip() or f"PIO-{int(time.time())}"

    if not nombre:
        return jsonify({"success": False, "mensaje": "El nombre del producto es obligatorio"}), 400

    conexion = conectar_db()
    cursor = conexion.cursor()
    sql = """
        INSERT INTO productos
            (codigo, nombre, descripcion, imagen, id_categoria, precio_venta, stock_actual, stock_minimo, activo)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 1)
    """
    cursor.execute(sql, (codigo, nombre, descripcion, imagen, categoria, precio, stock, stock_minimo))
    conexion.commit()
    nuevo_id = cursor.lastrowid
    cursor.close()
    conexion.close()
    return jsonify({"success": True, "id": nuevo_id, "mensaje": "Producto registrado con éxito"})

# 9. ACTUALIZAR UN PRODUCTO EXISTENTE (PUT /productos/<int:id>)
@app.route('/productos/<int:id>', methods=['PUT'])
def actualizar_producto(id):
    data = request.json or {}
    nombre = (data.get('nombre') or '').strip()
    descripcion = (data.get('descripcion') or '').strip() or None
    imagen = data.get('imagen') or None
    precio = float(data.get('precio') or 0)
    stock = int(data.get('stock') or 0)
    stock_minimo = int(data.get('stock_minimo') if data.get('stock_minimo') is not None else 5)
    categoria = int(data.get('categoria') or 1)

    if not nombre:
        return jsonify({"success": False, "mensaje": "El nombre del producto es obligatorio"}), 400

    conexion = conectar_db()
    cursor = conexion.cursor()
    sql = """
        UPDATE productos
        SET nombre = %s, descripcion = %s, imagen = %s, precio_venta = %s, stock_actual = %s, stock_minimo = %s, id_categoria = %s
        WHERE id_producto = %s
    """
    cursor.execute(sql, (nombre, descripcion, imagen, precio, stock, stock_minimo, categoria, id))
    conexion.commit()
    cursor.close()
    conexion.close()
    return jsonify({"success": True, "mensaje": "Producto actualizado con éxito"})

# 10. REGISTRAR MOVIMIENTO (ENTRADA / SALIDA) Y ACTUALIZAR STOCK + ALERTAS
@app.route('/movimientos', methods=['POST'])
def registrar_movimiento():
    data = request.json or {}
    id_producto = data.get('id_producto')
    tipo = (data.get('tipo') or '').lower()  # 'entrada' o 'salida'
    cantidad = int(data.get('cantidad') or 0)
    id_usuario = data.get('id_usuario') or 1
    motivo = (data.get('motivo') or '').strip() or None

    if not id_producto or cantidad <= 0 or tipo not in ('entrada', 'salida'):
        return jsonify({"success": False, "mensaje": "Datos de movimiento inválidos"}), 400

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute("""
        SELECT id_producto, nombre, stock_actual, stock_minimo
        FROM productos
        WHERE id_producto = %s AND activo = 1
    """, (id_producto,))
    prod = cursor.fetchone()

    if not prod:
        cursor.close()
        conexion.close()
        return jsonify({"success": False, "mensaje": "Producto no encontrado"}), 404

    stock_actual = int(prod['stock_actual'] or 0)
    stock_minimo = int(prod['stock_minimo'] if prod['stock_minimo'] is not None else 5)

    if tipo == 'entrada':
        nuevo_stock = stock_actual + cantidad
    else:
        if cantidad > stock_actual:
            cursor.close()
            conexion.close()
            return jsonify({"success": False, "mensaje": f"Stock insuficiente (disponible: {stock_actual})"}), 400
        nuevo_stock = stock_actual - cantidad

    cursor.execute("""
        UPDATE productos
        SET stock_actual = %s
        WHERE id_producto = %s
    """, (nuevo_stock, id_producto))

    try:
        cursor.execute("""
            INSERT INTO movimientos_inventario
                (id_producto, id_usuario, tipo_movimiento, cantidad, stock_anterior, stock_nuevo, motivo)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (id_producto, id_usuario, tipo, cantidad, stock_actual, nuevo_stock, motivo))
    except Exception as e:
        print("Nota movimientos_inventario:", e)

    try:
        if nuevo_stock <= stock_minimo:
            cursor.execute("""
                SELECT id_alerta FROM alertas_stock
                WHERE id_producto = %s AND estado = 'pendiente'
            """, (id_producto,))
            alerta_existente = cursor.fetchone()
            if not alerta_existente:
                cursor.execute("""
                    INSERT INTO alertas_stock
                        (id_producto, stock_actual, stock_minimo, estado, observacion)
                    VALUES (%s, %s, %s, 'pendiente', %s)
                """, (
                    id_producto,
                    nuevo_stock,
                    stock_minimo,
                    f"Stock en {nuevo_stock} (mínimo: {stock_minimo})"
                ))
            else:
                cursor.execute("""
                    UPDATE alertas_stock
                    SET stock_actual = %s, stock_minimo = %s
                    WHERE id_alerta = %s
                """, (nuevo_stock, stock_minimo, alerta_existente['id_alerta']))
        else:
            cursor.execute("""
                UPDATE alertas_stock
                SET estado = 'resuelta', stock_actual = %s
                WHERE id_producto = %s AND estado = 'pendiente'
            """, (nuevo_stock, id_producto))
    except Exception as e:
        print("Nota alertas_stock:", e)

    conexion.commit()
    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "stock_nuevo": nuevo_stock,
        "alerta_activa": nuevo_stock <= stock_minimo,
        "mensaje": f"Movimiento registrado. Nuevo stock: {nuevo_stock}"
    })

# 11. OBTENER ALERTAS
@app.route('/alertas', methods=['GET'])
def obtener_alertas():
    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    cursor.execute("""
        SELECT
            id_producto AS id,
            nombre,
            stock_actual AS stock,
            stock_minimo AS min,
            id_categoria AS categoria
        FROM productos
        WHERE activo = 1 AND stock_actual <= COALESCE(stock_minimo, 5)
    """)
    bajos = cursor.fetchall()
    cursor.close()
    conexion.close()

    pendientes = []
    for item in bajos:
        pendientes.append({
            "id": str(item["id"]),
            "nombre": item["nombre"],
            "stock": int(item["stock"] or 0),
            "min": int(item["min"] if item["min"] is not None else 5),
            "fecha": "Actualizado",
            "estado": "Pendiente",
            "categoria": str(item["categoria"] or "Otros"),
            "color": "#EF4444",
            "icono": "warning-outline",
            "descripcion": "Stock igual o por debajo del mínimo configurado."
        })

    return jsonify({"pendientes": pendientes, "resueltas": []})

# 12. OBTENER HISTORIAL DE MOVIMIENTOS (GET /movimientos)
@app.route('/movimientos', methods=['GET'])
def obtener_movimientos():
    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT
                m.id_movimiento AS id,
                m.id_producto,
                p.nombre AS producto,
                p.precio_venta,
                p.id_categoria AS categoria,
                m.tipo_movimiento AS tipo,
                m.cantidad,
                m.stock_anterior,
                m.stock_nuevo,
                m.motivo,
                m.fecha_movimiento AS fecha
            FROM movimientos_inventario m
            LEFT JOIN productos p ON m.id_producto = p.id_producto
            ORDER BY m.id_movimiento DESC
            LIMIT 50
        """)
        movimientos = cursor.fetchall()
    except Exception as e:
        print("Error al consultar movimientos_inventario:", e)
        movimientos = []

    cursor.close()
    conexion.close()
    return jsonify(movimientos)

# 13. OBTENER NOTIFICACIONES RECIENTES (GET /notificaciones)
@app.route('/notificaciones', methods=['GET'])
def obtener_notificaciones():
    notificaciones = []
    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT id_producto, nombre, stock_actual, stock_minimo
            FROM productos
            WHERE activo = 1 AND stock_actual <= COALESCE(stock_minimo, 5)
            ORDER BY stock_actual ASC
            LIMIT 10
        """)
        bajos = cursor.fetchall()
        for b in bajos:
            notificaciones.append({
                "id": f"stock-{b['id_producto']}",
                "titulo": f"Stock bajo: {b['nombre']}",
                "mensaje": f"Quedan {int(b['stock_actual'] or 0)} unidades (mínimo: {int(b['stock_minimo'] if b['stock_minimo'] is not None else 5)}).",
                "tiempo": "Ahora",
                "tipo": "alerta",
                "id_producto": b["id_producto"],
            })
    except Exception as e:
        print("Nota notificaciones stock:", e)

    try:
        cursor.execute("""
            SELECT m.id_movimiento, m.id_producto, p.nombre AS producto, m.tipo_movimiento, m.cantidad
            FROM movimientos_inventario m
            LEFT JOIN productos p ON m.id_producto = p.id_producto
            ORDER BY m.id_movimiento DESC
            LIMIT 10
        """)
        movs = cursor.fetchall()
        for m in movs:
            es_entrada = (m.get("tipo_movimiento") or "").lower() == "entrada"
            notificaciones.append({
                "id": f"mov-{m['id_movimiento']}",
                "titulo": "Entrada de mercancía" if es_entrada else "Movimiento de salida",
                "mensaje": f"{'Ingresaron' if es_entrada else 'Salieron'} {m['cantidad']} unidades de {m['producto'] or 'producto'}.",
                "tiempo": "Reciente",
                "tipo": "movimiento",
                "id_producto": m["id_producto"],
            })
    except Exception as e:
        print("Nota notificaciones movimientos:", e)

    try:
        cursor.execute("""
            SELECT id_usuario, nombre
            FROM usuarios
            WHERE activo = 1
            ORDER BY id_usuario DESC
            LIMIT 5
        """)
        users = cursor.fetchall()
        for u in users:
            notificaciones.append({
                "id": f"usr-{u['id_usuario']}",
                "titulo": "Nuevo usuario",
                "mensaje": f"{u['nombre']} está activo en el sistema.",
                "tiempo": "Sistema",
                "tipo": "usuario",
            })
    except Exception as e:
        print("Nota notificaciones usuarios:", e)

    cursor.close()
    conexion.close()
    return jsonify(notificaciones)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)