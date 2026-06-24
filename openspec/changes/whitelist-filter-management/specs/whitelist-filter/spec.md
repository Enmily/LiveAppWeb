## ADDED Requirements

### Requirement: Filter list with search and pagination

The system SHALL display a paginated filter list with search by filter ID and filter name, calling `POST /kiti-app2/config/white-list-center/filter/page`.

#### Scenario: Search filters

- **WHEN** the operator enters filter ID or name and clicks search
- **THEN** the table refreshes with matching records and pagination

#### Scenario: Default list load

- **WHEN** the filter page mounts
- **THEN** the system loads the first page of filters automatically

### Requirement: Create and edit filter with dynamic conditions

The system SHALL allow creating and editing filters via `POST .../filter/create` and `POST .../filter/update`, loading rule fields from `GET .../dict/rule-fields` and detail from `POST .../filter/detail`.

#### Scenario: Add filter with conditions

- **WHEN** the operator fills filter name, platform, countries, condition relation, one or more conditions (field, operator, value, optional time range), refresh mode, and status then confirms
- **THEN** the system submits the payload and refreshes the list on success

#### Scenario: Edit filter with detail echo

- **WHEN** the operator clicks edit on a row
- **THEN** the system loads filter detail and pre-fills the edit modal

#### Scenario: Period aggregation condition shows time range

- **WHEN** a selected rule field has `timeRangeRequired: true`
- **THEN** the condition row SHALL show time range selector per `timeRangeOptions` (including CUSTOM startDs/endDs)

### Requirement: Enable and disable filter

The system SHALL toggle filter status via `POST .../filter/status/update`.

#### Scenario: Disable active filter

- **WHEN** the operator disables an enabled filter and confirms
- **THEN** the system sends status `DISABLE` with operator and refreshes the list
