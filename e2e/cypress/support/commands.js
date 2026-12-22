// Helpers para resolver el endpoint de la API tanto en Docker Compose (proxy /api)
// como en CI (VITE_API_URL / CYPRESS_API_URL apuntando directamente al backend).
const getApiBaseUrl = () => {
  const configured = Cypress.env('apiUrl') || '';
  return configured.replace(/\/$/, '');
};

const tasksEndpoint = () => `${getApiBaseUrl()}/api/tasks`;

// Selecciona elementos mediante el atributo data-cy para desacoplar los tests del CSS.
Cypress.Commands.add('getByCy', (selector, ...args) => {
  return cy.get(`[data-cy="${selector}"]`, ...args);
});

// Obtiene el listado actual de tareas directamente desde la API REST.
Cypress.Commands.add('getTasksFromApi', () => {
  return cy.request('GET', tasksEndpoint()).its('body');
});

// Limpia todas las tareas existentes en la base de datos para aislar cada prueba.
Cypress.Commands.add('cleanTasks', () => {
  return cy.request('GET', tasksEndpoint()).then((response) => {
    const tasks = response.body || [];
    return cy.wrap(tasks, { log: false }).each((task) => {
      cy.request({
        method: 'DELETE',
        url: `${tasksEndpoint()}/${task.id}`,
        failOnStatusCode: false,
      });
    });
  });
});

// Crea una tarea directamente vía API (útil en beforeEach para preparar datos rápido).
Cypress.Commands.add('seedTask', (title, priority = 'medium', description = '') => {
  return cy
    .request('POST', tasksEndpoint(), {
      title,
      priority,
      description,
    })
    .its('body');
});

// Crea una tarea usando la interfaz gráfica completa del usuario.
Cypress.Commands.add('createTask', (title, priority = 'medium', description = '') => {
  cy.getByCy('task-input').clear().type(title);
  cy.getByCy('priority-select').select(priority);

  if (description) {
    cy.getByCy('task-description-input').clear().type(description);
  } else {
    cy.getByCy('task-description-input').clear();
  }

  cy.getByCy('add-task-btn').click();
});
