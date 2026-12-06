# Security Specification for Remi Dementia Assistance Platform

## 1. Data Invariants
- **Reminders**: Must have a valid string ID, title (<= 200 chars), category enum ('Medication' | 'Food' | 'Activity' | 'Appointment' | 'General'), priority enum ('Normal' | 'Important' | 'Urgent'), status enum ('Pending' | 'Sent' | 'Acknowledged' | 'Snoozed' | 'Dismissed').
- **Alerts**: Must have valid severity ('info' | 'warning' | 'critical'), valid type ('safe_zone_breach' | 'emergency_sos' | 'unacknowledged_reminder' | 'low_battery' | 'inactivity'), and status ('active' | 'acknowledged' | 'resolved').
- **Patient Profiles**: Must have valid fullName (<= 100 chars), valid age (> 0 && <= 130).
- **Safe Zones**: Radius must be positive (>= 5 && <= 10000 meters).
- **Location States**: Must be one of ('Inside Safe Zone' | 'Near Boundary' | 'Outside Safe Zone').
- **Activities**: Must contain actor ('Patient' | 'Caregiver' | 'System') and valid type.

## 2. The Dirty Dozen Malicious Payloads (Tested to Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Write to `/reminders/{id}` with no authentication when auth is enforced.
2. **Oversized String Injection (Denial of Wallet)**: Injection of 5MB payload into `reminder.title`.
3. **Invalid Category / Status Enum Injection**: Creating a reminder with `category: "HackedCategory"`.
4. **Invalid Status Transition Bypass**: Forcing non-standard status values on alerts.
5. **Path ID Poisoning**: Using non-alphanumeric or 10KB string for `{reminderId}` path.
6. **Shadow Field Injection**: Adding `{ ghostAdminField: true }` in document writes.
7. **Negative Geofence Radius**: Setting `safeZone.radiusMeters = -500`.
8. **Invalid Patient Age**: Setting `patientProfile.age = 999999` or negative numbers.
9. **Arbitrary Actor Injection in Activity Feed**: Setting `actor: "BlackHatHacker"`.
10. **Tampering with Immutable Document Keys**: Overwriting or injecting foreign document IDs.
11. **Malicious Severity Injection**: Creating an alert with `severity: "nuclear"`.
12. **Malformed Location Coordinates**: Setting latitude to `999.99` (outside -90..90 range).
