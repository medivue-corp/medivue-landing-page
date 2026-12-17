# Medivue Mobile — Design & End-to-End Flow Specification

**Document status:** Living product specification  
**Prototype version:** 1.0.0  
**Last updated:** 3 September 2026  
**Product:** Medivue Mobile, Flutter

## 1. Purpose

This document is the source of truth for Medivue Mobile's interface, interaction rules, navigation, and emergency-care flow. It should be used by product, design, Flutter, backend, AI, device, QA, and clinical-review teams when changing or extending the app.

The current application is a polished prototype. It demonstrates the intended experience and information architecture, but its clinical values, user identity, location, device state, recipient state, timers, and case records are still sample data unless explicitly connected to a production service.

## 2. Product intent

Medivue helps an authorized responder turn multiple physiological signals into one clear, continuous emergency record—from first contact through ambulance and receiving-facility handoff.

### Brand identity

- **Tagline:** “Many signals. One view.”
- **Brand promise:** Rapid insight, continuity, and clearer handoff.
- **Core traits:** Focused, connected, reliable.
- **Voice:** Calm, confident, human, concise, and clinically responsible.
- **Clinical boundary:** Medivue provides triage support. It must never present AI output or cuffless blood-pressure estimation as a diagnosis or replacement for clinical judgment.

### Product principles

1. **Critical information first.** Current patient state, signal quality, risk, destination, and the next safe action have priority over decoration.
2. **One primary action per screen.** Secondary and destructive actions must be visually subordinate and clearly separated.
3. **Continuity over repetition.** Case identity and collected information follow the patient through responder, ambulance, and hospital stages.
4. **Show status, not ambiguity.** Recording, delivery, dispatch, transfer, failure, and completion states must be explicit.
5. **Human oversight is always visible.** AI output must include supporting findings, limitations, and a safe next action.

## 3. Experience architecture

### Primary navigation

The persistent liquid-glass navigation contains five positions:

| Position | Destination/action | Purpose |
|---|---|---|
| 1 | Home | Operational overview, connected device, active case, recent cases |
| 2 | Cases | Search and review previous cases |
| 3 | Assess | Floating primary action that starts a new emergency assessment |
| 4 | Device | Device identity, connection, sensing channels, battery, health, firmware |
| 5 | Settings | Theme, language, product information, and sign out |

`Assess` is an action, not a selected tab. It opens a new route above the shell. The other four destinations preserve their state using an `IndexedStack`.

### Navigation behavior

- The bottom navigation remains reachable from every top-level destination.
- Assessment and handoff screens form a forward route stack with a predictable back action.
- Completing the continuous timeline returns to the first route/Home.
- Opening a case from History uses a read-only/completed case-detail mode and does not show the live handoff CTA.
- System back gestures must remain available; custom gestures must not conflict with Android or iOS navigation.

## 4. End-to-end flow

```mermaid
flowchart TD
    A[Authorized access] --> B[Home]
    B --> C[New emergency case]
    C --> D[Initial check]
    D -->|Possible stroke selected| E[Neurological rapid screen]
    D -->|Standard path| F[Rapid multimodal sensing]
    E --> F
    D -->|Alert now| J[Emergency alert]
    F --> G[Live vitals]
    G --> H[AI risk stratification]
    H -->|Continue monitoring| G
    H -->|Add notes| I[Clinical notes sheet]
    I --> H
    H -->|Send alert| J
    J --> K[Secure recipient delivery]
    K --> L[Active case]
    L --> M[Ambulance handoff]
    M --> N[Handoff confirmed]
    N --> O[Receiving hospital]
    O --> P[Hospital handoff confirmed]
    P --> Q[Continuous case timeline]
    Q --> B
    B --> R[Case history]
    R --> S[Completed case detail]
```

### 4.1 Authorized access

**Goal:** Establish that the workspace is intended for trained and authorized responders.

**Content:**

- Medivue logo and brand promise.
- Respond → Sense → Assess → Alert → Handoff overview.
- Secure access and biometric-access actions.
- Encrypted clinical-workspace reassurance.

