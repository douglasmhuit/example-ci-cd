describe('02 - Creación de tareas', () => {
  beforeEach(() => {
    cy.cleanTasks();
    cy.visit('/');
  });

  afterEach(() => {
    cy.cleanTasks();
  });

  it('debe crear una tarea de prioridad alta con descripción y persistir tras recargar', () => {
    const title = 'Configurar pipeline CI/CD';
    const description = 'Validar pruebas unitarias, integración y Cypress';

    cy.createTask(title, 'high', description);

    cy.contains('[data-cy="task-item"]', title)
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Alta');
        cy.getByCy('task-status').should('contain.text', 'Pendiente');
        cy.contains(description).should('be.visible');
      });

    cy.getByCy('tasks-count').should('contain.text', '0/1 completadas');

    cy.reload();

    cy.contains('[data-cy="task-item"]', title)
      .should('be.visible')
      .within(() => {
        cy.getByCy('task-priority').should('contain.text', 'Alta');
        cy.getByCy('task-status').should('contain.text', 'Pendiente');
      });
  });

  it('debe crear múltiples tareas con distintas prioridades y limpiar el formulario', () => {
    const tasks = [
      { title: 'Tarea prioridad baja', priority: 'low', label: 'Baja' },
      { title: 'Tarea prioridad media', priority: 'medium', label: 'Media' },
      { title: 'Tarea prioridad alta', priority: 'high', label: 'Alta' },
    ];

    tasks.forEach(({ title, priority }) => {
      cy.createTask(title, priority);
      cy.getByCy('task-input').should('have.value', '');
      cy.getByCy('priority-select').should('have.value', 'medium');
    });

    cy.getByCy('task-item').should('have.length', 3);
    cy.getByCy('tasks-count').should('contain.text', '0/3 completadas');

    cy.reload();

    cy.getByCy('task-item').should('have.length', 3);
    tasks.forEach(({ title, label }) => {
      cy.contains('[data-cy="task-item"]', title)
        .should('be.visible')
        .within(() => {
          cy.getByCy('task-priority').should('contain.text', label);
        });
    });
  });
});
