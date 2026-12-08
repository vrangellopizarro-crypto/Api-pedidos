import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonFooter, IonButton, IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-botones',
  templateUrl: './botones.page.html',
  styleUrls: ['./botones.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonFooter, IonButton, IonIcon]
})
export class BotonesPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  fun_saludar(){
    //alert("Hola Mundo");
    console.log("Hola Mundo");
  }
}//fin clase
