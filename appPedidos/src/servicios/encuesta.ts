import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class Encuesta {
        private http=inject(HttpClient);

    getDeportes(){
        let url="/assets/BD/deportes.json";
        return this.http.get<any[]>(url);
    }
    
    getGenero(){
        let url="/assets/BD/genero.json";
        return this.http.get<any[]>(url);
    }
}
