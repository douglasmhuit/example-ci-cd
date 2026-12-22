describe('05 - Validaciones y manejo de errores del backend', () => {
  beforeEach(() => {
    cy.cleanTasks();
  });

  afterEach(() => {
    cy.cleanTasks();
  });

  it('debe mostrar error y no crear la tarea cuando el título está vacío', () => {
    cy.visit('/');

    cy.getByCy('task-input').clear();
    cy.getByCy('add-task-btn').click();

    cy.getByCy('error-message')
      .should('be.visible')
      .and('contain.text', 'El título de la tarea es obligatorio');

    cy.getTasksFromApi().then((tasks) => {
      expect(tasks).to.have.length(0);
    });
  });

  it('debe mostrar error y no crear la tarea cuando el título contiene solo espacios', () => {
    cy.visit('/');

    cy.getByCy('task-input').clear().type('     ');
    cy.getByCy('add-task-btn').click();

    cy.getByCy('error-message')
      .should('be.visible')
      .and('contain.text', 'obligatorio');

    cy.getTasksFromApi().then((tasks) => {
      expect(tasks).to.have.length(0);
    });
  });

  it('debe mostrar error cuando el título tiene menos de 3 caracteres', () => {
    cy.visit('/');

    cy.getByCy('task-input').clear().type('ab');
    cy.getByCy('add-task-btn').click();

    cy.getByCy('error-message')
      .should('be.visible')
      .and('contain.text', 'al menos 3 caracteres');

    cy.getTasksFromApi().then((tasks) => {
      expect(tasks).to.have.length(0);
    });
  });

  it('debe manejar un error 500 del backend al cargar las tareas con cy.intercept', () => {
    cy.intercept('GET', '**/api/tasks', {
      statusCode: 500,
      body: { error: 'Error interno del servidor al consultar tareas' },
    }).as('getTasksError');

    cy.visit('/');
    cy.wait('@getTasksError');

    cy.getByCy('error-message')
      .should('be.visible')
      .and('contain.text', 'Error interno del servidor al consultar tareas');
  });

  it('debe manejar un error 500 del backend al crear una tarea con cy.intercept', () => {
    cy.intercept('POST', '**/api/tasks', {
      statusCode: 500,
      body: { error: 'Error interno del servidor al guardar la tarea' },
    }).as('createTaskError');

    cy.visit('/');

    const title = 'Tarea que fallará en el servidor';
    cy.createTask(title, 'high');
    cy.wait('@createTaskError');

    cy.getByCy('error-message')
      .should('be.visible')
      .and('contain.text', 'Error interno del servidor al guardar la tarea');

    cy.contains('[data-cy="task-item"]', title).should('not.exist');
  });
});
