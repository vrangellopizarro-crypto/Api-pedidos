import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';
import { ClientePage } from './cliente.page';
import { Cliente } from '../../servicios/cliente';
import { General } from '../../servicios/general';

describe('ClientePage', () => {
  let component: ClientePage;
  let fixture: ComponentFixture<ClientePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientePage],
      providers: [
        { provide: Cliente, useValue: { postCliente: () => undefined, putCliente: () => undefined } },
        { provide: General, useValue: { fun_mensaje: () => undefined } },
        { provide: ModalController, useValue: { dismiss: () => undefined } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
