// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';

// 🔐 Módulos de autenticación de Firebase
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';

// 🗃️ Módulos de Firestore para el CRUD (necesarios para la guía GFPI-F-135)
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';

// 🌍 Configuración de Firebase (de environment.ts)
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // 🔧 Inicialización de Firebase y servicios
  private app = initializeApp(environment.firebaseConfig);
  private auth = getAuth(this.app);
  private firestore = getFirestore(this.app); // ✅ Servicio de Firestore para operaciones CRUD
  private provider = new GoogleAuthProvider();

  constructor(private router: Router) {}

  // ✅ Registro con correo, contraseña y nombre (autenticación + perfil)
  async register(email: string, password: string, name: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      const user = userCredential.user;
      console.log('Usuario registrado:', user);

      // Actualiza el displayName en el perfil de Firebase Auth
      if (user) {
        await updateProfile(user, { displayName: name });
      }

      return user;
    } catch (error: any) {
      console.error('Error en registro:', error.message);
      throw error;
    }
  }

  // ✅ Inicio de sesión con correo y contraseña
  async login(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      const user = userCredential.user;
      console.log('Inicio de sesión exitoso:', user);
      return user;
    } catch (error: any) {
      console.error('Error en login:', error.message);
      throw error;
    }
  }

  // ✅ Inicio de sesión con Google (OAuth)
  async loginWithGoogle() {
    try {
      const result = await signInWithPopup(this.auth, this.provider);
      const user = result.user;
      console.log('Login con Google exitoso:', user);
      return user;
    } catch (error: any) {
      console.error('Error al iniciar con Google:', error.message);
      throw error;
    }
  }

  // ✅ Cerrar sesión y redirigir al login
  async logout() {
    try {
      await signOut(this.auth);
      console.log('Sesión cerrada');
      this.router.navigate(['/login']);
    } catch (error: any) {
      console.error('Error al cerrar sesión:', error.message);
      throw error;
    }
  }

  // ✅ Obtener el usuario actualmente autenticado
  getCurrentUser() {
    return this.auth.currentUser;
  }

  // ┌──────────────────────────────────────────────┐
  // │ 🔁 OPERACIONES CRUD PARA LA COLECCIÓN "students"
  // │ (Requerido en la Guía GFPI-F-135 - Fase Ejecución)
  // └──────────────────────────────────────────────┘

  // ✅ CREAR: Agrega un nuevo estudiante a Firestore
  async createStudent(student: { name: string; email: string; phone?: string }) {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Usuario no autenticado');

    const studentData = {
      name: student.name,
      email: student.email,
      phone: student.phone || '',
      userId: user.uid,           // 🔗 Vincula el registro al usuario
      createdAt: new Date()       // 🕒 Registro de fecha
    };

    const docRef = await addDoc(collection(this.firestore, 'students'), studentData);
    return docRef.id; // Devuelve el ID del documento creado
  }

  // ✅ LEER: Obtiene todos los estudiantes del usuario actual
  async getStudents() {
    const user = this.getCurrentUser();
    if (!user) return [];

    // 🔍 Filtra solo los documentos donde userId coincide con el UID del usuario
    const q = query(collection(this.firestore, 'students'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);

    // 🔄 Convierte los documentos de Firestore a un array de objetos con ID
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // ✅ ACTUALIZAR: Modifica los datos de un estudiante por su ID
  async updateStudent(id: string, data: any) {
    const studentRef = doc(this.firestore, 'students', id);
    await updateDoc(studentRef, data);
  }

  // ✅ ELIMINAR: Borra un estudiante de Firestore por su ID
  async deleteStudent(id: string) {
    const studentRef = doc(this.firestore, 'students', id);
    await deleteDoc(studentRef);
  }
}