**Current prototype behavior:** Both access actions enter the app without a real authentication provider.

**Production requirement:** Replace the prototype action with secure identity, organization membership, role/permission checks, session expiry, biometric re-authentication, and auditable sign-in events.

### 4.2 Home

**Goal:** Let the responder understand readiness and start the core task immediately.

**Required hierarchy:**

1. Responder identity and certification context.
2. Medivue One connection state and device ID.
3. Available signal channels.
4. Battery indicator: localized `Battery` label, gradient progress track, and tabular percentage.
5. Active-case state and primary `Start emergency assessment` action.
6. Recent-case preview and entry to full case history.

**Current sample state:** Device `MVD-0042`, connected, battery 72%, no active case.

### 4.3 New emergency case

**Goal:** Create a continuous, identifiable emergency record before clinical input begins.

**Displayed context:** Case ID, current location, responder, paired device, initialization status, and creation time.

**Actions:**

- `Begin initial check` continues to the assessment.
- `Cancel case` returns to the shell.

**Production requirement:** Case creation must be idempotent. If connectivity is lost, the app should create a local draft with a client-generated identifier and reconcile it safely when online.

### 4.4 Initial check

**Goal:** Capture a fast ABC-style first impression without overwhelming the responder.

**Inputs:**

- Responsiveness: alert, voice, pain, unresponsive.
- Airway: open, possible obstruction, unsure.
- Breathing: normal, abnormal, not breathing, unsure.
- Visible findings: severe bleeding, trauma, seizure, chest pain, breathing difficulty, possible stroke, unknown collapse.

**Branches:**

- Selecting possible stroke inserts the Neurological rapid screen before sensing.
- `Send emergency alert now` bypasses acquisition/risk generation and opens Emergency Alert.
- Standard continuation opens Rapid multimodal sensing.

**Safety rule:** Emergency escalation must never be blocked by an incomplete form.

### 4.5 Neurological rapid screen

**Goal:** Capture brief face, arm, speech, and last-known-well information when stroke signs are selected.

**Required fields for production:** Face asymmetry, arm weakness/drift, speech abnormality, inability to assess, last known well, assessor, and timestamp.

### 4.6 Rapid multimodal sensing

**Goal:** Confirm placement, device readiness, patient contact, signal quality, and acquisition progress.

**Signals represented in the prototype:** ECG, PPG/SpO₂, auscultation, respiration, temperature, perfusion, and estimated blood pressure.

**Required states:**

- Connecting/pairing.
- Ready for placement.
- Acquiring with remaining time/progress.
- Poor contact or poor signal with corrective guidance.
- Channel-specific unavailable state.
- Completed and ready for live review.
- Device disconnected, retry, or manual fallback.

The progress display must reflect real acquisition state in production; it must not be a decorative timer.

### 4.7 Live vitals

**Goal:** Provide a glanceable, continuously updating view of the acquired signals.

**Current prototype data:** ECG Lead II waveform, HR 112 bpm, SpO₂ 96%, temperature 38.1°C, BP estimate 128/84 mmHg, RR 22/min, perfusion index 2.1, and two auscultation tracks.

**Presentation rules:**

- Values use tabular figures where movement could cause visual jitter.
- Each value includes a unit and textual state; color must not be the only status indicator.
- Waveforms prioritize legibility over ornamental effects.
- Stale, disconnected, estimated, artifact, and unavailable readings must be visibly distinct.
- Estimated BP always displays its clinical-confirmation disclaimer.

**Primary action:** Generate risk stratification.

### 4.8 AI risk stratification

**Goal:** Convert the signal set into prioritized triage support with transparent evidence.

**Required information:**

- Priority level.
- Plain-language possible event.
- “Triage support — not a diagnosis” label.
- Short interpretation.
- Supporting findings with values and states.
- Model status/version and timestamp in production.
- Missing or low-quality input warning when applicable.

**Actions:**

