describe('04 - Eliminación de tareas', () => {
  beforeEach(() => {
    cy.cleanTasks();
  });

  afterEach(() => {
    cy.cleanTasks();
  });

  it('debe eliminar solo la tarea seleccionada de la interfaz y de la base de datos', () => {
    const taskToDelete = 'Tarea temporal a eliminar';
    const taskToKeep = 'Tarea que debe permanecer';

    cy.seedTask(taskToDelete, 'low');
    cy.seedTask(taskToKeep, 'high');

    cy.visit('/');

    cy.getByCy('task-item').should('have.length', 2);

    cy.contains('[data-cy="task-item"]', taskToDelete).within(() => {
      cy.getByCy('delete-btn').click();
    });

    cy.contains('[data-cy="task-item"]', taskToDelete).should('not.exist');
    cy.contains('[data-cy="task-item"]', taskToKeep).should('be.visible');
    cy.getByCy('tasks-count').should('contain.text', '0/1 completadas');

    cy.reload();

    cy.contains('[data-cy="task-item"]', taskToDelete).should('not.exist');
    cy.contains('[data-cy="task-item"]', taskToKeep).should('be.visible');

    cy.getTasksFromApi().then((tasks) => {
      expect(tasks).to.have.length(1);
      expect(tasks[0].title).to.equal(taskToKeep);
    });
  });

  it('debe mostrar el estado vacío al eliminar la única tarea existente', () => {
    const onlyTask = 'Única tarea registrada';
    cy.seedTask(onlyTask, 'medium');

    cy.visit('/');

    cy.contains('[data-cy="task-item"]', onlyTask).within(() => {
      cy.getByCy('delete-btn').click();
    });

    cy.getByCy('empty-state').should('be.visible');
    cy.getByCy('tasks-count').should('contain.text', '0/0 completadas');

    cy.getTasksFromApi().then((tasks) => {
      expect(tasks).to.deep.equal([]);
    });
  });
});
