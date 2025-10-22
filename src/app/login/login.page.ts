// src/app/login/login.page.ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

// Componentes de Ionic standalone
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonImg
} from '@ionic/angular/standalone';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonImg,
    FormsModule
  ]
})
export class LoginPage {
  email: string = '';
  password: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {}

  // ✅ Lógica del botón "Iniciar Sesión" — CORREGIDO
  async login() {
    if (!this.email || !this.password) {
      this.presentToast('⚠️ Ingresa tu correo y contraseña');
      return;
    }

    try {
      // 🔧 CORRECCIÓN 1: Se elimina el casting "as any" porque el método login() EXISTE en AuthService
      const user = await this.authService.login(this.email, this.password);
      
      // 🔧 CORRECCIÓN 2: Solo redirige si el usuario fue autenticado correctamente
      if (user) {
        this.presentToast('✅ Inicio de sesión exitoso');
        this.router.navigate(['/home']); // ✅ Redirección correcta
      }
    } catch (error: any) {
      console.error('Error al iniciar sesión:', error);
      this.presentToast('❌ Usuario o contraseña incorrectos');
    }
  }

  // ✅ Lógica del botón "Login con Google" — CORREGIDO
  async loginWithGoogle() {
    // 🔧 CORRECCIÓN 3: El método SÍ está implementado en AuthService, así que se usa
    try {
      const user = await this.authService.loginWithGoogle();
      if (user) {
        this.presentToast('✅ Inicio de sesión con Google exitoso');
        this.router.navigate(['/home']);
      }
    } catch (error: any) {
      console.error('Error al iniciar con Google:', error);
      this.presentToast('❌ Error al iniciar sesión con Google');
    }
  }

  // ✅ Lógica del botón "Registrar"
  goToRegister() {
    this.router.navigate(['/register']); // ✅ Redirección directa (sin toast innecesario)
  }

  // ✅ Mostrar mensajes
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color: 'dark'
    });
    await toast.present();
  }
}