- `Send alert to EMS` opens Emergency Alert.
- `Add clinical notes` opens a bottom sheet and returns to the result.
- `Continue monitoring` returns to Live Vitals.

**AI safety requirements:** Never hide uncertainty, fabricate absent measurements, or imply autonomous clinical authority. High-risk visual treatment must remain readable and should not depend on red alone.

### 4.9 Emergency alert and secure sharing

**Goal:** Review the minimum critical case summary and securely distribute it.

**Recipients:** EMS Dispatch, Ambulance Team, and Receiving Hospital.

**Before sending:** Show case ID, risk summary, key vitals, current location, responder identity, and recipient readiness.

**After sending:** Each recipient changes from `READY` to `DELIVERED`; the UI confirms secure sharing and enables `Open active case`.

**Production requirement:** Delivery state must come from server acknowledgements, not optimistic UI alone. Partial failure should identify the affected recipient and provide retry/escalation without duplicating successful deliveries.

### 4.10 Active case

**Goal:** Maintain situational awareness while EMS is dispatched.

**Content:** Case identity, patient descriptor, ETA or completed duration, vital snapshot, and chronological timeline.

**Live path:** Shows the next ambulance-handoff action.  
**History path:** Shows `COMPLETE` and omits the handoff action.

### 4.11 Ambulance handoff

**Goal:** Transfer the same record to the ambulance team without re-entry.

**Transfer methods represented:** NFC tap and QR code.  
**Confirmation:** `Confirm handoff` changes the stage to completed and enables Receiving Hospital.

**Production requirement:** NFC/QR must transfer a short-lived, revocable reference—not raw patient data in plain text. The sender and receiver must see matching case identity and explicit success/failure states.

### 4.12 Receiving-hospital handoff

**Goal:** Show the destination and confirm that the receiving organization has the complete case context.

**Information package:** Initial assessment, live vitals/ECG, AI risk support, auscultation recordings, ambulance monitoring, intervention history, and the continuous timeline.

**Completion:** Confirming hospital handoff marks the continuous record as transferred and enables the final timeline.

### 4.13 Continuous timeline

**Goal:** Provide an auditable responder → ambulance → hospital narrative.

Every event should include stage, actor/organization, timestamp, status, and provenance. Production events should be append-only; corrections should create a new event rather than silently replacing history.

### 4.14 Case history

**Goal:** Search and review completed or ongoing cases by case ID or event.

**Current prototype:** Three fixed sample cases with HIGH, MED, and STABLE states. Selecting any item opens the completed case-detail view.

**Production requirements:** Pagination, filters, empty/loading/error states, offline cache policy, role-based visibility, and locale-aware dates/times.

### 4.15 Device

**Goal:** Confirm whether Medivue One can safely acquire data.

**Content:** Device name/ID, connection, channel readiness, battery, sensor health, firmware, storage, and last self-test.

**Production requirements:** Pair/unpair, reconnect, firmware policy, calibration status, self-test details, channel diagnostics, battery warnings, and permission guidance.

### 4.16 Settings and sign out

**Available settings:** Light/dark appearance, English, Indonesian, Arabic, Urdu, About, and Sign out.

Changing language or theme updates the active app immediately. Sign out returns to Authorized Access.

## 5. Visual design system

### 5.1 Visual direction

The interface combines restrained gradients, soft glass surfaces, and subtle dot fields. These effects support the brand's “many signals converging into one view” idea; they must not compete with clinical content.

- **Gradient:** Reserved for brand moments, connected-device hero surfaces, primary actions, and high-emphasis cards.
- **Glass:** Used for floating/navigation and grouped information surfaces where the background remains legible.
- **Dots:** Low-opacity atmospheric texture only. Never place high-density dots behind small text or waveforms.
- **Risk colors:** Semantic, not decorative. Red = high priority/error, amber = attention, green = positive/complete, blue = active/information, teal = sensing/live.

### 5.2 Brand palette

