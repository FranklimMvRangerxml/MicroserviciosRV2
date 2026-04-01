
import bcrypt from 'bcryptjs'
import prisma from '../../database/prisma.js'

class InstitucionService {
    // Crear nueva institución
    async crearInstitucion(data) {
        try {
            const { email, password, nombre_institucion, nit, direccion, telefono, pais, suscripcion } = data

            // Verificar si ya existe el email o nit
            const existe = await prisma.institucion.findFirst({
                where: {
                    OR: [
                        { email },
                        { nit: nit || undefined }
                    ]
                }
            })

            if (existe) {
                throw new Error('El email o NIT ya está registrado')
            }

            // Hash de la contraseña
            const password_hash = await bcrypt.hash(password, 10)

            // Crear institución
            const institucion = await prisma.institucion.create({
                data: {
                    email,
                    password_hash,
                    nombre_institucion,
                    nit,
                    direccion,
                    telefono,
                    pais,
                    suscripcion,
                    activo: {
                        connect: { valor: 'activo' }
                    }
                },
                include: {
                    activo: true
                }
            })

            // No devolver el password hash
            const { password_hash: _, ...institucionSinPassword } = institucion
            return institucionSinPassword

        } catch (error) {
            throw new Error(`Error al crear institución: ${error.message}`)
        }
    }

    // Obtener todas las instituciones
    async obtenerInstituciones() {
        try {
            const instituciones = await prisma.institucion.findMany({
                include: {
                    activo: true
                },
                orderBy: {
                    fecha_registro: 'desc'
                }
            })

            // Eliminar password_hash de cada resultado
            return instituciones.map(({ password_hash, ...rest }) => rest)
        } catch (error) {
            throw new Error(`Error al obtener instituciones: ${error.message}`)
        }
    }

    // Obtener institución por ID
    async obtenerInstitucionPorId(id) {
        try {
            const institucion = await prisma.institucion.findUnique({
                where: { id: parseInt(id) },
                include: {
                    activo: true
                }
            })

            if (!institucion) {
                throw new Error('Institución no encontrada')
            }

            const { password_hash, ...institucionSinPassword } = institucion
            return institucionSinPassword
        } catch (error) {
            throw new Error(`Error al obtener institución: ${error.message}`)
        }
    }

    // Actualizar institución
    async actualizarInstitucion(id, data) {
        try {
            const { password, ...restData } = data

            // Preparar datos para actualizar
            const updateData = { ...restData }

            // Si se incluye nueva contraseña, hashearla
            if (password) {
                updateData.password_hash = await bcrypt.hash(password, 10)
            }

            // Si se incluye estado activo
            if (data.activo) {
                updateData.activo = {
                    connect: { valor: data.activo }
                }
            }

            const institucion = await prisma.institucion.update({
                where: { id: parseInt(id) },
                data: updateData,
                include: {
                    activo: true
                }
            })

            const { password_hash, ...institucionSinPassword } = institucion
            return institucionSinPassword
        } catch (error) {
            throw new Error(`Error al actualizar institución: ${error.message}`)
        }
    }

    // Cambiar estado (activar/desactivar)
    async cambiarEstado(id, estado) {
        try {
            const institucion = await prisma.institucion.update({
                where: { id: parseInt(id) },
                data: {
                    activo: {
                        connect: { valor: estado }
                    }
                },
                include: {
                    activo: true
                }
            })

            const { password_hash, ...institucionSinPassword } = institucion
            return institucionSinPassword
        } catch (error) {
            throw new Error(`Error al cambiar estado: ${error.message}`)
        }
    }

    // Eliminar institución
    async eliminarInstitucion(id) {
        try {
            await prisma.institucion.delete({
                where: { id: parseInt(id) }
            })
            return { mensaje: 'Institución eliminada correctamente' }
        } catch (error) {
            throw new Error(`Error al eliminar institución: ${error.message}`)
        }
    }

    // Login de institución
    async login(email, password) {
        try {
            const institucion = await prisma.institucion.findUnique({
                where: { email },
                include: {
                    activo: true
                }
            })

            if (!institucion) {
                throw new Error('Credenciales inválidas')
            }

            if (institucion.activo.valor === 'inactive') {
                throw new Error('Institución inactiva')
            }

            const passwordValida = await bcrypt.compare(password, institucion.password_hash)

            if (!passwordValida) {
                throw new Error('Credenciales inválidas')
            }

            const { password_hash, ...institucionSinPassword } = institucion
            return institucionSinPassword
        } catch (error) {
            throw new Error(`Error al iniciar sesión: ${error.message}`)
        }
    }
}

export default new InstitucionService()