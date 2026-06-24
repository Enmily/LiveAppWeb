## ADDED Requirements

### Requirement: Whitelist configuration page layout

The system SHALL render a whitelist management page matching the design: search (ID, name, country via `CountryCascader`, status), toolbar (add, batch import, batch delete), and data table with selection and operation column.

#### Scenario: Page renders without API

- **WHEN** the operator opens the whitelist tab
- **THEN** search form, toolbar buttons, and empty table are visible without calling backend APIs

### Requirement: Whitelist modal shells

The system SHALL provide UI-only modals for add/edit whitelist, batch import (with template download link placeholder), member detail view, and calendar/validity popup.

#### Scenario: Open add modal

- **WHEN** the operator clicks add whitelist
- **THEN** a modal with name, country selector, and description fields opens with cancel/confirm actions (no submit API)