| Token | Light | Dark | Use |
|---|---|---|---|
| Canvas | `#F2F6FC` | `#07111F` | App and system-bar background |
| On-surface | `#101820` | `#F7FAFF` | Primary text/icons |
| Glass | translucent white | `#1A2940` translucent | Standard glass cards/navbar |
| Glass strong | near-opaque white | `#1B2B43` | Inputs and stronger grouped surfaces |
| Muted | `#5D6C80` | `#B8C5D8` | Secondary text |
| Signal blue | `#1677FF` | `#67A9FF` | Primary action/selection |
| Vital teal | `#00A99D` | `#39D3C4` | Live sensing/status |
| Deep blue | `#0A3D91` | `#3E82EB` | Brand depth |
| Positive | `#43A82C` | `#78D75D` | Ready/complete/good |
| Attention | `#D98508` | `#FFB64D` | Elevated/needs attention |
| Error/high risk | `#D92D20` | `#FF7068` | Error/high priority |

The primary brand gradient runs from deep blue → signal blue → vital teal → life green. High-risk cards use a separate red → orange gradient and must retain explicit text/icon labels.

### 5.3 Typography

**Primary family:** Plus Jakarta Sans variable font, bundled locally.

| Role | Size | Weight | Line height | Typical use |
|---|---:|---:|---:|---|
| Display small | 34 | 700 | 1.12 | Welcome statement |
| Headline medium | 26 | 700 | 1.18 | Screen title |
| Headline small | 21 | 700 | 1.25 | Card/flow heading |
| Title large | 18 | 700 | 1.30 | Important value/title |
| Title medium | 15 | 600 | 1.35 | Row and card title |
| Body large | 16 | regular | 1.55 | Introductory copy |
| Body medium | 14 | regular | 1.50 | Standard content |
| Body small | 12 | regular | 1.45 | Metadata/disclaimer |
| Label | 10–14 | 600–800 | contextual | Buttons, chips, navigation |

Rules:

- Use sentence case for normal labels; reserve uppercase for short metadata/status.
- Use tabular figures for vitals, percentages, timers, and data columns.
- Do not encode hierarchy with color alone; combine size, weight, spacing, and labels.
- Allow wrapping for important content. Ellipsis is acceptable only for compact navigation/chip labels with an accessible full label.

### 5.4 Layout and spacing

- Base spacing follows a 4/8 dp rhythm.
- Standard phone gutter: 20 dp; floating navigation side inset: 16 dp.
- Common section gaps: 12, 14, 16, 18, 22, 24, and 32 dp.
- Input radius: 16 dp; cards typically 20–24 dp; navigation bar 32 dp; pills use a fully rounded radius.
- Interactive targets must be at least 48 × 48 dp on Android and 44 × 44 pt on iOS.
- Respect status bar, cutout, home indicator, keyboard, and system gesture areas.
- Screens scroll vertically when content does not fit. Fixed navigation must never hide the final control.
- Validate at minimum on 375 dp portrait and phone landscape; expand content width deliberately on tablets.

### 5.5 Liquid-glass navigation

- Overall navigation layer height: 94 dp, including the floating action region.
- Glass bar height: 74 dp with 32 dp radius.
- Material: 28 px/dp backdrop blur, translucent semantic glass color, bright top-edge highlight, subtle vertical sheen, border, and contextual shadow.
- Floating Assess control: 68 dp visual circle inside an 86 × 94 dp interaction region, extending 20 dp above the bar.
- Assess remains solid brand-gradient over glass to preserve contrast and hierarchy.
- Press/hold feedback begins immediately: destination scale to approximately 0.94; Assess scale to approximately 0.91, stronger glow, and moving specular highlight.
- Commit of Assess may trigger one medium haptic. Routine tab changes should not vibrate.
- Reduced-motion preference removes transform timing while preserving color/state feedback.

### 5.6 Core components

