import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { IEstudiante} from '../interfaces/interfaz';

@Service()
export class Lista {
    /*constructor(private http:HttpClient){
     }
*/

private http = inject(HttpClient);
   
    getEstudiantes(){
        let Url="/assets/BD/estudiante.json";
        return this.http.get<IEstudiante[]>(Url);
    }
        get100post(){
        let Url="https://jsonplaceholder.typicode.com/posts";
        return this.http.get<any>(Url);
    }

}