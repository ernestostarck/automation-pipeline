from __future__ import annotations

import argparse
from pathlib import Path

from openpyxl import Workbook


def build_rows() -> list[list[object]]:
    return [
        ["Marca", "Modelo", "Año", "Color", "Valor", "Cliente", "Facturado a", "Dueño"],
        ["Toyota", "Corolla", 2022, "Blanco", 12500000, "Cliente A", "Empresa A", "Persona A"],
        ["Kia", "Rio", 2021, "Gris", 9800000, "Cliente B", "Empresa B", "Persona B"],
        ["Hyundai", "Accent", 2020, "Rojo", 8700000, "Cliente C", "Empresa C", "Persona C"],
        ["Toyota", "Yaris", 2023, "Azul", 13200000, "Cliente D", "Empresa A", "Persona D"],
    ]


def create_file(output_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Ventas"

    for row in build_rows():
        ws.append(row)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(output_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera un XLSX simulado de ventas")
    parser.add_argument("--out", required=True, help="Ruta de salida")
    args = parser.parse_args()

    destination = Path(args.out).resolve()
    create_file(destination)
    print(f"XLSX simulado de ventas generado en: {destination}")


if __name__ == "__main__":
    main()
