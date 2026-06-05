"""
Schedulix AI — Solver
CP-SAT solver execution, solution callback, and schedule materialisation.
Module 5: SolveAndMaterialise
"""

import logging
import time as time_module
from typing import List, Dict, Optional

from ortools.sat.python import cp_model

from models import University, Course, Group, Subject, Teacher, Room, Timeslot

log = logging.getLogger(__name__)


class ChronometerCallback(cp_model.CpSolverSolutionCallback):
    """
    Tracks real-time solver metrics:
      - wall clock time
      - number of feasible solutions found
      - best objective value so far
    """

    def __init__(self, conflict_penalties, balance_penalties, gap_penalties):
        super().__init__()
        self._conflict_penalties = conflict_penalties
        self._balance_penalties = balance_penalties
        self._gap_penalties = gap_penalties
        self._solution_count = 0
        self._start_wall = time_module.time()

    def on_solution_callback(self):
        self._solution_count += 1
        elapsed = time_module.time() - self._start_wall

        conflict_sum = sum(self.Value(p) for p in self._conflict_penalties)
        balance_sum = sum(self.Value(p) for p in self._balance_penalties)
        gap_sum = sum(self.Value(p) for p in self._gap_penalties)
        obj = conflict_sum * 1000 + balance_sum * 10 + gap_sum

        log.info(
            "[Solution #%d] Time=%.1fs | Obj=%d (conflicts=%d, balance=%d, gaps=%d)",
            self._solution_count, elapsed, obj, conflict_sum, balance_sum, gap_sum,
        )

    @property
    def solution_count(self):
        return self._solution_count


def solve(
    model: cp_model.CpModel,
    variables: Dict,
    teacher_vars: Dict,
    university: University,
    conflict_penalties,
    balance_penalties,
    gap_penalties,
    course_list: List,
    time_limit_seconds: int = 300,
) -> Optional[List[Course]]:
    """
    Runs the CP-SAT solver and materialises the solution into Course objects.

    Returns:
        List of Course objects if a feasible solution is found, else None.
    """
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = time_limit_seconds
    solver.parameters.num_search_workers = 8   # use available cores

    callback = ChronometerCallback(conflict_penalties, balance_penalties, gap_penalties)

    log.info("Starting CP-SAT solver (time limit: %ds)...", time_limit_seconds)
    wall_start = time_module.time()

    status = solver.SolveWithSolutionCallback(model, callback)

    wall_elapsed = time_module.time() - wall_start
    log.info("Solver finished in %.2f seconds | Status: %s | Solutions found: %d",
             wall_elapsed, solver.StatusName(status), callback.solution_count)

    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        log.info("Objective value: %d", solver.ObjectiveValue())
        courses = _materialise(solver, variables, teacher_vars, university, course_list)
        return courses
    else:
        log.error("No feasible solution found. Status: %s", solver.StatusName(status))
        return None


def _materialise(
    solver: cp_model.CpSolver,
    variables: Dict,
    teacher_vars: Dict,
    university: University,
    course_list: List,
) -> List[Course]:
    """
    Maps solver integer values back to Python objects to produce Course instances.
    """
    courses = []

    for gname, sname, i, vd in course_list:
        ts_idx = solver.Value(vd["timeslot"])
        room_idx = solver.Value(vd["room"])
        t_var = teacher_vars.get(gname, {}).get(sname)
        if t_var is None:
            continue
        teacher_idx = solver.Value(t_var)

        timeslot_obj = university.timeslots[ts_idx]
        room_obj = university.rooms[room_idx]
        teacher_obj = university.teachers[teacher_idx]

        # Find group and subject objects
        group_obj = None
        subject_obj = None
        for promotion in university.promotions:
            for g in promotion.groups:
                if g.name == gname:
                    group_obj = g
            for s in promotion.subjects:
                if s.name == sname:
                    subject_obj = s

        if group_obj and subject_obj:
            courses.append(Course(
                timeslot=timeslot_obj,
                group=group_obj,
                subject=subject_obj,
                teacher=teacher_obj,
                room=room_obj,
            ))

    log.info("Materialised %d course sessions.", len(courses))
    return courses
