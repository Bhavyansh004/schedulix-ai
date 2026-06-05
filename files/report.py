"""
Schedulix AI — Intelligence Report & Excel Export
Module 6: Post-Generation Intelligence Report
Generates conflict analysis, resource utilisation stats, and Excel workbooks.
"""

import logging
from collections import defaultdict
from typing import List, Dict

from models import Course, University

log = logging.getLogger(__name__)

try:
    import openpyxl
    from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    EXCEL_AVAILABLE = True
except ImportError:
    EXCEL_AVAILABLE = False
    log.warning("openpyxl not installed — Excel export disabled. Run: pip install openpyxl")


# ── Intelligence Report ───────────────────────────────────────────────────────

def generate_report(courses: List[Course], university: University):
    """Prints a detailed post-generation intelligence report to stdout."""

    print("\n" + "=" * 70)
    print("  SCHEDULIX AI — POST-GENERATION INTELLIGENCE REPORT")
    print("=" * 70)

    # ── Conflict Detection ───────────────────────────────────────────────────
    room_overlaps = []
    teacher_overlaps = []

    for i, ci in enumerate(courses):
        for j, cj in enumerate(courses):
            if j <= i:
                continue
            if ci.timeslot.index == cj.timeslot.index:
                if (ci.room.name == cj.room.name and not ci.room.is_online):
                    room_overlaps.append((ci, cj))
                if ci.teacher.name == cj.teacher.name:
                    teacher_overlaps.append((ci, cj))

    print(f"\n{'─'*40}")
    print(f"  CONFLICT SUMMARY")
    print(f"{'─'*40}")
    print(f"  Room Overlaps   : {len(room_overlaps)}")
    print(f"  Teacher Overlaps: {len(teacher_overlaps)}")

    if room_overlaps:
        print("\n  [!] Room Conflicts:")
        for ci, cj in room_overlaps[:5]:
            print(f"      {ci.room.name} @ {ci.timeslot} → {ci.subject.name} & {cj.subject.name}")

    if teacher_overlaps:
        print("\n  [!] Teacher Conflicts:")
        for ci, cj in teacher_overlaps[:5]:
            print(f"      {ci.teacher.name} @ {ci.timeslot} → {ci.subject.name} & {cj.subject.name}")

    if not room_overlaps and not teacher_overlaps:
        print("  ✓ Zero conflicts detected — all hard constraints satisfied!")

    # ── Resource Utilisation ─────────────────────────────────────────────────
    room_util: Dict[str, int] = defaultdict(int)
    teacher_util: Dict[str, int] = defaultdict(int)

    for c in courses:
        room_util[c.room.name] += 1
        teacher_util[c.teacher.name] += 1

    total_slots = len(university.timeslots)

    print(f"\n{'─'*40}")
    print(f"  RESOURCE UTILISATION")
    print(f"{'─'*40}")
    print(f"\n  Classrooms ({len(university.rooms)} total):")
    for room in university.rooms:
        count = room_util.get(room.name, 0)
        pct = (count / total_slots * 100) if total_slots > 0 else 0
        bar = "█" * int(pct / 5)
        print(f"    {room.name:<15} {count:>4} sessions  {pct:5.1f}%  {bar}")

    print(f"\n  Faculty ({len(university.teachers)} members):")
    for teacher in university.teachers:
        count = teacher_util.get(teacher.name, 0)
        avail = len(teacher.availability_slots) or total_slots
        pct = (count / avail * 100) if avail > 0 else 0
        print(f"    {teacher.name:<25} {count:>4} sessions  {pct:5.1f}% utilisation")

    # ── Gap Analysis ─────────────────────────────────────────────────────────
    print(f"\n{'─'*40}")
    print(f"  GAP ANALYSIS (sample — first 5 instances)")
    print(f"{'─'*40}")

    slots_per_day = university.slots_per_day()
    gap_count = 0
    shown = 0

    group_day_slots: Dict[str, Dict[int, List[int]]] = defaultdict(lambda: defaultdict(list))
    for c in courses:
        day_idx = c.timeslot.index // slots_per_day
        group_day_slots[c.group.name][day_idx].append(c.timeslot.slot_in_day)

    for gname, days in group_day_slots.items():
        for day_idx, slot_positions in days.items():
            if len(slot_positions) < 2:
                continue
            slot_positions_sorted = sorted(set(slot_positions))
            first, last = slot_positions_sorted[0], slot_positions_sorted[-1]
            occupied = set(slot_positions_sorted)
            gaps = [s for s in range(first + 1, last) if s not in occupied]
            if gaps:
                gap_count += len(gaps)
                if shown < 5:
                    print(f"  Group {gname} | Day {day_idx+1} | Gap slots: {gaps}")
                    shown += 1

    print(f"\n  Total gap slots across all groups: {gap_count}")

    # ── Schedule Statistics ───────────────────────────────────────────────────
    print(f"\n{'─'*40}")
    print(f"  SCHEDULE STATISTICS")
    print(f"{'─'*40}")
    print(f"  Total sessions generated : {len(courses)}")
    print(f"  Unique groups scheduled  : {len(set(c.group.name for c in courses))}")
    print(f"  Unique subjects covered  : {len(set(c.subject.name for c in courses))}")
    print(f"  Unique teachers used     : {len(set(c.teacher.name for c in courses))}")
    print(f"  Unique rooms used        : {len(set(c.room.name for c in courses))}")

    online_count = sum(1 for c in courses if c.room.is_online)
    online_pct = (online_count / len(courses) * 100) if courses else 0
    print(f"  Online sessions          : {online_count} ({online_pct:.1f}%)")

    print("\n" + "=" * 70)
    print("  END OF INTELLIGENCE REPORT")
    print("=" * 70 + "\n")


