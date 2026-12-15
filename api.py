
import os
import time
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})


# =====================================================
# CONFIGURACIÓN GENERAL
# =====================================================

CATEGORY_STYLE_MAP = {
    1: ("pencil-outline", "#38BDF8"),
    2: ("book-outline", "#FF9500"),
    3: ("color-palette-outline", "#F472B6"),
    4: ("document-text-outline", "#60A5FA"),
}


# =====================================================
# CONEXIÓN A MYSQL EN RAILWAY
# =====================================================

def conectar_db():

    variables_necesarias = [
        "MYSQLHOST",
        "MYSQLPORT",
        "MYSQLUSER",
        "MYSQLPASSWORD",
        "MYSQLDATABASE"
    ]

    faltantes = [
        variable for variable in variables_necesarias
        if not os.environ.get(variable)
    ]

    if faltantes:
        raise RuntimeError(
            "Faltan variables de conexión MySQL: "
            + ", ".join(faltantes)
        )

    return mysql.connector.connect(
        host=os.environ["MYSQLHOST"],
        port=int(os.environ["MYSQLPORT"]),
        user=os.environ["MYSQLUSER"],
        password=os.environ["MYSQLPASSWORD"],
        database=os.environ["MYSQLDATABASE"],
        connection_timeout=15
    )


# =====================================================
# RUTA PRINCIPAL
# =====================================================

@app.route("/", methods=["GET"])
def inicio():
    return jsonify({
        "nombre": "Papelería Piolín",
        "mensaje": "API funcionando correctamente",
        "estado": "online",
        "version": "1.0"
    })


# =====================================================
# ALERTAS DE STOCK
# =====================================================

def _actualizar_alerta_stock(cursor, id_producto, nuevo_stock, stock_minimo):
    try:
        if nuevo_stock <= stock_minimo:

            cursor.execute(
                """
                SELECT id_alerta FROM alertas_stock
                WHERE id_producto = %s AND estado = 'pendiente'
                """,
                (id_producto,)
            )

            alerta_existente = cursor.fetchone()

            if not alerta_existente:
                cursor.execute(
                    """
                    INSERT INTO alertas_stock
                        (id_producto, stock_detectado,
                         stock_minimo_detectado, estado)
                    VALUES (%s, %s, %s, 'pendiente')
                    """,
                    (id_producto, nuevo_stock, stock_minimo)
                )
            else:
                cursor.execute(
                    """
                    UPDATE alertas_stock
                    SET stock_detectado = %s,
                        stock_minimo_detectado = %s
                    WHERE id_alerta = %s
                    """,
                    (
                        nuevo_stock,
                        stock_minimo,
                        alerta_existente["id_alerta"]
                    )
                )

        else:
            cursor.execute(
                """
                UPDATE alertas_stock
                SET estado = 'resuelta',
                    stock_detectado = %s,
                    fecha_atencion = NOW()
                WHERE id_producto = %s
                  AND estado = 'pendiente'
                """,
                (nuevo_stock, id_producto)
            )

    except Exception as e:
        print("Nota alertas_stock:", e)


# =====================================================
# USUARIOS
# =====================================================

