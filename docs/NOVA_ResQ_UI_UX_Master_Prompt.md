# NOVA ResQ App — UI/UX Master Prompt

Create a complete high-fidelity mobile UI/UX concept for an emergency medical application called **NOVA ResQ**.

## Project Context

NOVA ResQ is a **Connected Rapid Emergency Assessment System** designed for authorized and trained responders such as doctors, nurses, paramedics, EMTs, certified first responders, and other emergency personnel.

The physical NOVA ResQ device is a compact black multimodal medical sensing device that can remain magnetically attached to the back of a responder’s smartphone when not in use.

When a person collapses, the responder removes the NOVA ResQ device from the phone, places the patient-facing sensor side on the patient, and the device captures multiple physiological signals.

All major sensors are integrated into the NOVA ResQ device itself.

There is **NO separate optical sensor module** and **NO separate SpO₂ accessory**.

The app acts as the digital interface, analysis layer, emergency communication system, and clinical handoff platform.

The core workflow is:

**RESPOND → SENSE → ASSESS → ALERT → HANDOFF**

The key product idea is that the emergency case begins at the point of collapse and continues through:

**Authorized Responder → Ambulance → Hospital**

The patient information should not restart from zero at each handoff.

---

## Core Product Message

**Primary tagline:**  
> One assessment. Every responder informed.

**Secondary tagline:**  
> Sense. Assess. Alert. Handoff.

**Continuity principle:**  
> One patient. One continuous emergency record.

**Long-term vision:**  
> Emergency care should begin the moment someone collapses.

---

## Important Medical Positioning

NOVA ResQ is **NOT** an autonomous diagnostic application.

The app provides:

- triage support
- early risk indication
- physiological monitoring
- emergency workflow support
- secure case handoff

Use phrases such as:

- “Possible Acute Cardiopulmonary Event”
- “Possible Neurological Emergency”
- “High Priority”
- “Risk Detected”
- “Immediate clinical evaluation recommended”
- “Triage Support — Not a Diagnosis”

Never use definitive diagnosis wording such as:

- “Patient has a heart attack”
- “Patient has stroke”

---

## Visual Style

Design a premium modern professional medical interface.

Overall style:

- Apple Health meets professional emergency monitor
- minimal
- calm
- highly readable
- clinically credible
- modern but not futuristic
- not cyberpunk
- no excessive gradients
- no generic admin dashboard aesthetic

### Primary Colors

- Background: `#FFFFFF`
- Secondary background: `#F5F7F5`
- Primary text: `#101412`
- NOVA ResQ Green: `#45B52A` to `#55C92F`
- Borders: `#E4E9E4`

### Clinical Colors

- Green = connected / normal / complete
- Amber = attention
- Red = emergency / high priority
- Blue = oxygenation / informational

Use red sparingly and only for clinically important emergency states.

Typography should feel modern, clean, and clinical.

Use large numbers for vital signs.

Use rounded cards with subtle borders and very light shadows.

Maintain generous whitespace.

---

## Phone Format

Design for modern iPhone and Android screen proportions.

Use responsive mobile layouts.

Create realistic high-fidelity screens.

---

## Main Navigation

Use a bottom navigation system with:

- Home
- Assessment
- Live
- Case
- More

During an active emergency case, navigation can change contextually to:

- Initial Check
- Live Assessment
- Risk
- Handoff

---

# Screen Specifications

## Screen 1 — Splash Screen

Dark black or very dark green background.

Display the NOVA ResQ logo prominently.

- NOVA in white
- ResQ in green

Subtitle:

**Connected Rapid Emergency Assessment System**

Tagline:

> One assessment.  
> Every responder informed.

Keep this screen minimal and premium.

---

## Screen 2 — Authorized Responder Login

White background.

Header:

**Authorized Responder Access**

Fields:

- Email
- Password

Primary button:

**Sign In**

Secondary:

**Use Biometric Login**

Show small trust indicator:

> Secure access for authorized and trained responders.

Optional preview identity:

- Dr. Amelia Tan
- Physician
- City General Hospital

---

## Screen 3 — Home / Device Ready

This is the primary everyday screen.

Header:

**Good afternoon, Dr. Amelia**

Responder role:

- Physician
- Authorized Responder

Main device card:

**NOVA ResQ**

Status:

**READY**

Show:

- Device Connected
- Battery 86%
- Signal Good

Show a small realistic illustration of the black NOVA ResQ device.

Display:

- Device ID
- Firmware
- Last self-check
- Last synchronization

Primary CTA:

**START EMERGENCY ASSESSMENT**

Secondary cards:

- Case History
- Device
- Training
- Settings

Bottom message:

> ResQ is ready when every second matters.

---

## Screen 4 — New Emergency Case

Title:

**New Emergency Case**

Automatically display:

- Case ID
- Current time
- GPS location
- Responder identity
- ResQ Device ID

Primary CTA:

**BEGIN INITIAL CHECK**

Secondary:

**Cancel Case**

Show case status:

**INITIALIZING**

---