# ── Excel Export ──────────────────────────────────────────────────────────────

def export_to_excel(courses: List[Course], output_path: str = "schedule.xlsx"):
    """Exports the generated timetable to a formatted Excel workbook."""
    if not EXCEL_AVAILABLE:
        log.error("Cannot export — openpyxl not installed.")
        return

    wb = openpyxl.Workbook()

    # ── Sheet 1: Full Schedule ───────────────────────────────────────────────
    ws = wb.active
    ws.title = "Full Schedule"

    headers = ["Date", "Day", "Time Slot", "Group", "Subject", "Teacher", "Room"]
    _write_header_row(ws, headers)

    sorted_courses = sorted(courses, key=lambda c: (c.timeslot.date, c.timeslot.start, c.group.name))
    for row_idx, c in enumerate(sorted_courses, start=2):
        ws.cell(row_idx, 1, str(c.timeslot.date))
        ws.cell(row_idx, 2, c.timeslot.date.strftime("%A"))
        ws.cell(row_idx, 3, f"{c.timeslot.start.strftime('%H:%M')} - {c.timeslot.end.strftime('%H:%M')}")
        ws.cell(row_idx, 4, c.group.name)
        ws.cell(row_idx, 5, c.subject.name)
        ws.cell(row_idx, 6, c.teacher.name)
        ws.cell(row_idx, 7, c.room.name)

        # Color rows by subject
        fill_color = c.subject.colour.lstrip("#")
        try:
            fill = PatternFill(start_color=fill_color, end_color=fill_color, fill_type="solid")
            for col in range(1, 8):
                ws.cell(row_idx, col).fill = fill
        except Exception:
            pass

    _auto_column_width(ws)

    # ── Sheet 2: Teacher Timetables ──────────────────────────────────────────
    teachers_in_schedule = sorted(set(c.teacher.name for c in courses))
    for teacher_name in teachers_in_schedule:
        safe_name = teacher_name[:28].replace("/", "-")
        ws_t = wb.create_sheet(title=f"T_{safe_name[:20]}")
        _write_header_row(ws_t, ["Date", "Day", "Time", "Subject", "Group", "Room"])
        teacher_courses = sorted(
            [c for c in courses if c.teacher.name == teacher_name],
            key=lambda c: (c.timeslot.date, c.timeslot.start)
        )
        for row_idx, c in enumerate(teacher_courses, start=2):
            ws_t.cell(row_idx, 1, str(c.timeslot.date))
            ws_t.cell(row_idx, 2, c.timeslot.date.strftime("%A"))
            ws_t.cell(row_idx, 3, f"{c.timeslot.start.strftime('%H:%M')}-{c.timeslot.end.strftime('%H:%M')}")
            ws_t.cell(row_idx, 4, c.subject.name)
            ws_t.cell(row_idx, 5, c.group.name)
            ws_t.cell(row_idx, 6, c.room.name)
        _auto_column_width(ws_t)

    # ── Sheet 3: Group Statistics ─────────────────────────────────────────────
    ws_stats = wb.create_sheet(title="Statistics")
    ws_stats.cell(1, 1, "Group Statistics")
    ws_stats.cell(1, 1).font = Font(bold=True, size=12)
    _write_header_row(ws_stats, ["Group", "Total Sessions", "Subjects", "Teachers"], start_row=2)

    groups_in_schedule = sorted(set(c.group.name for c in courses))
    for row_idx, gname in enumerate(groups_in_schedule, start=3):
        group_courses = [c for c in courses if c.group.name == gname]
        ws_stats.cell(row_idx, 1, gname)
        ws_stats.cell(row_idx, 2, len(group_courses))
        ws_stats.cell(row_idx, 3, len(set(c.subject.name for c in group_courses)))
        ws_stats.cell(row_idx, 4, len(set(c.teacher.name for c in group_courses)))

    _auto_column_width(ws_stats)

    wb.save(output_path)
    log.info("Schedule exported to: %s", output_path)
    print(f"  ✓ Excel file saved: {output_path}")


def _write_header_row(ws, headers, start_row=1):
    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    for col, h in enumerate(headers, start=1):
        cell = ws.cell(start_row, col, h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")


def _auto_column_width(ws):
    for col in ws.columns:
        max_len = max((len(str(cell.value or "")) for cell in col), default=10)
        ws.column_dimensions[get_column_letter(col[0].column)].width = min(max_len + 4, 40)
