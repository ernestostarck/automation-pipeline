export function TaskTable({ tasks, language = "es" }) {
  const isEn = language === "en";

  if (!tasks.length) {
    return <p className="text-muted mb-0">{isEn ? "No tasks available." : "No hay tareas disponibles."}</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th>{isEn ? "Code" : "Código"}</th>
            <th>{isEn ? "Task" : "Tarea"}</th>
            <th>{isEn ? "Project" : "Proyecto"}</th>
            <th>{isEn ? "Status" : "Estado"}</th>
            <th>{isEn ? "Quadrant" : "Cuadrante"}</th>
            <th>{isEn ? "Due date" : "Fecha límite"}</th>
            <th>{isEn ? "Delegable" : "Delegable"}</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>{task.task_code}</td>
              <td>{task.title}</td>
              <td>{task.project_name}</td>
              <td>{task.status}</td>
              <td>{task.quadrant}</td>
              <td>{String(task.due_date).slice(0, 10)}</td>
              <td>{task.can_delegate ? (isEn ? "Yes" : "Sí") : (isEn ? "No" : "No")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
