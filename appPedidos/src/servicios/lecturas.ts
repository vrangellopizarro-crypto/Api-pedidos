import { Injectable } from '@angular/core';

export interface Lectura {
  id: number;
  valor: string;
  tipo: string;
  fecha: Date;
}

@Injectable({ providedIn: 'root' })
export class Lecturas {

  // VECTOR donde se almacenan todas las lecturas
  private vector: Lectura[] = [];
  private contador = 0;

  get lista(): Lectura[] {
    return this.vector;
  }

  agregar(valor: string, tipo: string) {
    this.contador++;
    this.vector.unshift({          // unshift: la más reciente queda primero
      id: this.contador,
      valor,
      tipo,
      fecha: new Date()
    });
  }

  eliminar(id: number) {
    this.vector = this.vector.filter(l => l.id !== id);
  }

  limpiar() {
    this.vector = [];
  }
}