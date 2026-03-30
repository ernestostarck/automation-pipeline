import { pool } from "./src/db/pool.js";

async function seedTiEso() {
  try {
    console.log("Creando tareas para empresa TI-ESO...");

    const tasks = [
      ['TI001', 'Revisar infraestructura de servidores', 'Infraestructura', 'En curso', 'Hacer', new Date(new Date().getTime() + 1*24*60*60*1000), 5, 5, false, false, 'Crítica para operaciones', 'ti-eso'],
      ['TI002', 'Actualizar certificados SSL', 'Seguridad', 'En espera', 'Hacer', new Date(new Date().getTime() + 3*24*60*60*1000), 4, 4, true, false, 'Renovación anual', 'ti-eso'],
      ['TI003', 'Implementar backup automático', 'DevOps', 'Backlog', 'Delegar', new Date(new Date().getTime() + 7*24*60*60*1000), 4, 2, false, true, 'Proyecto de mejora', 'ti-eso'],
      ['TI004', 'Auditoría de permisos de acceso', 'Seguridad', 'En curso', 'Hacer', new Date(new Date().getTime() + 2*24*60*60*1000), 5, 3, true, false, 'Compliance mensual', 'ti-eso'],
      ['TI005', 'Optimizar velocidad de base de datos', 'Bases de datos', 'Backlog', 'Planificar', new Date(new Date().getTime() + 10*24*60*60*1000), 3, 2, false, true, 'Performance tuning', 'ti-eso']
    ];

    for (const task of tasks) {
      await pool.query(
        `INSERT INTO tasks (task_code, title, project_name, status, quadrant, due_date, impact, urgency, is_directive, can_delegate, notes, company_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        task
      );
    }

    console.log("✅ Tareas para TI-ESO creadas exitosamente");

    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

seedTiEso();
