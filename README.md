# 🧠 Schedulix AI — Automated Timetable Generator

> AI-powered academic timetable generator that produces conflict-free, optimized schedules using Constraint Programming and Google OR-Tools CP-SAT Solver.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![OR-Tools](https://img.shields.io/badge/Google_OR--Tools-CP--SAT-4285F4?style=flat&logo=google&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-UI-38B2AC?style=flat&logo=tailwind-css&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

---

## 📌 Overview

Schedulix AI solves one of higher education's most complex operational problems — academic timetable generation. What takes human coordinators **3–5 working days** and often still results in conflicts, Schedulix AI completes in **under 2 minutes**, producing a fully optimized, conflict-free semester schedule.

The system models timetable generation as a **Constraint Satisfaction Problem (CSP)** and uses the **Google OR-Tools CP-SAT Solver** to handle hundreds of decision variables and thousands of institutional rules simultaneously.

### Key Results (Full ESILV Test Instance)

| Metric | Value |
|---|---|
| Subjects | 18 |
| Faculty Members | 12 |
| Classrooms | 6 |
| Semester Duration | 60 days |
| Decision Variables | 564 |
| Total Constraints | 34,926 |
| Solving Time | ~125 seconds |
| Scheduling Conflicts | **0** |

---

## ✨ Features

- **Zero-conflict timetable generation** — hard constraints are guaranteed to be satisfied
- **Smart constraint modeling** — separates hard (must-satisfy) and soft (optimize) constraints
- **Faculty availability handling** — respects individual teacher schedules
- **Classroom management** — assigns rooms based on type, capacity, and availability
- **Online session cap** — enforces a 30% limit on online sessions per subject
- **Lunch break guarantee** — every student group gets at least one free lunch slot daily
- **Weekend blackout** — automatically blocks Saturday afternoons and Sundays
- **Soft constraint optimization** — minimizes gaps, late slots, and campus return trips
- **Excel export** — generates teacher-wise, room-wise, and subject-wise timetables
- **Post-generation intelligence report** — detailed penalty breakdown and resource utilization stats
- **Web dashboard** — HTML/JS/Tailwind UI for managing courses, faculty, rooms, and viewing schedules

---

## 🗂️ Project Structure

```
schedulix-ai/
│
├── README.md
├── LICENSE
├── .gitignore
│
├── scheduler/                  # Core scheduling engine (Python + OR-Tools)
│   ├── main.py                 # Entry point — run this
│   ├── models.py               # Data classes: University, Subject, Teacher, Room, etc.
│   ├── data_loader.py          # Reads and validates all CSV input files
│   ├── constraint_model.py     # Hard & soft constraint definitions (CP-SAT model)
│   ├── solver.py               # Solver execution & schedule materialisation
│   ├── report.py               # Intelligence report + Excel export
│   └── requirements.txt
│
├── frontend/                   # Web dashboard (HTML + Vanilla JS + Tailwind CSS)
│   ├── index.html
│   ├── script.js
│   └── stylie.css
│
└── sample_data/                # Sample CSV input files (ESILV instance)
    ├── University.csv
    ├── Subjects.csv
    ├── Rooms.csv
    ├── Teachers.csv
    ├── TeacherAvailability.csv
    ├── Promotions.csv
    └── Timeslots.csv
```

---

## ⚙️ How It Works

```
CSV Input Files
      │
      ▼
Data Preprocessing & Validation
      │
      ▼
Constraint Model (CP-SAT)
  ├── Hard Constraints (must satisfy)
  │     ├── No room overlap
  │     ├── No teacher double-booking
  │     ├── Teacher availability conformance
  │     ├── Lunch break guarantee
  │     ├── Weekend blackout
  │     └── 30% online session cap
  │
  └── Soft Constraints (minimize penalties)
        ├── Daily load balancing
        ├── Weekly subject spreading
        ├── Gap minimization
        ├── Campus return minimization
        └── Late slot minimization
      │
      ▼
Google OR-Tools CP-SAT Solver
      │
      ▼
Optimized Timetable → Excel Export + Intelligence Report
```

---

## 📥 Input Format

The scheduler reads 7 CSV files from a data directory:

| File | Description |
|---|---|
| `University.csv` | Institution name, semester start date, total days |
| `Subjects.csv` | Subject ID, name, promotion year, credit hours, colour |
| `Rooms.csv` | Room name and type (default / lab / amphitheatre / online) |
| `Teachers.csv` | Teacher ID, name, hyphen-separated subject IDs they can teach |
| `TeacherAvailability.csv` | Weekly binary matrix — `D{day}_S{slot}` columns, 1 = available |
| `Promotions.csv` | Group names mapped to their promotion year |
| `Timeslots.csv` | Allowed daily time bands (start and end in HH:MM format) |

Sample files for the ESILV test instance are included in `sample_data/`.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+

### Install dependencies

```bash
pip install -r scheduler/requirements.txt
```

### Run the scheduler

```bash
cd scheduler
python main.py --data ../sample_data/ --output timetable.xlsx
```

### Options

```
--data        Path to CSV input folder   (default: ./sample_data)
--output      Output Excel file path     (default: schedule.xlsx)
--time-limit  Solver time limit seconds  (default: 300)
```

### Open the dashboard

Open `frontend/index.html` directly in any browser — no server needed.

---

## 📊 Performance Across Test Scenarios

| Scenario | Groups | Subjects | Decision Variables | Constraints | Solving Time | Conflicts |
|---|---|---|---|---|---|---|
| Small | 2 | 6 | 126 | 4,312 | 3.2s | **0** |
| Medium | 2 | 12 | 248 | 11,487 | 18.7s | **0** |
| Full ESILV | 3 | 18 | 564 | 34,926 | 124.6s | **0** |

---

## 📤 Outputs

- `schedule.xlsx` — full tabular timetable (group, subject, teacher, room, date, time)
- Per-teacher filtered schedule sheets
- Group statistics sheet
- Console intelligence report with conflict detection and resource utilization

---

## 🔮 Future Scope

- [ ] Real-time dynamic rescheduling (teacher absence, room changes)
- [ ] Machine learning integration for predictive scheduling
- [ ] Mobile application for student and faculty timetable access
- [ ] Multi-campus scheduling with travel time constraints
- [ ] Cloud deployment
- [ ] Department-level custom constraint policies

---

## 📄 License

MIT License — see [LICENSE](LICENSE)

---

> B.Tech Final Year Project — D Y Patil International University, Akurdi, Pune (2025–26)
