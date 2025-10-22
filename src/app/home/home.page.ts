// src/app/home/home.page.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonInput,
  IonButtons,
  IonMenuButton
} from '@ionic/angular/standalone';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { trash, create, logOut } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonButtons,
    IonMenuButton
  ]
})
export class HomePage implements OnInit {
  // Formulario para crear/editar
  newStudent = {
    name: '',
    email: '', // Usaremos email como "Dirección"
    phone: ''  // Usaremos phone como "Años"
  };

  students: any[] = [];
  editingId: string | null = null;

  // ✅ Nueva propiedad para controlar la visibilidad del formulario
  showForm = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {
    addIcons({ trash, create, logOut });
  }

  async ngOnInit() {
    await this.loadStudents();
  }

  async loadStudents() {
    try {
      this.students = await this.authService.getStudents();
    } catch (error: any) {
      console.error('Error al cargar estudiantes:', error);
      this.presentToast('❌ Error al cargar estudiantes');
    }
  }

  async saveStudent() {
    if (!this.newStudent.name) {
      this.presentToast('⚠️ El nombre es obligatorio');
      return;
    }

    try {
      if (this.editingId) {
        await this.authService.updateStudent(this.editingId, this.newStudent);
        this.presentToast('✅ Estudiante actualizado');
        this.editingId = null;
      } else {
        await this.authService.createStudent(this.newStudent);
        this.presentToast('✅ Estudiante creado');
      }
      this.resetForm();
      await this.loadStudents();
    } catch (error: any) {
      console.error('Error al guardar estudiante:', error);
      this.presentToast('❌ Error al guardar');
    }
  }

  editStudent(student: any) {
    this.newStudent = { ...student };
    this.editingId = student.id;
    this.showForm = true; // ✅ Mostrar el formulario al editar
  }

  async deleteStudent(id: string) {
    try {
      await this.authService.deleteStudent(id);
      this.presentToast('✅ Estudiante eliminado');
      await this.loadStudents();
    } catch (error: any) {
      console.error('Error al eliminar:', error);
      this.presentToast('❌ No se pudo eliminar');
    }
  }

  // ✅ Mostrar el formulario para crear un nuevo registro
  showCreateForm() {
    this.resetForm();
    this.showForm = true; // ✅ Mostrar el formulario
  }

  // ✅ Limpiar formulario
  resetForm() {
    this.newStudent = { name: '', email: '', phone: '' };
    this.editingId = null;
    this.showForm = false; // ✅ Ocultar el formulario
  }

  async logout() {
    try {
      await this.authService.logout();
      this.presentToast('✅ Sesión cerrada');
    } catch (error: any) {
      console.error('Error al cerrar sesión:', error);
      this.presentToast('❌ Error al cerrar sesión');
    }
  }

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