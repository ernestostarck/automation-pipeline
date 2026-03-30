from __future__ import annotations

import argparse
from datetime import date, timedelta
from pathlib import Path

from openpyxl import Workbook


def build_rows() -> list[list[object]]:
    base = date.today()
    return [
        ["ID", "Tarea", "Proyecto", "Estado", "Cuadrante", "Fecha limite", "Impacto", "Urgencia", "Directiva", "Delegar?", "Notas"],
        ["T001", "Revisar backlog semanal", "Operaciones", "En espera", "Planificar", base + timedelta(days=2), 4, 2, "no", "si", "Dato simulado"],
        ["T002", "Responder auditoria interna", "Compliance", "En curso", "Hacer", base - timedelta(days=1), 5, 5, "si", "no", "Dato simulado"],
        ["T003", "Preparar informe mensual", "Finanzas", "Backlog", "Delegar", base + timedelta(days=1), 3, 4, "no", "si", "Dato simulado"],
        ["T004", "Actualizar matriz de riesgos", "Riesgos", "En curso", "Hacer", base + timedelta(days=3), 5, 4, "si", "no", "Dato simulado"],
        ["T005", "Limpiar tareas obsoletas", "Mejora continua", "En espera", "Eliminar", base + timedelta(days=7), 2, 1, "no", "si", "Dato simulado"],
    ]


def create_file(output_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Tareas"

    for row in build_rows():
        ws.append(row)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(output_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera un XLSX simulado para portfolio")
    parser.add_argument("--out", required=True, help="Ruta de salida del XLSX")
    args = parser.parse_args()

    destination = Path(args.out).resolve()
    create_file(destination)
    print(f"XLSX simulado generado en: {destination}")


if __name__ == "__main__":
    main()
