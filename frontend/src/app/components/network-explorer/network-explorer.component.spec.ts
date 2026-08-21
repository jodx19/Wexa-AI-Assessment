import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkExplorerComponent } from './network-explorer.component';

describe('NetworkExplorerComponent', () => {
  let component: NetworkExplorerComponent;
  let fixture: ComponentFixture<NetworkExplorerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkExplorerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NetworkExplorerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
