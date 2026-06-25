# user-list-app-source-binding Specification

## Purpose

TBD - created by archiving change add-spark-air-app-source. Update Purpose after archive.

## Requirements

### Requirement: SPARK_AIR user source is available in user list search

The system SHALL support `SPARK_AIR` as a valid APP source in the user list search model and APP source selector.

#### Scenario: Select SPARK_AIR source in search

- **WHEN** the operator opens the user list APP source selector
- **THEN** the selector includes an option with label `SPARK_AIR` and value `SPARK_AIR`

#### Scenario: Search SPARK_AIR source users

- **WHEN** the operator selects `SPARK_AIR` and runs a user list search
- **THEN** the user list request includes `req.appSource` as `SPARK_AIR`

### Requirement: SPARK_AIR source accounts can bind kiti accounts

The system SHALL treat `SPARK_AIR` as a bindable non-KITI APP source wherever the user list controls binding eligibility.

#### Scenario: Show bind action for SPARK_AIR user

- **WHEN** a user list row has `appSource` equal to `SPARK_AIR`
- **THEN** the row operation menu shows the bind account action

#### Scenario: Open bind dialog for SPARK_AIR user

- **WHEN** the operator clicks bind account on a `SPARK_AIR` user row
- **THEN** the bind dialog opens with the current account source shown as `SPARK_AIR`

#### Scenario: Submit SPARK_AIR binding request

- **WHEN** the operator confirms binding a normal KITI account to a `SPARK_AIR` source account
- **THEN** the binding request submits `appId` as `SPARK_AIR`, `wrapperIdNum` as the source account idNum, and `kitiIdNum` as the selected KITI account idNum

### Requirement: KITI source remains non-bindable as a wrapper account

The system MUST keep `KITI` excluded from bindable APP sources.

#### Scenario: Hide bind action for KITI user

- **WHEN** a user list row has `appSource` equal to `KITI`
- **THEN** the row operation menu does not show the bind account action

#### Scenario: Block dialog confirmation for non-bindable source

- **WHEN** the bind dialog confirmation runs without a bindable source account
- **THEN** the system does not submit a binding request
