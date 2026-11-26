# ArthSajag (अर्थसजग): Android Application

**Status:** Architecture Blueprint Established · Implementation Deferred to Post-G4 Validation  
**Target:** Low-to-mid-tier Android devices across Tier 1/2/3, semi-urban, and rural India.

---

## 1. Architectural Principles

ArthSajag is an **offline-first, account-free, privacy-by-design borrower awareness companion**. It is intentionally architected to eliminate server-side PII liability and run deterministically on low-end hardware.

### Technology Stack Blueprint

| Layer | Selection | Justification |
| :--- | :--- | :--- |
| **Language & UI** | **Kotlin + Jetpack Compose** | Small download size (~4–7 MB via AAB language splits + R8), low RAM overhead, instant cold start. |
| **Decision Engine** | **Pre-populated Room (SQLite WAL) + State Machine** | 100% offline Situation Navigator (`Learn → Understand → Check → Prepare → Next step`) with zero AI hallucination. |
| **Regulatory Updates** | **Signed Versioned Content Packs via Static CDN + `WorkManager`** | Small (~50 KB) atomic delta updates decoupled from Play Store release cycles (ahead of RBI 2027 amendments). |
| **Local Evidence Workspace** | **SQLCipher (AES-256) on local Room DB** | On-device encrypted documentation of loan notices/records; zero cloud sync. |
| **Report Export** | **Native `android.graphics.pdf.PdfDocument`** | 0 KB added APK weight; generates offline PDF checklists and dispute summaries. |
| **Permissions** | **Zero Runtime Permissions** | Only `android.permission.INTERNET` for delta packs. No contacts, SMS, phone logs, camera, or location. |

---

## 2. Target Directory Structure (Upon Implementation)

```text
android-src/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/org/arthsajag/
│   │   │   │   ├── core/           # State machine, database, content pack parser
│   │   │   │   ├── data/           # Room entities, DAOs, pre-populated SQLite DB
│   │   │   │   ├── ui/             # Jetpack Compose screens, theme, components
│   │   │   │   └── worker/         # WorkManager background delta pack sync
│   │   │   ├── res/                # Localized strings (en, hi, mr), vector drawables
│   │   │   └── AndroidManifest.xml
│   └── build.gradle.kts
├── build.gradle.kts
└── settings.gradle.kts
```

Refer to [`docs/architecture/arthsajag_tech_stack_mockup_action_plan.md`](../docs/architecture/arthsajag_tech_stack_mockup_action_plan.md) for full architecture guardrails.
