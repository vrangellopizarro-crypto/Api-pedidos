import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle, IonLabel, IonItem, IonSegment, IonSegmentButton, IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-card',
  templateUrl: './card.page.html',
  styleUrls: ['./card.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle, IonLabel, IonItem, IonSegment, IonSegmentButton, IonIcon]
})
export class CardPage implements OnInit {

  mercaderia: {
    foto: string,
    titulo: string,
    subtitulo: string,
    talla: number,
    precio: number
  }[] = [
      {
        foto: "/assets/img/foto1.jpg",
        titulo: "Zapato Deportivo Negro ",
        subtitulo: "Oferta 50%",
        talla: 42,
        precio: 120
      },
      {
        foto: "/assets/img/foto2.jpg",
        titulo: "Zapato Deportivo Azul",
        subtitulo: "Oferta 30%",
        talla: 39,
        precio: 90
      },
       {
        foto: "/assets/img/foto3.jpg",
        titulo: "Zapato Azul",
        subtitulo: "Oferta 10%",
        talla: 38,
        precio: 70
      },
         {
        foto: "/assets/img/foto4.jpg",
        titulo: "Zapato Deportivo Blanco",
        subtitulo: "Oferta 30%",
        talla: 42,
        precio: 75
      }
    ];
  constructor() { }

  ngOnInit() {
  }

  procesar(texto:any){
  console.log(texto)
  }
  

}