## Screen 5 — Initial Check

Create a guided emergency assessment interface.

Use progressive cards.

### Responsiveness

Question:

**Is the patient responsive?**

Options:

- Alert
- Responds to Voice
- Responds to Pain
- Unresponsive

### Airway

Question:

**Is the airway open?**

Options:

- Open
- Possible Obstruction
- Unsure

### Breathing

Options:

- Normal
- Abnormal
- Not Breathing
- Unsure

### Visible Findings

Checkboxes:

- Severe bleeding
- Visible trauma
- Seizure activity
- Chest pain
- Breathing difficulty
- Possible stroke symptoms
- Unknown collapse

Primary CTA:

**CONTINUE TO ResQ SENSING**

Provide an emergency shortcut:

**SEND EMERGENCY ALERT NOW**

---

## Screen 6 — Sense / Acquisition

Title:

**Rapid Multimodal Assessment**

Instruction:

> Remove NOVA ResQ from the phone and place the patient-facing sensor surface on the patient.

Show a clean illustration of the NOVA ResQ device placed on the chest.

Show live statuses:

- Device Connected ✓
- Patient Contact ✓
- Signal Quality GOOD

Measurement channels:

- ECG
- PPG / SpO₂
- Digital Auscultation
- Respiratory Assessment
- Temperature
- Perfusion
- BP Estimation

Show animated acquisition progress.

Target assessment duration:

**30–60 seconds**

### Important

Do **NOT** include any separate optical check step.

SpO₂ and PPG are integrated into NOVA ResQ.

---

## Screen 7 — Live Assessment

This is the main clinical screen.

Header:

**Live Assessment**

Show connection indicators:

- Connected
- Signal Good
- Recording

Large vital cards:

### Heart Rate
**128 bpm**

### SpO₂
**89%**

### Respiratory Rate
**31 /min**

### BP Est.
**92 / 58 mmHg**

### Temperature
**36.7 °C**

### Perfusion Index
**2.1**

Include a realistic live ECG waveform.

Optional:

- PPG waveform

Clinical status:

**ECG Rhythm**  
Irregular rhythm detected

Auscultation:

- Heart sounds recorded
- Lung sounds recorded

Signal quality indicator:

**GOOD**

Show a small disclaimer:

> BP values are estimated unless clinically verified.

---

## Screen 8 — ResQ Intelligence

Create a high-priority risk assessment screen.

Large red clinical card:

**HIGH PRIORITY**

**Possible Acute Cardiopulmonary Event**

Subtext:

**Triage Support — Not a Diagnosis**

Supporting findings:

- HR 128 bpm — High
- SpO₂ 89% — Low
- RR 31/min — High
- BP Est. 92/58 — Low
- ECG — Abnormal rhythm
- Perfusion — Reduced

Clinical interpretation card:

> Early signs suggest physiological instability.  
> Immediate EMS evaluation recommended.

Primary CTA:

**SEND EMERGENCY ALERT**

Secondary:

**Add Clinical Notes**

Third:

**Continue Observation**

---

## Screen 9 — Neurological Rapid Screen

Use only when neurological symptoms are selected.

Title:

**Neurological Rapid Screen**

### Face

Ask patient to smile.

Response:

- Normal
- Asymmetry
- Unable

### Arms

Ask patient to raise both arms.

Response:

- Normal
- Weakness / Drift
- Unable

### Speech

Ask patient to repeat a phrase.

Response:

- Normal
- Abnormal
- Unable

### Time

Fields:

- Symptom Noticed
- Last Known Well

Show status output:

**Possible Acute Neurological Event**

Small label:

> Clinical evaluation required.

---

## Screen 10 — Emergency Alert

Title:

**Emergency Alert**

Display emergency summary.

**HIGH PRIORITY**

**Possible Acute Cardiopulmonary Event**

Vitals:

- HR 128
- SpO₂ 89%
- RR 31
- BP Est. 92/58

Location:

**Current GPS Location**

Responder:

**Dr. Amelia Tan**

Case:

**RSQ-2047**

Recipients:

- EMS Dispatch
- Ambulance Team
- Receiving Hospital

Large button:

**SEND CASE**

After sending show:

- EMS ✓
- Ambulance ✓
- Hospital ✓

Message:

> Emergency case securely shared.

---

## Screen 11 — Active Case

Header:

**Active Emergency Case**

Patient:

**Unknown Patient** or temporary Case ID

Status:

**AMBULANCE DISPATCHED**

ETA:

**6 min**

Display live physiological overview.

Timeline:

- 14:32 — Case created
- 14:33 — Initial assessment started
- 14:34 — ResQ measurement complete
- 14:35 — High-priority risk detected
- 14:35 — EMS notified
- 14:36 — Ambulance accepted

Use a vertical clinical timeline.

---

## Screen 12 — Ambulance Handoff

Title:

**Ambulance Handoff**

Show ambulance:

**Unit EMS-204**

Paramedic:

**Daniel Wong**

Status:

**ResQ Ambulance Dock Detected**

