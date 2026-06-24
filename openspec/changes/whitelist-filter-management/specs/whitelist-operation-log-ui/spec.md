## ADDED Requirements

### Requirement: Operation log page layout

The system SHALL render an operation log page with search by operator and operation time range, and a table with columns for log ID, operator, operation type, content, IP, and time.

#### Scenario: Page renders without API

- **WHEN** the operator opens the operation log tab
- **THEN** search form and empty table are visible without calling backend APIs
