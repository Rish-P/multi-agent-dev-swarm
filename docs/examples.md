# Examples

## Register two repos

```bash
swarm repo add
# repeat for API + dashboard; use real absolute paths
swarm repo list
```

## Plan-only cross-repo feature

```bash
swarm plan "Add broker ACH verification status across backend, dashboard, and shared types"
swarm task run \
  --prompt "Add broker ACH verification status across backend, dashboard, and shared types" \
  --plan-only
```

## Run validations in registered repos

```bash
swarm task run --prompt "Fix lint errors in payments-api" --run-validations
```

## Narrow to one repo

```bash
swarm task run --prompt "Add invoice timeline API" --repo payments-api --plan-only
```