@app.route("/usuarios", methods=["GET"])
def obtener_usuarios():

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT id_usuario, nombre, correo, rol
        FROM usuarios
        WHERE activo = 1
        """
    )

    usuarios = cursor.fetchall()

    cursor.close()
    conexion.close()

    return jsonify(usuarios)


@app.route("/usuarios", methods=["POST"])
def crear_usuario():

    data = request.json or {}

    nombre = data.get("nombre")
    correo = data.get("correo")
    password = data.get("contraseña_hash", "123")
    rol = data.get("rol", "administrador")

    conexion = conectar_db()
    cursor = conexion.cursor()

    sql = """
        INSERT INTO usuarios
        (nombre, correo, contraseña_hash, rol, activo)
        VALUES (%s, %s, %s, %s, 1)
    """

    cursor.execute(sql, (nombre, correo, password, rol))

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "mensaje": "Usuario creado con éxito"
    })


@app.route("/usuarios/<int:id>", methods=["PUT"])
def actualizar_usuario(id):

    data = request.json or {}

    nombre = data.get("nombre")
    correo = data.get("correo")
    rol = data.get("rol")

    conexion = conectar_db()
    cursor = conexion.cursor()

    sql = """
        UPDATE usuarios
        SET nombre = %s,
            correo = %s,
            rol = %s
        WHERE id_usuario = %s
    """

    cursor.execute(sql, (nombre, correo, rol, id))

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "mensaje": "Usuario actualizado"
    })


@app.route("/usuarios/<int:id>", methods=["DELETE"])
def eliminar_usuario(id):

    conexion = conectar_db()
    cursor = conexion.cursor()

    cursor.execute(
        "DELETE FROM usuarios WHERE id_usuario = %s",
        (id,)
    )

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "mensaje": "Usuario borrado permanentemente"
    })


# =====================================================
# INICIO DE SESIÓN
# =====================================================

@app.route("/login", methods=["POST"])
def login():

    data = request.json or {}

    identificador = (
        data.get("correo")
        or data.get("usuario")
        or ""
    ).strip()

    password = data.get("contraseña_hash")

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    sql = """
        SELECT id_usuario, nombre, correo, rol
        FROM usuarios
        WHERE (correo = %s OR nombre = %s)
          AND contraseña_hash = %s
          AND activo = 1
    """

    # CORRECCIÓN: se envía primero la consulta SQL
    # y después los parámetros correspondientes.
    cursor.execute(
        sql,
        (identificador, identificador, password)
    )

    usuario = cursor.fetchone()

    cursor.close()
    conexion.close()

    if usuario:
        return jsonify({
            "success": True,
            "usuario": usuario
        })

    return jsonify({
        "success": False,
        "mensaje": "Usuario o contraseña incorrectos"
    }), 401


# =====================================================
# RECUPERACIÓN DE CONTRASEÑA
# =====================================================

@app.route("/verificar-correo", methods=["POST"])
def verificar_correo():

    data = request.json or {}
    correo = data.get("correo")

    if not correo:
        return jsonify({
            "existe": False,
            "mensaje": "Correo no proporcionado"
        }), 400

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT id_usuario
        FROM usuarios
        WHERE correo = %s AND activo = 1
        """,
        (correo,)
    )

    usuario = cursor.fetchone()

    cursor.close()
    conexion.close()

    if usuario:
        return jsonify({"existe": True})

    return jsonify({
        "existe": False,
        "mensaje": "El correo no está registrado"
    }), 404


@app.route("/recuperar", methods=["POST"])
def recuperar_contraseña():

    data = request.json or {}

    correo = data.get("correo")
    nueva_password = data.get("nueva_contraseña")

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT id_usuario
        FROM usuarios
        WHERE correo = %s AND activo = 1
        """,
        (correo,)
    )

    usuario = cursor.fetchone()

    if not usuario:
        cursor.close()
        conexion.close()

        return jsonify({
            "success": False,
            "mensaje": "El correo no está registrado en el sistema."
        }), 404

    cursor.execute(
        """
        UPDATE usuarios
        SET contraseña_hash = %s
        WHERE correo = %s
        """,
        (nueva_password, correo)
    )

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "mensaje": "Contraseña actualizada con éxito."
    })


# =====================================================
# CATEGORÍAS
# =====================================================

@app.route("/categorias", methods=["GET", "OPTIONS"])
def obtener_categorias():

    if request.method == "OPTIONS":
        return jsonify({"ok": True}), 200

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT id_categoria, nombre
        FROM categorias
        WHERE activo = 1
        ORDER BY id_categoria ASC
        """
    )

    categorias = cursor.fetchall()

    cursor.close()
    conexion.close()

    return jsonify(categorias)


# =====================================================
# PRODUCTOS
# =====================================================

