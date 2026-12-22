describe('01 - Carga inicial y listado de tareas', () => {
  beforeEach(() => {
    cy.cleanTasks();
  });

  afterEach(() => {
    cy.cleanTasks();
  });

  it('debe cargar la aplicación con el formulario y mostrar el estado vacío', () => {
    cy.visit('/');

    cy.contains('h1', 'Gestor de Tareas').should('be.visible');
    cy.getByCy('task-form').should('be.visible');
    cy.getByCy('task-input').should('be.visible');
    cy.getByCy('priority-select').should('be.visible');
    cy.getByCy('task-description-input').should('be.visible');
    cy.getByCy('add-task-btn').should('be.visible').and('contain.text', 'Agregar tarea');

    cy.getByCy('tasks-count').should('be.visible').and('contain.text', '0/0 completadas');
    cy.getByCy('empty-state')
      .should('be.visible')
      .and('contain.text', 'No hay tareas registradas todavía');
  });

  it('debe listar las tareas iniciales devueltas por el backend', () => {
    cy.seedTask('Preparar entorno Docker', 'high', 'Levantar frontend, backend y PostgreSQL');
    cy.seedTask('Revisar documentación', 'low');

    cy.visit('/');

    cy.getByCy('task-list').should('be.visible');
    cy.getByCy('task-item').should('have.length', 2);
    cy.getByCy('tasks-count').should('contain.text', '0/2 completadas');

    cy.contains('[data-cy="task-item"]', 'Preparar entorno Docker')
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Alta');
        cy.getByCy('task-status').should('contain.text', 'Pendiente');
      });

    cy.contains('[data-cy="task-item"]', 'Revisar documentación')
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Baja');
        cy.getByCy('task-status').should('contain.text', 'Pendiente');
      });
  });
});
