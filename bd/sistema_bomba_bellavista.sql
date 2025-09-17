
-- Base de Datos: sistema_bomba_bellavista

CREATE DATABASE IF NOT EXISTS sistema_bomba_bellavista;
USE sistema_bomba_bellavista;

-- Tabla de Usuarios
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    correo VARCHAR(150) UNIQUE,
    contraseña VARCHAR(255),
    rol ENUM('admin','tecnico','residente'),
    estado BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Registro de Sesiones
CREATE TABLE sesiones (
    id_sesion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_usuario VARCHAR(50),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

-- Estado de la Bomba
CREATE TABLE estado_bomba (
    id_estado INT AUTO_INCREMENT PRIMARY KEY,
    estado ENUM('Encendida', 'Apagada'),
    nivel_agua DECIMAL(5,2),
    presion DECIMAL(5,2),
    consumo_energia DECIMAL(6,2),
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Configuración Automática
CREATE TABLE config_auto (
    id_config INT AUTO_INCREMENT PRIMARY KEY,
    nivel_minimo DECIMAL(4,2),
    nivel_maximo DECIMAL(4,2),
    modo_automatico BOOLEAN DEFAULT TRUE,
    notificar_fallas BOOLEAN DEFAULT FALSE,
    correo_destino VARCHAR(150)
);

-- Horarios de Operación
CREATE TABLE horarios_operacion (
    id_horario INT AUTO_INCREMENT PRIMARY KEY,
    dia_semana VARCHAR(20),
    hora_inicio TIME,
    hora_fin TIME
);

-- Eventos del Sistema
CREATE TABLE eventos (
    id_evento INT AUTO_INCREMENT PRIMARY KEY,
    tipo_evento VARCHAR(100),
    descripcion TEXT,
    generado_por INT,
    fecha_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generado_por) REFERENCES usuarios(id_usuario)
);

-- Notificaciones
CREATE TABLE notificaciones (
    id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
    mensaje TEXT,
    tipo ENUM('correo','sms','sistema'),
    enviado_a VARCHAR(150),
    estado_envio ENUM('enviado','fallido'),
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Historial y Reportes
CREATE TABLE reportes (
    id_reporte INT AUTO_INCREMENT PRIMARY KEY,
    tipo_reporte VARCHAR(100),
    datos TEXT,
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mantenimientos
CREATE TABLE mantenimientos (
    id_mantenimiento INT AUTO_INCREMENT PRIMARY KEY,
    realizado_por INT,
    fecha_realizacion DATE,
    descripcion TEXT,
    observaciones TEXT,
    proximo_mantenimiento DATE,
    FOREIGN KEY (realizado_por) REFERENCES usuarios(id_usuario)
);
