import { environment } from '../environments/environment';

export const API_URL = environment.production
	? 'https://api-pedidos-bwd8.onrender.com/api'
	: 'http://localhost:3000/api';


	