## ADDED Requirements

### Requirement: Record list with region and settle time

The system SHALL display a paginated salary settlement record list for a given `region` and `settleStartTime`, calling `POST /kiti-wallet/api/admin/salary-settlement/record/page`. The frontend SHALL NOT send `batchNo` or `version`; the backend resolves the current batch and version.

#### Scenario: Load list with required filters

- **WHEN** the operator selects region and settle start time then clicks search
- **THEN** the table loads page 1 of settlement results for that batch

#### Scenario: Default empty state

- **WHEN** the page mounts without required filters
- **THEN** the system does not call the list API until region and settle start time are provided

#### Scenario: Optional filters

- **WHEN** the operator additionally sets anchor ID, agent ID, status, or "only adjusted" and searches
- **THEN** the request includes those optional fields and the table reflects filtered results

### Requirement: Display origin and current values with highlight

The system SHALL render paired origin/current fields for level, anchor hourly commission, agent hourly commission, and subsidy points. When `*Current` differs from `*Origin`, the current value SHALL be visually highlighted.

#### Scenario: Unadjusted row

- **WHEN** a row has matching origin and current values for a paired field
- **THEN** the field displays without adjustment highlight

#### Scenario: Adjusted row

- **WHEN** a row has different origin and current values (e.g. `anchorLevelOrigin` 3 vs `anchorLevelCurrent` 4)
- **THEN** the current value is highlighted in the table

### Requirement: Adjust anchor level

The system SHALL allow re-entering anchor level via `POST /kiti-wallet/api/admin/salary-settlement/record/adjust-level`, submitting only `resultId` from the row plus new level, derived commissions, subsidy, reason, and operator.

#### Scenario: Successful level adjust

- **WHEN** the operator opens "重新录入等级", fills required fields, and confirms
- **THEN** the system posts adjust-level payload and refreshes the list on success

#### Scenario: Level adjust validation

- **WHEN** required modal fields are missing
- **THEN** the system blocks submit and shows validation feedback

### Requirement: Adjust hourly commission

The system SHALL allow modifying anchor and/or agent hourly commission via `POST /kiti-wallet/api/admin/salary-settlement/record/adjust-hourly`. At least one of `newAnchorHourCommission` or `newAgentHourCommission` MUST be provided.

#### Scenario: Adjust anchor hourly only

- **WHEN** the operator changes only anchor hourly commission and confirms
- **THEN** the system posts adjust-hourly with anchor field set and refreshes the list on success

#### Scenario: Adjust both hourly commissions

- **WHEN** the operator changes both anchor and agent hourly commissions and confirms
- **THEN** the system posts both values in adjust-hourly payload

### Requirement: Adjust subsidy points

The system SHALL allow modifying subsidy points via `POST /kiti-wallet/api/admin/salary-settlement/record/adjust-subsidy`, submitting `resultId`, `newSubsidyPoints`, `reason`, and `operator`.

#### Scenario: Successful subsidy adjust

- **WHEN** the operator opens "修改补薪", enters new subsidy points and reason, and confirms
- **THEN** the system posts adjust-subsidy payload and refreshes the list on success

### Requirement: First-version scope exclusions

The system SHALL NOT implement batch info header API, adjustment history drawer/modal, or batch-status-based disable rules in the first release.

#### Scenario: No adjustment history action

- **WHEN** the record list renders row actions
- **THEN** "调整记录" is not offered in v1

#### Scenario: No batch status gating

- **WHEN** batch status is CONFIRMED, APPLIED, or CANCELED
- **THEN** v1 does not disable adjust actions in the UI (backend may still reject)