Sync checklist:

- Patient Case ✓
- Initial Vitals ✓
- ECG waveform ✓
- Auscultation recordings ✓
- Responder notes ✓
- Timeline ✓

Primary CTA:

**HANDOFF CASE**

After completion:

**HANDOFF COMPLETE**

Subtext:

> Ambulance team now continues the same emergency case.

Show ability to append:

- 12-lead ECG
- NIBP
- EtCO₂
- Oxygen
- Medication
- Intervention

---

## Screen 13 — Hospital Handoff

Title:

**Receiving Hospital**

Hospital:

**City General Hospital**

Department:

**Emergency Department**

Status:

**PATIENT EXPECTED**

ETA:

**8 minutes**

Information received:

- Initial ResQ Assessment ✓
- Vitals ✓
- ECG ✓
- Risk Stratification ✓
- Ambulance Monitoring ✓
- Intervention History ✓
- Case Timeline ✓

Primary CTA:

**COMPLETE HOSPITAL HANDOFF**

Final confirmation:

> One continuous emergency record successfully transferred.

---

## Screen 14 — Continuous Case Timeline

Create a premium timeline screen.

Title:

**ONE PATIENT.  
ONE CONTINUOUS EMERGENCY RECORD.**

Show chronological events from:

**First responder → Ambulance → Hospital**

Examples:

- 14:32 — Collapse identified
- 14:33 — ResQ case initiated
- 14:34 — Physiological assessment completed
- 14:35 — High-priority risk detected
- 14:36 — Ambulance accepted case
- 14:42 — Paramedic arrived
- 14:44 — 12-lead ECG acquired
- 14:48 — Oxygen administered
- 14:56 — Hospital notified
- 15:03 — Patient arrived at ED

Color-code sources:

- Responder
- ResQ
- Ambulance
- Hospital

---

## Screen 15 — Device Status

Title:

**NOVA ResQ Device**

Show realistic product card.

Information:

- Device ID
- Connection
- Battery
- Firmware
- Sensor Health
- Signal Status
- Storage
- Last Self-Test
- Last Verification

Sensors:

- ECG
- PPG / SpO₂
- Digital Auscultation
- Temperature
- Motion / Contact

Status:

**All Systems Ready**

---

## Screen 16 — Dock Management

Title:

**ResQ Dock**

Tabs:

- Ambulance Dock
- Hospital Dock

Show:

- Dock Connected
- Charging
- Case Synchronization
- Device Health
- Data Transfer

Hospital future functions:

- Sensor verification
- Calibration
- Firmware update
- Fleet management

Use a realistic render of the dock beside a professional patient monitor.

---

## Screen 17 — Case History

Create a simple clinical list.

Example cards:

### Case RSQ-2047
- HIGH PRIORITY
- Possible Cardiopulmonary Event
- 30 Aug 2026
- 14:32

### Case RSQ-2041
- STABLE
- Fall / Trauma
- 28 Aug 2026
- 11:04

Allow tap to open timeline.

---

# Design System

Create reusable components:

- `VitalCard`
- `StatusChip`
- `WaveformCard`
- `EmergencyAlertCard`
- `CaseTimelineItem`
- `DeviceStatusCard`
- `ResponderCard`
- `DockStatusCard`
- `RiskFindingRow`
- `ClinicalPrimaryButton`
- `ClinicalSecondaryButton`

Buttons should be large and easy to press in emergency conditions.

Keep text readable even when used quickly.

Minimum touch targets should feel appropriate for emergency use.

---

# UX Principles

1. One major decision per screen.
2. Avoid unnecessary confirmation steps.
3. Emergency actions must remain visible.
4. Clinical data must be readable at a glance.
5. Never hide critical vitals behind menus.
6. The workflow should be usable with one hand where possible.
7. Use large touch targets.
8. Avoid dense tables.
9. Use progressive disclosure.
10. Always show connection and signal quality during sensing.
11. Keep emergency alert accessible.
12. Clearly distinguish:
   - normal
   - attention
   - high priority

---

# Output Requirements

Generate a complete high-fidelity UI/UX system showing:

1. Full end-to-end user journey
2. At least 12 mobile screens
3. Component library
4. Typography hierarchy
5. Color palette
6. Button styles
7. Clinical cards
8. Navigation system
9. Emergency workflow
10. ResQ device integration
11. Ambulance handoff
12. Hospital handoff
13. Case timeline

Use realistic sample clinical data.

The final design must feel like a credible professional emergency medical product, not a wellness app.

Maintain NOVA ResQ green branding consistently.

Do not create any separate SpO₂ sensor accessory.

Do not create a separate optical check stage.

All sensing happens through the main NOVA ResQ device.

---

## Optional Style Directive

Use a bright white clinical interface with dark navy/black typography, NOVA ResQ green accents, thin gray borders, rounded cards, generous whitespace, and compact professional medical-monitor styling.

Avoid excessive illustration.

Prioritize real interface components, large vital-sign values, realistic ECG waveforms, and highly structured emergency workflows.
