# Locale key conventions

English is the canonical key structure. Keep every supported language in the
same shape, and group translation strings by their UI purpose:

- `PAGE`: page and route titles or page-level copy.
- `HEADERS`: page and section headings.
- `ALERTS`: operation feedback, grouped by operation and then `SUCCESS` or
  `ERROR` where applicable.
- `FORMS`: form copy, grouped by `LABELS`, `HELPERS`, `PLACEHOLDERS`,
  `OPTIONS`, `VALIDATION`, `SUMMARY`, or other form-specific purpose.
- `BUTTONS`, `LINKS`, `TABS`, `TABLES`, `FILTERS`, `MESSAGES`, and `NO_DATA`:
  use these common groups consistently wherever they fit. Put table-specific
  column headings and row labels under `TABLES`.

Feature-specific groups are appropriate for domain concepts that do not fit a
common UI group (for example, `POSITION`, `CHECKLIST`, or `STATS`). Use
uppercase snake case for every key segment. Keep scalar translations inside a
group, avoid empty groups and duplicate categories, and remove keys that have
no runtime references. Do not introduce the legacy aliases `PAGES` or `FORM`.

For example:

```json
{
  "PAGE": {
    "EDIT": "Edit"
  },
  "HEADERS": {
    "DETAILS": "Details"
  },
  "ALERTS": {
    "SAVE": {
      "SUCCESS": "Saved successfully",
      "ERROR": "Could not save"
    }
  },
  "FORMS": {
    "LABELS": {
      "NAME": "Name"
    },
    "HELPERS": {
      "NAME": "Enter a name"
    }
  },
  "BUTTONS": {
    "SAVE": "Save"
  }
}
```
