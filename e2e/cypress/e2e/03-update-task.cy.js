describe('03 - Actualización de tareas', () => {
  beforeEach(() => {
    cy.cleanTasks();
  });

  afterEach(() => {
    cy.cleanTasks();
  });

  it('debe marcar una tarea como completada, persistir al recargar y permitir reabrirla', () => {
    const title = 'Escribir casos de prueba E2E';
    cy.seedTask(title, 'medium');

    cy.visit('/');

    cy.contains('[data-cy="task-item"]', title).within(() => {
      cy.getByCy('toggle-complete-btn').should('contain.text', 'Completar').click();
      cy.getByCy('task-title').should('have.class', 'is-completed');
      cy.getByCy('task-status').should('contain.text', 'Completada');
      cy.getByCy('toggle-complete-btn').should('contain.text', 'Reabrir');
    });

    cy.getByCy('tasks-count').should('contain.text', '1/1 completadas');

    cy.reload();

    cy.contains('[data-cy="task-item"]', title).within(() => {
      cy.getByCy('task-title').should('have.class', 'is-completed');
      cy.getByCy('task-status').should('contain.text', 'Completada');
      cy.getByCy('toggle-complete-btn').click();
      cy.getByCy('task-title').should('not.have.class', 'is-completed');
      cy.getByCy('task-status').should('contain.text', 'Pendiente');
    });

    cy.getByCy('tasks-count').should('contain.text', '0/1 completadas');
  });

  it('debe editar título, descripción, prioridad y estado y persistir tras recargar', () => {
    const originalTitle = 'Tarea antes de editar';
    const updatedTitle = 'Tarea actualizada en Cypress';
    const updatedDescription = 'Descripción modificada y persistida';

    cy.seedTask(originalTitle, 'low', 'Descripción inicial');
    cy.visit('/');

    cy.contains('[data-cy="task-item"]', originalTitle).within(() => {
      cy.getByCy('edit-btn').click();
    });

    cy.getByCy('edit-title-input').should('be.visible').clear().type(updatedTitle);
    cy.getByCy('edit-description-input').clear().type(updatedDescription);
    cy.getByCy('edit-priority-select').select('high');
    cy.getByCy('edit-status-select').select('in_progress');
    cy.getByCy('save-edit-btn').click();

    cy.contains('[data-cy="task-item"]', updatedTitle)
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Alta');
        cy.getByCy('task-status').should('contain.text', 'En progreso');
        cy.contains(updatedDescription).should('be.visible');
      });

    cy.reload();

    cy.contains('[data-cy="task-item"]', originalTitle).should('not.exist');
    cy.contains('[data-cy="task-item"]', updatedTitle)
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Alta');
        cy.getByCy('task-status').should('contain.text', 'En progreso');
        cy.contains(updatedDescription).should('be.visible');
      });
  });

  it('debe conservar los datos originales al cancelar la edición', () => {
    const originalTitle = 'Tarea sin cambios';
    cy.seedTask(originalTitle, 'medium');

    cy.visit('/');

    cy.contains('[data-cy="task-item"]', originalTitle).within(() => {
      cy.getByCy('edit-btn').click();
    });

    cy.getByCy('edit-title-input').clear().type('Título descartado');
    cy.getByCy('edit-priority-select').select('high');
    cy.getByCy('cancel-edit-btn').click();

    cy.contains('[data-cy="task-item"]', originalTitle)
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Media');
      });
  });
});