- **BrandScaffold:** Themed canvas, glows, dot field, safe areas, optional app bar and bottom navigation.
- **GlassCard:** Standard grouped-content surface; optional tap behavior.
- **GradientCard:** High-emphasis branded or risk surface.
- **PrimaryButton:** One dominant action; gradient or semantic danger treatment.
- **SecondaryButton/TextButton:** Supporting or reversible action.
- **StatusChip:** Short status plus optional icon; status must remain understandable without color.
- **LabeledIconRow:** Icon, label, value, and optional trailing status.
- **SignalChannel:** Compact channel/readiness representation.
- **Waveform:** Clinical signal visualization with restrained decoration.

Components should be reused from `lib/core/widgets/brand_widgets.dart`; avoid creating visually equivalent one-off variants inside feature screens.

## 6. Motion and feedback

- Respond visually on pointer/touch down, not only after release.
- Press animations should affect scale, opacity, glow, or elevation without changing layout bounds.
- Typical micro-feedback: 100–180 ms. Route changes use the platform-appropriate transition already defined by the theme.
- Animations must be interruptible and return cleanly after cancel/drag-away.
- Haptics are reserved for meaningful commits, confirmations, or critical state changes.
- Avoid decorative looping motion in emergency workflows.
- With reduced motion enabled, use immediate state changes or short fades; do not remove essential feedback.

## 7. Light and dark themes

- Light and dark modes share the same information hierarchy and component geometry.
- Dark mode is purpose-designed using lighter/desaturated semantic colors; it is not a simple inversion.
- App and system bars use the theme canvas so transparent regions never reveal a black platform default in light mode.
- Primary/secondary normal text should meet at least 4.5:1 contrast; meaningful icons and control boundaries at least 3:1.
- Glass opacity, border, and shadow must be checked independently in both modes.
- High-risk, attention, selected, disabled, pressed, and completed states require parity across themes.

## 8. Localization and RTL

Supported locales:

| Language | Code | Direction |
|---|---|---|
| English | `en` | LTR |
| Bahasa Indonesia | `id` | LTR |
| Arabic | `ar` | RTL |
| Urdu | `ur` | RTL |

Rules:

- All user-facing production copy must use localization keys; remaining hard-coded prototype strings must be migrated before release.
- Layout should use directional APIs such as `EdgeInsetsDirectional`, `AlignmentDirectional`, and start/end alignment.
- Navigation order mirrors through global `Directionality`; semantic meaning and case chronology do not change.
- Icons that imply direction should mirror when appropriate; universal clinical/device icons should not.
- Dates, times, numbers, and measurement units must be locale-aware while preserving clinical clarity.
- Test long Indonesian labels and Arabic/Urdu glyph shaping at larger text sizes.

## 9. Accessibility requirements

- Screen-reader order follows visual order.
- Icon-only controls require localized semantic labels.
- Decorative shapes, dots, glows, and repeated icons are excluded from semantics.
- Selected, expanded, disabled, recording, delivered, and completed states are announced.
- Color is never the only indicator of risk, signal state, or completion.
- Text scaling must not hide primary actions or critical measurements.
- Touch targets meet platform minimums and maintain at least 8 dp spacing where practical.
- Focused controls must not be hidden behind the keyboard, bottom sheet, or floating navbar.
- Form errors appear near their fields and provide a concrete recovery action.
- Waveforms and charts require a text summary of the clinically relevant state.

## 10. State and data model boundaries

### Core entities

- `User/Responder`: identity, role, certification, organization, permissions.
- `Organization`: EMS, ambulance operator, clinic, hospital, event team, or another care organization.
- `Facility`: physical receiving/operational location.
- `Device`: identity, pairing, firmware, battery, self-test, channel health.
- `EmergencyCase`: case ID, timestamps, patient descriptor, location, stage, ownership.
- `InitialAssessment`: responsiveness, airway, breathing, findings, neurological screen.
- `SignalSession`: channel availability, samples, quality, timestamps, device provenance.
- `VitalObservation`: type, value, unit, method, confidence/quality, timestamp.
- `RiskAssessment`: priority, interpretation, supporting findings, limitations, model version.
- `AlertDelivery`: recipient, delivery status, acknowledgement, retry metadata.
- `Handoff`: sender, receiver, method, confirmation, timestamp.
- `TimelineEvent`: immutable case event with actor and provenance.