@app.route("/productos", methods=["GET"])
def obtener_productos():

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT
            p.id_producto AS id,
            p.nombre,
            p.descripcion,
            p.imagen,
            p.precio_venta AS precio,
            p.stock_actual AS stock,
            p.stock_minimo,
            p.id_categoria AS id_categoria,
            COALESCE(c.nombre, 'Otros') AS categoria
        FROM productos p
        LEFT JOIN categorias c
            ON p.id_categoria = c.id_categoria
        WHERE p.activo = 1
        ORDER BY p.id_producto DESC
        """
    )

    productos = cursor.fetchall()

    for p in productos:

        cat_id = int(p.get("id_categoria") or 0)

        icon_name, color_hex = CATEGORY_STYLE_MAP.get(
            cat_id,
            ("cube-outline", "#FF9500")
        )

        p["icon"] = icon_name
        p["color"] = color_hex

        precio_num = (
            float(p["precio"])
            if p["precio"] is not None
            else 0.0
        )

        p["precio_num"] = precio_num
        p["precio"] = f"${precio_num:.2f}"

        p["stock"] = (
            int(p["stock"])
            if p["stock"] is not None
            else 0
        )

        p["stock_minimo"] = (
            int(p["stock_minimo"])
            if p["stock_minimo"] is not None
            else 5
        )

    cursor.close()
    conexion.close()

    return jsonify(productos)


@app.route("/productos", methods=["POST"])
def crear_producto():

    data = request.json or {}

    nombre = (data.get("nombre") or "").strip()
    descripcion = (data.get("descripcion") or "").strip() or None
    imagen = data.get("imagen") or None

    precio = float(data.get("precio") or 0)
    stock = int(data.get("stock") or 0)

    stock_minimo = int(
        data.get("stock_minimo")
        if data.get("stock_minimo") is not None
        else 5
    )

    categoria = int(data.get("categoria") or 1)

    codigo = f"PIO-{int(time.time())}"

    if not nombre:
        return jsonify({
            "success": False,
            "mensaje": "El nombre del producto es obligatorio"
        }), 400

    conexion = conectar_db()
    cursor = conexion.cursor()

    sql = """
        INSERT INTO productos
            (codigo, nombre, descripcion, imagen,
             id_categoria, precio_venta, stock_actual,
             stock_minimo, activo)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 1)
    """

    cursor.execute(
        sql,
        (
            codigo,
            nombre,
            descripcion,
            imagen,
            categoria,
            precio,
            stock,
            stock_minimo
        )
    )

    conexion.commit()

    nuevo_id = cursor.lastrowid

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "id": nuevo_id,
        "mensaje": "Producto registrado con éxito"
    })


@app.route("/productos/<int:id>", methods=["PUT"])
def actualizar_producto(id):

    data = request.json or {}

    nombre = (data.get("nombre") or "").strip()
    descripcion = (data.get("descripcion") or "").strip() or None
    imagen = data.get("imagen") or None

    precio = float(data.get("precio") or 0)
    stock = int(data.get("stock") or 0)

    stock_minimo = int(
        data.get("stock_minimo")
        if data.get("stock_minimo") is not None
        else 5
    )

    categoria = int(data.get("categoria") or 1)

    if not nombre:
        return jsonify({
            "success": False,
            "mensaje": "El nombre del producto es obligatorio"
        }), 400

    conexion = conectar_db()
    cursor = conexion.cursor()

    sql = """
        UPDATE productos
        SET nombre = %s,
            descripcion = %s,
            imagen = %s,
            precio_venta = %s,
            stock_actual = %s,
            stock_minimo = %s,
            id_categoria = %s
        WHERE id_producto = %s
    """

    cursor.execute(
        sql,
        (
            nombre,
            descripcion,
            imagen,
            precio,
            stock,
            stock_minimo,
            categoria,
            id
        )
    )

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "mensaje": "Producto actualizado con éxito"
    })


@app.route("/productos/<int:id>", methods=["DELETE"])
def eliminar_producto(id):

    conexion = conectar_db()
    cursor = conexion.cursor()

    try:

        try:
            cursor.execute(
                "DELETE FROM alertas_stock WHERE id_producto = %s",
                (id,)
            )
        except Exception as e:
            print("Nota al limpiar alertas_stock:", e)

        try:
            cursor.execute(
                """
                DELETE FROM movimientos_inventario
                WHERE id_producto = %s
                """,
                (id,)
            )
        except Exception as e:
            print("Nota al limpiar movimientos_inventario:", e)

        cursor.execute(
            "DELETE FROM productos WHERE id_producto = %s",
            (id,)
        )

        conexion.commit()

        return jsonify({
            "success": True,
            "mensaje": "Producto eliminado permanentemente de la base de datos"
        })

    except Exception as e:

        conexion.rollback()

        return jsonify({
            "success": False,
            "mensaje": f"No se pudo eliminar el producto: {e}"
        }), 400

    finally:
        cursor.close()
        conexion.close()


# =====================================================
# VENTAS
# =====================================================

@app.route("/ventas", methods=["GET", "POST", "OPTIONS"])
def manejar_ventas():

    if request.method == "OPTIONS":
        return jsonify({"ok": True}), 200

    if request.method == "GET":

        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)

        try:

            cursor.execute("SHOW TABLES LIKE 'ventas'")
            existe_tabla = cursor.fetchone() is not None

            if existe_tabla:

                cursor.execute(
                    """
                    SELECT *
                    FROM ventas
                    ORDER BY 1 DESC
                    LIMIT 50
                    """
                )

                ventas = cursor.fetchall()

            else:

                cursor.execute(
                    """
                    SELECT
                        m.id_movimiento AS id_venta,
                        m.id_producto,
                        p.nombre AS producto,
                        m.id_usuario,
                        m.cantidad,
                        COALESCE(p.precio_venta, 0) AS precio_unitario,
                        (m.cantidad * COALESCE(p.precio_venta, 0)) AS total,
                        m.motivo,
                        m.fecha_movimiento AS fecha
                    FROM movimientos_inventario m
                    LEFT JOIN productos p
                        ON m.id_producto = p.id_producto
                    WHERE m.tipo = 'salida'
                      AND m.motivo LIKE 'Venta POS%'
                    ORDER BY m.id_movimiento DESC
                    LIMIT 50
                    """
                )

                ventas = cursor.fetchall()

            return jsonify(ventas)

        finally:
            cursor.close()
            conexion.close()

    # POST /ventas

    data = request.json or {}

    items = data.get("items") or []
    id_usuario = data.get("id_usuario") or 1

    metodo_pago = (
        data.get("metodo_pago") or "Efectivo"
    ).strip()

    total_venta = data.get("total")

    if not items:
        return jsonify({
            "success": False,
            "mensaje": "El carrito está vacío"
        }), 400

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    try:

        total_calculado = 0.0

        for item in items:

            id_producto = (
                item.get("id_producto")
                or item.get("id")
            )

            cantidad = int(item.get("cantidad") or 0)

            if not id_producto or cantidad <= 0:
                continue

            cursor.execute(
                """
                SELECT id_producto, nombre, precio_venta,
                       stock_actual, stock_minimo
                FROM productos
                WHERE id_producto = %s AND activo = 1
                """,
                (id_producto,)
            )

            prod = cursor.fetchone()

            if not prod:

                conexion.rollback()

                return jsonify({
                    "success": False,
                    "mensaje": f"Producto {id_producto} no encontrado"
                }), 404

            stock_actual = int(prod["stock_actual"] or 0)

            stock_minimo = int(
                prod["stock_minimo"]
                if prod["stock_minimo"] is not None
                else 5
            )

            precio_item = float(
                item.get("precio")
                if item.get("precio") is not None
                else (prod["precio_venta"] or 0)
            )

            total_calculado += precio_item * cantidad

            if cantidad > stock_actual:

                conexion.rollback()

                return jsonify({
                    "success": False,
                    "mensaje": (
                        f"Stock insuficiente para {prod['nombre']} "
                        f"(disponible: {stock_actual})"
                    )
                }), 400

            nuevo_stock = stock_actual - cantidad

            cursor.execute(
                """
                UPDATE productos
                SET stock_actual = %s
                WHERE id_producto = %s
                """,
                (nuevo_stock, id_producto)
            )

            try:

                cursor.execute(
                    """
                    INSERT INTO movimientos_inventario
                        (id_producto, id_usuario, tipo, cantidad,
                         stock_anterior, stock_resultante, motivo)
                    VALUES (%s, %s, 'salida', %s, %s, %s, %s)
                    """,
                    (
                        id_producto,
                        id_usuario,
                        cantidad,
                        stock_actual,
                        nuevo_stock,
                        f"Venta POS ({metodo_pago})"
                    )
                )

            except Exception as e:
                print("Nota movimientos_inventario venta:", e)

            _actualizar_alerta_stock(
                cursor,
                id_producto,
                nuevo_stock,
                stock_minimo
            )

        id_venta_creada = None

        total_final = (
            float(total_venta)
            if total_venta is not None
            else total_calculado
        )

        try:

            cursor.execute("SHOW TABLES LIKE 'ventas'")

            if cursor.fetchone():

                cursor.execute("SHOW COLUMNS FROM ventas")

                cols = {
                    c["Field"]
                    for c in cursor.fetchall()
                }

                insert_cols = []
                insert_vals = []

                if "id_usuario" in cols:
                    insert_cols.append("id_usuario")
                    insert_vals.append(id_usuario)

                if "total" in cols:
                    insert_cols.append("total")
                    insert_vals.append(total_final)

                if "metodo_pago" in cols:
                    insert_cols.append("metodo_pago")
                    insert_vals.append(metodo_pago)

                if insert_cols:

                    placeholders = ", ".join(
                        ["%s"] * len(insert_cols)
                    )

                    col_names = ", ".join(insert_cols)

                    cursor.execute(
                        f"""
                        INSERT INTO ventas ({col_names})
                        VALUES ({placeholders})
                        """,
                        tuple(insert_vals)
                    )

                    id_venta_creada = cursor.lastrowid

        except Exception as e:
            print("Nota tabla ventas:", e)

        conexion.commit()

        return jsonify({
            "success": True,
            "id_venta": id_venta_creada,
            "total": total_final,
            "mensaje": "Venta registrada y stock actualizado"
        })

    finally:
        cursor.close()
        conexion.close()


# =====================================================
# MOVIMIENTOS DE INVENTARIO
# =====================================================

@app.route("/movimientos", methods=["POST"])
def registrar_movimiento():

    data = request.json or {}

    id_producto = data.get("id_producto")
    tipo = (data.get("tipo") or "").lower()

    cantidad = int(data.get("cantidad") or 0)
    id_usuario = data.get("id_usuario") or 1

    motivo = (
        data.get("motivo") or ""
    ).strip() or None

    if (
        not id_producto
        or cantidad <= 0
        or tipo not in ("entrada", "salida", "ajuste")
    ):

        return jsonify({
            "success": False,
            "mensaje": "Datos de movimiento inválidos"
        }), 400

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT id_producto, nombre, stock_actual, stock_minimo
        FROM productos
        WHERE id_producto = %s AND activo = 1
        """,
        (id_producto,)
    )

    prod = cursor.fetchone()

    if not prod:

        cursor.close()
        conexion.close()

        return jsonify({
            "success": False,
            "mensaje": "Producto no encontrado"
        }), 404

    stock_actual = int(prod["stock_actual"] or 0)

    stock_minimo = int(
        prod["stock_minimo"]
        if prod["stock_minimo"] is not None
        else 5
    )

    if tipo == "entrada":

        nuevo_stock = stock_actual + cantidad

    elif tipo == "salida":

        if cantidad > stock_actual:

            cursor.close()
            conexion.close()

            return jsonify({
                "success": False,
                "mensaje": (
                    f"Stock insuficiente "
                    f"(disponible: {stock_actual})"
                )
            }), 400

        nuevo_stock = stock_actual - cantidad

    else:

        nuevo_stock = cantidad

    cursor.execute(
        """
        UPDATE productos
        SET stock_actual = %s
        WHERE id_producto = %s
        """,
        (nuevo_stock, id_producto)
    )

    try:

        cursor.execute(
            """
            INSERT INTO movimientos_inventario
                (id_producto, id_usuario, tipo, cantidad,
                 stock_anterior, stock_resultante, motivo)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                id_producto,
                id_usuario,
                tipo,
                cantidad,
                stock_actual,
                nuevo_stock,
                motivo
            )
        )

    except Exception as e:
        print("Nota movimientos_inventario:", e)

    _actualizar_alerta_stock(
        cursor,
        id_producto,
        nuevo_stock,
        stock_minimo
    )

    conexion.commit()

    cursor.close()
    conexion.close()

    return jsonify({
        "success": True,
        "stock_nuevo": nuevo_stock,
        "alerta_activa": nuevo_stock <= stock_minimo,
        "mensaje": f"Movimiento registrado. Nuevo stock: {nuevo_stock}"
    })


@app.route("/movimientos", methods=["GET"])
def obtener_movimientos():

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT
                m.id_movimiento AS id,
                m.id_producto,
                p.nombre AS producto,
                p.precio_venta,
                COALESCE(c.nombre, 'Otros') AS categoria,
                m.tipo AS tipo,
                m.cantidad,
                m.stock_anterior,
                m.stock_resultante AS stock_nuevo,
                m.motivo,
                m.fecha_movimiento AS fecha
            FROM movimientos_inventario m
            LEFT JOIN productos p
                ON m.id_producto = p.id_producto
            LEFT JOIN categorias c
                ON p.id_categoria = c.id_categoria
            ORDER BY m.id_movimiento DESC
            LIMIT 50
            """
        )

        movimientos = cursor.fetchall()

    except Exception as e:

        print("Error al consultar movimientos_inventario:", e)
        movimientos = []

    cursor.close()
    conexion.close()

    return jsonify(movimientos)


