import mongoose from 'mongoose';

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log('Conectado a MongoDB Atlas correctamente');
    } catch (error) {
        console.error('Error al conectar con MongoDB Atlas:', error.message);
        process.exit(1);
    }
};

export default conectarDB;