### Suggested case stages

`draft → initial_check → sensing → live_monitoring → risk_ready → alerting → active → ambulance_handoff → hospital_handoff → completed`

Additional terminal/exception states should include `cancelled`, `expired`, `transfer_failed`, and `requires_review`.

### Integration rule

Widgets consume view models/state and do not call device transports, AI models, databases, or HTTP clients directly. Future integrations should sit behind replaceable interfaces/repositories so prototype data can be removed without redesigning screens.

## 11. Required non-happy paths

Production work is incomplete until these states are designed and tested:

- No network / slow network / request timeout.
- Authentication expired or permission denied.
- Device not found, pairing rejected, disconnected, low battery, overheating, storage full.
- Poor patient contact, artifact, missing channel, acquisition interrupted.
- Risk service unavailable, low confidence, incompatible/missing input.
- Alert partially delivered, rejected, duplicated, or unacknowledged.
- NFC unavailable, QR expired, handoff mismatch, receiving device offline.
- Case conflict after offline reconciliation.
- Empty history, no search result, pagination failure.
- Unsupported locale content or text overflow.

Every error message should state what happened, whether data is safe, and what the responder can do next. Critical escalation must retain a manual alternative.

## 12. Privacy, security, and clinical responsibility

- Collect and display only the minimum necessary patient information.
- Encrypt data in transit and at rest; never expose patient data directly in NFC/QR payloads.
- Enforce organization and role-based access.
- Audit access, edits, sharing, acknowledgements, and handoffs.
- Avoid sensitive data in logs, analytics, screenshots, and crash reports.
- Make data provenance and measurement method visible.
- Treat AI output as clinical decision support with human confirmation.
- Estimated measurements must be labeled and clinically confirmed where required.
- Retention, consent, residency, and deletion behavior must be defined per deployment market and applicable regulation before production release.

## 13. Implementation map

| Area | Current source |
|---|---|
| App bootstrap, locale direction, theme selection | `lib/app/medivue_app.dart` |
| Prototype auth/theme/language state | `lib/app/app_controller.dart` |
| Translations | `lib/core/l10n/app_strings.dart` |
| Theme and semantic tokens | `lib/core/theme/app_theme.dart` |
| Reusable branded components | `lib/core/widgets/brand_widgets.dart` |
| Authorized access | `lib/features/auth/welcome_screen.dart` |
| Home | `lib/features/home/home_screen.dart` |
| Shell and liquid-glass navigation | `lib/features/shell/app_shell.dart` |
| Assessment through continuous timeline | `lib/features/assessment/assessment_flow.dart` |
| Case history | `lib/features/history/history_screen.dart` |
| Device status | `lib/features/device/device_screen.dart` |
| Theme/language/sign out | `lib/features/settings/settings_screen.dart` |
| Widget and regression tests | `test/widget_test.dart` |

## 14. Definition of done for a UI/flow change

A change is ready only when:

1. It follows the brand, token, component, and one-primary-action rules.
2. All visible copy is localized in English, Indonesian, Arabic, and Urdu.
3. LTR and RTL behavior is correct.
4. Light and dark themes have independently verified contrast.
5. It works at 375 dp portrait, phone landscape, and a larger/tablet width.
6. It remains usable with increased system text size and reduced motion.
7. Touch targets, semantics, focus order, and status announcements are correct.
8. Loading, empty, failure, retry, offline, and success states are covered where relevant.
9. Clinical limitations and measurement provenance remain visible.
10. Flutter formatting, static analysis, widget tests, and a debug build pass.

## 15. Change governance

- Update this document whenever navigation, case stages, clinical inputs, risk presentation, handoff behavior, language support, or design tokens change.
- Changes to clinical wording, thresholds, risk logic, or escalation behavior require clinical and regulatory review—not only visual approval.
- New visual patterns should first become reusable design-system components unless their use is demonstrably unique.
- Sample data must be clearly distinguishable in engineering and QA builds and must never silently ship as live clinical information.