# =====================================================
# ALERTAS
# =====================================================

@app.route("/alertas", methods=["GET"])
def obtener_alertas():

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT
            p.id_producto AS id,
            p.nombre,
            p.imagen,
            p.precio_venta AS precio,
            p.stock_actual AS stock,
            p.stock_minimo AS min,
            COALESCE(c.nombre, 'Otros') AS categoria
        FROM productos p
        LEFT JOIN categorias c
            ON p.id_categoria = c.id_categoria
        WHERE p.activo = 1
          AND p.stock_actual <= COALESCE(p.stock_minimo, 5)
        ORDER BY p.stock_actual ASC
        """
    )

    bajos = cursor.fetchall()

    cursor.close()
    conexion.close()

    pendientes = []

    for item in bajos:

        pendientes.append({
            "id": str(item["id"]),
            "nombre": item["nombre"],
            "imagen": item["imagen"],
            "precio": float(item["precio"] or 0),
            "stock": int(item["stock"] or 0),
            "min": int(
                item["min"]
                if item["min"] is not None
                else 5
            ),
            "fecha": "Actualizado",
            "estado": "Pendiente",
            "categoria": str(item["categoria"] or "Otros"),
            "color": "#EF4444",
            "icono": "warning-outline",
            "descripcion": (
                "Stock igual o por debajo "
                "del mínimo configurado."
            )
        })

    return jsonify({
        "pendientes": pendientes,
        "resueltas": []
    })


# =====================================================
# NOTIFICACIONES
# =====================================================

@app.route("/notificaciones", methods=["GET"])
def obtener_notificaciones():

    notificaciones = []

    conexion = conectar_db()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id_producto, nombre,
                   stock_actual, stock_minimo
            FROM productos
            WHERE activo = 1
              AND stock_actual <= COALESCE(stock_minimo, 5)
            ORDER BY stock_actual ASC
            LIMIT 10
            """
        )

        bajos = cursor.fetchall()

        for b in bajos:

            notificaciones.append({
                "id": f"stock-{b['id_producto']}",
                "titulo": f"Stock bajo: {b['nombre']}",
                "mensaje": (
                    f"Quedan {int(b['stock_actual'] or 0)} "
                    f"unidades (mínimo: "
                    f"{int(b['stock_minimo'] if b['stock_minimo'] is not None else 5)})."
                ),
                "tiempo": "Ahora",
                "tipo": "alerta",
                "id_producto": b["id_producto"]
            })

    except Exception as e:
        print("Nota notificaciones stock:", e)

    try:

        cursor.execute(
            """
            SELECT
                m.id_movimiento,
                m.id_producto,
                p.nombre AS producto,
                m.tipo,
                m.cantidad
            FROM movimientos_inventario m
            LEFT JOIN productos p
                ON m.id_producto = p.id_producto
            ORDER BY m.id_movimiento DESC
            LIMIT 10
            """
        )

        movs = cursor.fetchall()

        for m in movs:

            es_entrada = (
                m.get("tipo") or ""
            ).lower() == "entrada"

            notificaciones.append({
                "id": f"mov-{m['id_movimiento']}",
                "titulo": (
                    "Entrada de mercancía"
                    if es_entrada
                    else "Movimiento de salida"
                ),
                "mensaje": (
                    f"{'Ingresaron' if es_entrada else 'Salieron'} "
                    f"{m['cantidad']} unidades de "
                    f"{m['producto'] or 'producto'}."
                ),
                "tiempo": "Reciente",
                "tipo": "movimiento",
                "id_producto": m["id_producto"]
            })

    except Exception as e:
        print("Nota notificaciones movimientos:", e)

    cursor.close()
    conexion.close()

    return jsonify(notificaciones)


# =====================================================
# INICIAR SERVIDOR
# =====================================================

if __name__ == "__main__":

    puerto = int(os.environ.get("PORT", 5000))

    debug_mode = (
        os.environ.get("FLASK_DEBUG", "false").lower()
        == "true"
    )

    app.run(
        host="0.0.0.0",
        port=puerto,
        debug=debug_mode
    )
