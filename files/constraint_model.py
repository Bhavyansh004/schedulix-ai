"""
Schedulix AI — Constraint Model
Defines all decision variables, hard constraints, and soft constraint objective.
Modules 2, 3, 4 from the project report pseudocode.
"""

import logging
from typing import Dict, List, Tuple

from ortools.sat.python import cp_model

from models import University, Course

log = logging.getLogger(__name__)

SLOT_DURATION_HOURS = 1.5
ONLINE_CAP_FRACTION = 0.30   # max 30% of sessions per subject can be online


def build_model(university: University):
    """
    Builds the CP-SAT model with all decision variables and constraints.

    Returns:
        model           : cp_model.CpModel
        variables       : dict [group_name][subject_name][session_idx] -> {timeslot, room}
        teacher_vars    : dict [group_name][subject_name] -> IntVar
        conflict_penalties : list of BoolVar
        balance_penalties  : list of IntVar
        gap_penalties      : list of BoolVar / IntVar
    """
    model = cp_model.CpModel()

    num_slots = len(university.timeslots)
    num_rooms = len(university.rooms)
    slots_per_day = university.slots_per_day()

    # Find online room index (None if no online room)
    online_idx = next(
        (r.index for r in university.rooms if r.is_online), None
    )

    # ── Module 2: Decision Variables ────────────────────────────────────────

    teacher_vars: Dict[str, Dict[str, cp_model.IntVar]] = {}
    variables: Dict[str, Dict[str, Dict[int, Dict]]] = {}

    conflict_penalties: List = []
    balance_penalties: List = []
    gap_penalties: List = []

    course_list = []   # flat list of (group_name, subject_name, session_idx, var_dict)

    for promotion in university.promotions:
        for group in promotion.groups:
            gname = group.name
            teacher_vars.setdefault(gname, {})
            variables.setdefault(gname, {})

            for subject in promotion.subjects:
                sname = subject.name

                # Teacher assignment variable — one per (group, subject)
                valid_teacher_indices = [
                    t.index for t in university.teachers
                    if subject.subject_id in t.subject_ids
                ]
                if not valid_teacher_indices:
                    log.warning("No teacher found for subject %s — skipping.", sname)
                    continue

                teacher_var = model.NewIntVarFromDomain(
                    cp_model.Domain.FromValues(valid_teacher_indices),
                    f"teacher_{gname}_{sname}"
                )
                teacher_vars[gname][sname] = teacher_var

                # Session variables
                num_sessions = max(1, int(subject.hours / SLOT_DURATION_HOURS))
                variables[gname][sname] = {}

                for i in range(num_sessions):
                    ts_var = model.NewIntVar(0, num_slots - 1, f"ts_{gname}_{sname}_{i}")
                    room_var = model.NewIntVar(0, num_rooms - 1, f"room_{gname}_{sname}_{i}")
                    var_dict = {
                        "timeslot": ts_var,
                        "room": room_var,
                        "group": gname,
                        "subject": sname,
                        "session": i,
                    }
                    variables[gname][sname][i] = var_dict
                    course_list.append((gname, sname, i, var_dict))

    log.info("Decision variables created: %d sessions", len(course_list))

    # ── Module 3: Hard Constraints ───────────────────────────────────────────

    # H1: No Room Overlap (excluding online room)
    for idx_a in range(len(course_list)):
        for idx_b in range(idx_a + 1, len(course_list)):
            gA, sA, iA, vA = course_list[idx_a]
            gB, sB, iB, vB = course_list[idx_b]

            same_ts = model.NewBoolVar(f"same_ts_{idx_a}_{idx_b}")
            same_room = model.NewBoolVar(f"same_room_{idx_a}_{idx_b}")

            model.Add(vA["timeslot"] == vB["timeslot"]).OnlyEnforceIf(same_ts)
            model.Add(vA["timeslot"] != vB["timeslot"]).OnlyEnforceIf(same_ts.Not())
            model.Add(vA["room"] == vB["room"]).OnlyEnforceIf(same_room)
            model.Add(vA["room"] != vB["room"]).OnlyEnforceIf(same_room.Not())

            if online_idx is not None:
                c1_online = model.NewBoolVar(f"c1_online_{idx_a}_{idx_b}")
                c2_online = model.NewBoolVar(f"c2_online_{idx_a}_{idx_b}")
                model.Add(vA["room"] == online_idx).OnlyEnforceIf(c1_online)
                model.Add(vA["room"] != online_idx).OnlyEnforceIf(c1_online.Not())
                model.Add(vB["room"] == online_idx).OnlyEnforceIf(c2_online)
                model.Add(vB["room"] != online_idx).OnlyEnforceIf(c2_online.Not())

                conflict = model.NewBoolVar(f"room_conflict_{idx_a}_{idx_b}")
                model.AddBoolAnd([same_ts, same_room, c1_online.Not(), c2_online.Not()]).OnlyEnforceIf(conflict)
                model.AddBoolOr([same_ts.Not(), same_room.Not(), c1_online, c2_online]).OnlyEnforceIf(conflict.Not())
            else:
                conflict = model.NewBoolVar(f"room_conflict_{idx_a}_{idx_b}")
                model.AddBoolAnd([same_ts, same_room]).OnlyEnforceIf(conflict)
                model.AddBoolOr([same_ts.Not(), same_room.Not()]).OnlyEnforceIf(conflict.Not())

            conflict_penalties.append(conflict)

    # H2: Online Hour Cap — max 30% of sessions per (group, subject) can be online
    if online_idx is not None:
        for gname, subj_dict in variables.items():
            for sname, sessions in subj_dict.items():
                total = len(sessions)
                max_online = int(ONLINE_CAP_FRACTION * total)
                online_vars = []
                for i, vd in sessions.items():
                    is_online = model.NewBoolVar(f"is_online_{gname}_{sname}_{i}")
                    model.Add(vd["room"] == online_idx).OnlyEnforceIf(is_online)
                    model.Add(vd["room"] != online_idx).OnlyEnforceIf(is_online.Not())
                    online_vars.append(is_online)
                model.Add(sum(online_vars) <= max_online)

    # H3: No Group Timeslot Collision — same group can't have two classes at the same time
    group_sessions: Dict[str, List] = {}
    for gname, sname, i, vd in course_list:
        group_sessions.setdefault(gname, []).append(vd)

    for gname, sessions in group_sessions.items():
        for idx_a in range(len(sessions)):
            for idx_b in range(idx_a + 1, len(sessions)):
                model.Add(sessions[idx_a]["timeslot"] != sessions[idx_b]["timeslot"])

    # H4: No Teacher Timeslot Collision — same teacher can't teach two classes at once
    for idx_a in range(len(course_list)):
        for idx_b in range(idx_a + 1, len(course_list)):
            gA, sA, iA, vA = course_list[idx_a]
            gB, sB, iB, vB = course_list[idx_b]

            t_var_A = teacher_vars.get(gA, {}).get(sA)
            t_var_B = teacher_vars.get(gB, {}).get(sB)
            if t_var_A is None or t_var_B is None:
                continue

            same_ts = model.NewBoolVar(f"teacher_ts_{idx_a}_{idx_b}")
            same_teacher = model.NewBoolVar(f"same_teacher_{idx_a}_{idx_b}")

            model.Add(vA["timeslot"] == vB["timeslot"]).OnlyEnforceIf(same_ts)
            model.Add(vA["timeslot"] != vB["timeslot"]).OnlyEnforceIf(same_ts.Not())
            model.Add(t_var_A == t_var_B).OnlyEnforceIf(same_teacher)
            model.Add(t_var_A != t_var_B).OnlyEnforceIf(same_teacher.Not())

            teacher_conflict = model.NewBoolVar(f"teacher_conflict_{idx_a}_{idx_b}")
            model.AddBoolAnd([same_ts, same_teacher]).OnlyEnforceIf(teacher_conflict)
            model.AddBoolOr([same_ts.Not(), same_teacher.Not()]).OnlyEnforceIf(teacher_conflict.Not())
            conflict_penalties.append(teacher_conflict)

    # H5: Teacher Availability
    for gname, sname, i, vd in course_list:
        t_var = teacher_vars.get(gname, {}).get(sname)
        if t_var is None:
            continue
        for teacher in university.teachers:
            if not teacher.availability_slots:
                continue
            is_assigned = model.NewBoolVar(f"is_assigned_{gname}_{sname}_{i}_{teacher.index}")
            model.Add(t_var == teacher.index).OnlyEnforceIf(is_assigned)
            model.Add(t_var != teacher.index).OnlyEnforceIf(is_assigned.Not())

            forbidden = set(range(len(university.timeslots))) - set(teacher.availability_slots)
            for s in forbidden:
                model.Add(vd["timeslot"] != s).OnlyEnforceIf(is_assigned)

    # H6: Lunch Break Guarantee — each group must have one free lunch slot per day
    # Lunch slots are slot_in_day index 2 (11:45-13:15) and 3 (13:30-15:00)
    LUNCH_SLOTS = {2, 3}
    num_days = university.total_days
    slots_per_day_val = slots_per_day

    for gname, sessions in group_sessions.items():
        for day_idx in range(num_days):
            day_start = day_idx * slots_per_day_val
            lunch_bools = []
            for ls in LUNCH_SLOTS:
                abs_lunch = day_start + ls
                if abs_lunch < len(university.timeslots):
                    for vd in sessions:
                        is_at_lunch = model.NewBoolVar(f"lunch_{gname}_{day_idx}_{ls}_{vd['session']}")
                        model.Add(vd["timeslot"] == abs_lunch).OnlyEnforceIf(is_at_lunch)
                        model.Add(vd["timeslot"] != abs_lunch).OnlyEnforceIf(is_at_lunch.Not())
                        lunch_bools.append(is_at_lunch)
            if lunch_bools:
                model.Add(sum(lunch_bools) <= 1)

    # H7: Weekend Blackout — block Saturday PM (slot 3 onwards) and all Sunday slots
    # Since we only generate weekday slots in data_loader, this acts as a safety net
    blocked_slots = [
        ts.index for ts in university.timeslots
        if ts.day_index == 5 and ts.slot_in_day >= 3   # Saturday PM
        or ts.day_index == 6                             # Sunday
    ]
    for _, _, _, vd in course_list:
        for bs in blocked_slots:
            model.Add(vd["timeslot"] != bs)

    log.info("Hard constraints applied. Conflict penalty vars: %d", len(conflict_penalties))

    # ── Module 4: Soft Constraint Objective ──────────────────────────────────

    # S1: Daily Load Balancing — penalize deviation from average sessions per day
    for gname, sessions in group_sessions.items():
        total_sessions = len(sessions)
        if num_days == 0:
            continue
        avg = total_sessions // num_days

        for day_idx in range(num_days):
            day_start = day_idx * slots_per_day_val
            day_end = day_start + slots_per_day_val

            daily_bools = []
            for vd in sessions:
                in_day = model.NewBoolVar(f"in_day_{gname}_{day_idx}_{vd['session']}")
                model.Add(vd["timeslot"] >= day_start).OnlyEnforceIf(in_day)
                model.Add(vd["timeslot"] < day_end).OnlyEnforceIf(in_day)
                model.AddBoolOr([
                    model.NewBoolVar(f"not_in_day_{gname}_{day_idx}_{vd['session']}")
                ]).OnlyEnforceIf(in_day.Not())
                daily_bools.append(in_day)

            daily_count = model.NewIntVar(0, total_sessions, f"daily_count_{gname}_{day_idx}")
            model.Add(daily_count == sum(daily_bools))

            deviation = model.NewIntVar(0, total_sessions, f"dev_{gname}_{day_idx}")
            model.AddAbsEquality(deviation, daily_count - avg)
            balance_penalties.append(deviation)

    # S2: Gap Minimisation — penalize idle slots between first and last class of the day
    for gname, sessions in group_sessions.items():
        for day_idx in range(num_days):
            day_start = day_idx * slots_per_day_val
            day_slots = list(range(day_start, day_start + slots_per_day_val))

            for s_early_local in range(slots_per_day_val):
                for s_late_local in range(s_early_local + 2, slots_per_day_val):
                    if s_early_local in LUNCH_SLOTS or s_late_local in LUNCH_SLOTS:
                        continue
                    abs_early = day_start + s_early_local
                    abs_late = day_start + s_late_local
                    if abs_early >= len(university.timeslots) or abs_late >= len(university.timeslots):
                        continue

                    early_occupied = model.NewBoolVar(f"early_{gname}_{day_idx}_{s_early_local}")
                    late_occupied = model.NewBoolVar(f"late_{gname}_{day_idx}_{s_late_local}")

                    early_bools = []
                    late_bools = []
                    for vd in sessions:
                        e = model.NewBoolVar(f"e_{gname}_{day_idx}_{s_early_local}_{vd['session']}")
                        model.Add(vd["timeslot"] == abs_early).OnlyEnforceIf(e)
                        model.Add(vd["timeslot"] != abs_early).OnlyEnforceIf(e.Not())
                        early_bools.append(e)

                        l = model.NewBoolVar(f"l_{gname}_{day_idx}_{s_late_local}_{vd['session']}")
                        model.Add(vd["timeslot"] == abs_late).OnlyEnforceIf(l)
                        model.Add(vd["timeslot"] != abs_late).OnlyEnforceIf(l.Not())
                        late_bools.append(l)

                    model.AddBoolOr(early_bools).OnlyEnforceIf(early_occupied)
                    model.AddBoolOr([b.Not() for b in early_bools]).OnlyEnforceIf(early_occupied.Not())
                    model.AddBoolOr(late_bools).OnlyEnforceIf(late_occupied)
                    model.AddBoolOr([b.Not() for b in late_bools]).OnlyEnforceIf(late_occupied.Not())

                    # Check middle slots empty
                    middle_slots = range(s_early_local + 1, s_late_local)
                    middle_empty_bools = []
                    for mid_local in middle_slots:
                        abs_mid = day_start + mid_local
                        if abs_mid >= len(university.timeslots):
                            continue
                        mid_occupied = model.NewBoolVar(f"mid_{gname}_{day_idx}_{mid_local}")
                        mid_course_bools = []
                        for vd in sessions:
                            m = model.NewBoolVar(f"m_{gname}_{day_idx}_{mid_local}_{vd['session']}")
                            model.Add(vd["timeslot"] == abs_mid).OnlyEnforceIf(m)
                            model.Add(vd["timeslot"] != abs_mid).OnlyEnforceIf(m.Not())
                            mid_course_bools.append(m)
                        if mid_course_bools:
                            model.AddBoolOr(mid_course_bools).OnlyEnforceIf(mid_occupied)
                            model.AddBoolOr([b.Not() for b in mid_course_bools]).OnlyEnforceIf(mid_occupied.Not())
                            middle_empty_bools.append(mid_occupied.Not())

                    if middle_empty_bools:
                        gap_var = model.NewBoolVar(f"gap_{gname}_{day_idx}_{s_early_local}_{s_late_local}")
                        model.AddBoolAnd([early_occupied, late_occupied] + middle_empty_bools).OnlyEnforceIf(gap_var)
                        model.AddBoolOr(
                            [early_occupied.Not(), late_occupied.Not()] +
                            [b.Not() for b in middle_empty_bools]
                        ).OnlyEnforceIf(gap_var.Not())
                        gap_penalties.append(gap_var)

    # S3: Late Slot Minimisation — penalize slots 5 and 6 (17:00-20:15)
    LATE_SLOTS_LOCAL = {5, 6}
    for day_idx in range(num_days):
        for ls in LATE_SLOTS_LOCAL:
            abs_late = day_idx * slots_per_day_val + ls
            if abs_late >= len(university.timeslots):
                continue
            for _, _, _, vd in course_list:
                is_late = model.NewBoolVar(f"is_late_{day_idx}_{ls}_{vd['session']}")
                model.Add(vd["timeslot"] == abs_late).OnlyEnforceIf(is_late)
                model.Add(vd["timeslot"] != abs_late).OnlyEnforceIf(is_late.Not())
                gap_penalties.append(is_late)

    # Build objective
    total_cost = (
        sum(conflict_penalties) * 1000 +   # high weight — treat conflicts as near-hard
        sum(balance_penalties) * 10 +
        sum(gap_penalties)
    )
    model.Minimize(total_cost)

    log.info(
        "Model built | conflict_penalties=%d | balance_penalties=%d | gap_penalties=%d",
        len(conflict_penalties), len(balance_penalties), len(gap_penalties)
    )

    return model, variables, teacher_vars, conflict_penalties, balance_penalties, gap_penalties, course_list
