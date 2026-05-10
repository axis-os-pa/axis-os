"use client";

import { useEffect, useMemo, useState } from "react";
import type { BulkSizeRow, ListingType, PersonalizedRow } from "@/lib/axis";

type OrderListingInputProps = {
  listingType: ListingType;
  onRowsChange?: (rows: { bulkRows: BulkSizeRow[]; personalizedRows: PersonalizedRow[] }) => void;
};

const defaultBulkRows: BulkSizeRow[] = [
  { id: "bulk-1", size: "", qty: "" },
  { id: "bulk-2", size: "", qty: "" },
  { id: "bulk-3", size: "", qty: "" }
];

const defaultPersonalizedRows: PersonalizedRow[] = [
  { id: "personalized-1", nickname: "", number: "", size: "", customFields: {} },
  { id: "personalized-2", nickname: "", number: "", size: "", customFields: {} },
  { id: "personalized-3", nickname: "", number: "", size: "", customFields: {} }
];

function parseTabularText(text: string): string[][] {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(line.includes("\t") ? "\t" : ",").map((cell) => cell.trim()));
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function OrderListingInput({ listingType, onRowsChange }: OrderListingInputProps) {
  const [bulkRows, setBulkRows] = useState<BulkSizeRow[]>(defaultBulkRows);
  const [personalizedRows, setPersonalizedRows] = useState<PersonalizedRow[]>(defaultPersonalizedRows);
  const [customFields, setCustomFields] = useState<string[]>([]);
  const [pasteValue, setPasteValue] = useState("");
  const [dropMessage, setDropMessage] = useState("Arrastra aqui un CSV o Excel. CSV se puede leer localmente; Excel queda como placeholder visual.");

  useEffect(() => {
    onRowsChange?.({ bulkRows, personalizedRows });
  }, [bulkRows, onRowsChange, personalizedRows]);

  const sizeErrors = useMemo(() => {
    if (listingType === "bulk_sizes") {
      return bulkRows.filter((row) => row.qty.trim() && !row.size.trim()).length;
    }

    return personalizedRows.filter((row) => {
      const hasData =
        row.nickname.trim() ||
        row.number.trim() ||
        Object.values(row.customFields).some((value) => value.trim()) ||
        row.size.trim();
      return hasData && !row.size.trim();
    }).length;
  }, [bulkRows, listingType, personalizedRows]);

  function applyPastedRows() {
    const parsedRows = parseTabularText(pasteValue);

    if (listingType === "bulk_sizes") {
      setBulkRows(
        parsedRows.map(([size = "", qty = ""]) => ({
          id: makeId("bulk"),
          size,
          qty
        }))
      );
    } else {
      setPersonalizedRows(
        parsedRows.map(([nickname = "", number = "", size = "", ...rest]) => ({
          id: makeId("personalized"),
          nickname,
          number,
          size,
          customFields: Object.fromEntries(customFields.map((field, index) => [field, rest[index] ?? ""]))
        }))
      );
    }

    setPasteValue("");
  }

  function addCustomField() {
    const nextField = `custom_${customFields.length + 1}`;
    setCustomFields((fields) => [...fields, nextField]);
    setPersonalizedRows((rows) =>
      rows.map((row) => ({
        ...row,
        customFields: { ...row.customFields, [nextField]: "" }
      }))
    );
  }

  function handleDrop(file: File | undefined) {
    if (!file) return;

    if (file.name.toLowerCase().endsWith(".csv")) {
      file.text().then((text) => {
        setPasteValue(text);
        setDropMessage(`CSV "${file.name}" cargado en el area de pegado. Revisa y aplica los datos.`);
      });
      return;
    }

    setDropMessage(`Archivo "${file.name}" recibido como placeholder. La lectura real de Excel se implementara despues.`);
  }

  return (
    <section className="listing">
      <div className="listing-header">
        <div>
          <h2>Listado</h2>
          <p className="hint">
            {listingType === "bulk_sizes"
              ? "Modo bulk_sizes: columnas size y qty."
              : "Modo personalized: nickname, number, size y campos dinamicos opcionales."}
          </p>
        </div>
        {listingType === "personalized" ? (
          <button className="button secondary" type="button" onClick={addCustomField}>
            Agregar campo
          </button>
        ) : null}
      </div>

      <div
        className="dropzone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          handleDrop(event.dataTransfer.files[0]);
        }}
      >
        <strong>CSV / Excel</strong>
        <span>{dropMessage}</span>
      </div>

      <label className="field">
        <span>Pegar desde Excel o Google Sheets</span>
        <textarea
          value={pasteValue}
          onChange={(event) => setPasteValue(event.target.value)}
          placeholder={
            listingType === "bulk_sizes"
              ? "S\t12\nM\t24\nL\t18"
              : "Juan\t10\tM\nAna\t21\tS"
          }
        />
      </label>
      <button className="button secondary" type="button" onClick={applyPastedRows} disabled={!pasteValue.trim()}>
        Aplicar datos pegados
      </button>

      {listingType === "bulk_sizes" ? (
        <BulkSizesTable rows={bulkRows} setRows={setBulkRows} />
      ) : (
        <PersonalizedTable customFields={customFields} rows={personalizedRows} setRows={setPersonalizedRows} />
      )}

      {sizeErrors > 0 ? <p className="error-text">Hay {sizeErrors} fila(s) con size obligatorio pendiente.</p> : null}
    </section>
  );
}

function BulkSizesTable({
  rows,
  setRows
}: {
  rows: BulkSizeRow[];
  setRows: (rows: BulkSizeRow[]) => void;
}) {
  return (
    <div className="table-wrap">
      <table className="editable-table">
        <thead>
          <tr>
            <th>size *</th>
            <th>qty</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td>
                <input
                  required
                  value={row.size}
                  onChange={(event) =>
                    setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, size: event.target.value } : item)))
                  }
                />
              </td>
              <td>
                <input
                  inputMode="numeric"
                  value={row.qty}
                  onChange={(event) =>
                    setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, qty: event.target.value } : item)))
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="button secondary" type="button" onClick={() => setRows([...rows, { id: makeId("bulk"), size: "", qty: "" }])}>
        Agregar fila
      </button>
    </div>
  );
}

function PersonalizedTable({
  customFields,
  rows,
  setRows
}: {
  customFields: string[];
  rows: PersonalizedRow[];
  setRows: (rows: PersonalizedRow[]) => void;
}) {
  return (
    <div className="table-wrap">
      <table className="editable-table">
        <thead>
          <tr>
            <th>nickname</th>
            <th>number</th>
            <th>size *</th>
            {customFields.map((field) => (
              <th key={field}>{field}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td>
                <input
                  value={row.nickname}
                  onChange={(event) =>
                    setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, nickname: event.target.value } : item)))
                  }
                />
              </td>
              <td>
                <input
                  value={row.number}
                  onChange={(event) =>
                    setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, number: event.target.value } : item)))
                  }
                />
              </td>
              <td>
                <input
                  required
                  value={row.size}
                  onChange={(event) =>
                    setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, size: event.target.value } : item)))
                  }
                />
              </td>
              {customFields.map((field) => (
                <td key={field}>
                  <input
                    value={row.customFields[field] ?? ""}
                    onChange={(event) =>
                      setRows(
                        rows.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, customFields: { ...item.customFields, [field]: event.target.value } }
                            : item
                        )
                      )
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button
        className="button secondary"
        type="button"
        onClick={() =>
          setRows([...rows, { id: makeId("personalized"), nickname: "", number: "", size: "", customFields: {} }])
        }
      >
        Agregar fila
      </button>
    </div>
  );
}
