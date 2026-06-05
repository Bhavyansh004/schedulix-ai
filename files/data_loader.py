"""
Schedulix AI — Data Loader
Reads and validates all CSV input files and assembles a University object.
Module 1: BuildUniversityFromCSV
"""

import os
import csv
import logging
from datetime import date, time, timedelta
from typing import List, Dict, Tuple

from models import (
    University, Promotion, Group, Subject,
    Teacher, Room, Timeslot
)

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
log = logging.getLogger(__name__)

SLOT_DURATION_HOURS = 1.5   # each timeslot is 90 minutes


def _parse_date(s: str) -> date:
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y"):
        try:
            from datetime import datetime
            return datetime.strptime(s.strip(), fmt).date()
        except ValueError:
            continue
    raise ValueError(f"Cannot parse date: {s!r}")


def _parse_time(s: str) -> time:
    for fmt in ("%H:%M", "%H%M"):
        try:
            from datetime import datetime
            return datetime.strptime(s.strip(), fmt).time()
        except ValueError:
            continue
    raise ValueError(f"Cannot parse time: {s!r}")


def _read_csv(path: str) -> List[Dict]:
    if not os.path.exists(path):
        raise FileNotFoundError(f"Required file not found: {path}")
    with open(path, newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


# ── Module 1: BuildUniversityFromCSV ─────────────────────────────────────────

def build_university(data_dir: str) -> University:
    """
    Reads all CSV files from data_dir and assembles a University object.

    Expected files:
        University.csv, Subjects.csv, Rooms.csv, Teachers.csv,
        TeacherAvailability.csv, Promotions.csv, Timeslots.csv
    """
    log.info("Loading data from: %s", data_dir)

    def path(name):
        return os.path.join(data_dir, name)

    # ── 1. University meta ───────────────────────────────────────────────────
    uni_rows = _read_csv(path("University.csv"))
    uni_row = uni_rows[0]
    uni_name = uni_row["name"].strip()
    start_date = _parse_date(uni_row["start_date"])
    total_days = int(uni_row["total_days"])
    log.info("University: %s | Start: %s | Days: %d", uni_name, start_date, total_days)

    # ── 2. Timeslots ─────────────────────────────────────────────────────────
    ts_rows = _read_csv(path("Timeslots.csv"))
    time_ranges: List[Tuple[time, time]] = []
    for row in ts_rows:
        start_t = _parse_time(row["start"])
        end_t = _parse_time(row["end"])
        time_ranges.append((start_t, end_t))
    log.info("Timeslots per day: %d", len(time_ranges))

    # Build flat list of all (calendar_date, timeband) slots
    all_timeslots: List[Timeslot] = []
    slot_idx = 0
    current = start_date
    days_counted = 0
    while days_counted < total_days:
        weekday = current.weekday()   # 0=Mon, 6=Sun
        if weekday < 5:               # Mon–Fri only (weekends blocked later via constraint)
            for slot_in_day, (st, et) in enumerate(time_ranges):
                all_timeslots.append(Timeslot(
                    index=slot_idx,
                    date=current,
                    start=st,
                    end=et,
                    day_index=weekday,
                    slot_in_day=slot_in_day,
                ))
                slot_idx += 1
            days_counted += 1
        current += timedelta(days=1)

    log.info("Total timeslot slots: %d", len(all_timeslots))

    # ── 3. Rooms ─────────────────────────────────────────────────────────────
    room_rows = _read_csv(path("Rooms.csv"))
    rooms: List[Room] = []
    for i, row in enumerate(room_rows):
        rooms.append(Room(
            index=i,
            name=row["name"].strip(),
            room_type=row.get("type", "default").strip().lower(),
        ))
    log.info("Rooms loaded: %d", len(rooms))

    # ── 4. Subjects ──────────────────────────────────────────────────────────
    subj_rows = _read_csv(path("Subjects.csv"))
    all_subjects: List[Subject] = []
    promotion_subject_dict: Dict[str, List[Subject]] = {}
    for i, row in enumerate(subj_rows):
        promo = row["promotion"].strip()
        subj = Subject(
            index=i,
            subject_id=row["subject_id"].strip(),
            name=row["name"].strip(),
            promotion=promo,
            hours=int(row["hours"]),
            colour=row.get("colour", "#6366f1").strip(),
        )
        all_subjects.append(subj)
        promotion_subject_dict.setdefault(promo, []).append(subj)
    log.info("Subjects loaded: %d across promotions: %s",
             len(all_subjects), list(promotion_subject_dict.keys()))

    # ── 5. Teacher Availability ───────────────────────────────────────────────
    # Build weekly binary matrix then expand over semester
    teacher_avail_map: Dict[str, List[int]] = {}   # teacher_id -> [absolute slot indices]

    avail_path = path("TeacherAvailability.csv")
    if os.path.exists(avail_path):
        avail_rows = _read_csv(avail_path)
        # CSV format: teacher_id, then one column per (day_index, slot_index) named "D{d}_S{s}"
        # e.g. D0_S0 = Monday slot 0, D1_S2 = Tuesday slot 2
        for row in avail_rows:
            tid = row["teacher_id"].strip()
            available_weekly: List[Tuple[int, int]] = []   # (day_index, slot_in_day)
            for col, val in row.items():
                if col.startswith("D") and "_S" in col:
                    try:
                        parts = col[1:].split("_S")
                        d_idx = int(parts[0])
                        s_idx = int(parts[1])
                        if str(val).strip() == "1":
                            available_weekly.append((d_idx, s_idx))
                    except (ValueError, IndexError):
                        continue

            # Expand weekly pattern to absolute slot indices
            abs_slots = []
            for ts in all_timeslots:
                if (ts.day_index, ts.slot_in_day) in available_weekly:
                    abs_slots.append(ts.index)
            teacher_avail_map[tid] = abs_slots
        log.info("Teacher availability loaded for %d teachers", len(teacher_avail_map))
    else:
        log.warning("TeacherAvailability.csv not found — all teachers marked available for all slots.")

    # ── 6. Teachers ──────────────────────────────────────────────────────────
    teacher_rows = _read_csv(path("Teachers.csv"))
    teachers: List[Teacher] = []
    for i, row in enumerate(teacher_rows):
        tid = row["teacher_id"].strip()
        subject_ids = [s.strip() for s in row["subject_ids"].split("-") if s.strip()]
        avail = teacher_avail_map.get(tid, [ts.index for ts in all_timeslots])
        teachers.append(Teacher(
            index=i,
            teacher_id=tid,
            name=row["name"].strip(),
            subject_ids=subject_ids,
            availability_slots=avail,
        ))
    log.info("Teachers loaded: %d", len(teachers))

    # ── 7. Promotions & Groups ───────────────────────────────────────────────
    promo_rows = _read_csv(path("Promotions.csv"))
    promotions: List[Promotion] = []
    for row in promo_rows:
        promo_name = row["promotion"].strip()
        group_names = [v.strip() for k, v in row.items() if k != "promotion" and v.strip()]
        groups = [Group(name=g, promotion=promo_name) for g in group_names]
        subjects = promotion_subject_dict.get(promo_name, [])
        promotions.append(Promotion(name=promo_name, groups=groups, subjects=subjects))
    log.info("Promotions loaded: %s",
             {p.name: len(p.groups) for p in promotions})

    university = University(
        name=uni_name,
        start_date=start_date,
        total_days=total_days,
        promotions=promotions,
        rooms=rooms,
        teachers=teachers,
        timeslots=all_timeslots,
    )
    log.info("University object built: %s", university)
    return university
