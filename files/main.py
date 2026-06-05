"""
Schedulix AI — Main Entry Point
Run the full scheduling pipeline:
  1. Load data from CSV files
  2. Build CP-SAT constraint model
  3. Solve
  4. Generate intelligence report
  5. Export to Excel
"""

import argparse
import logging
import sys
import os

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger(__name__)


def main():
    parser = argparse.ArgumentParser(
        description="Schedulix AI — Automated Timetable Generator"
    )
    parser.add_argument(
        "--data",
        type=str,
        default="./sample_data",
        help="Path to folder containing CSV input files (default: ./sample_data)",
    )
    parser.add_argument(
        "--output",
        type=str,
        default="schedule.xlsx",
        help="Output Excel file path (default: schedule.xlsx)",
    )
    parser.add_argument(
        "--time-limit",
        type=int,
        default=300,
        help="Solver time limit in seconds (default: 300)",
    )
    args = parser.parse_args()

    print("\n" + "=" * 60)
    print("       SCHEDULIX AI — Automated Timetable Generator")
    print("       D Y Patil International University, Pune")
    print("=" * 60 + "\n")

    # ── Step 1: Load Data ────────────────────────────────────────────────────
    log.info("Step 1/4 — Loading data from: %s", args.data)
    try:
        from data_loader import build_university
        university = build_university(args.data)
    except FileNotFoundError as e:
        log.error("Data loading failed: %s", e)
        log.error("Make sure all required CSV files exist in: %s", args.data)
        sys.exit(1)
    except Exception as e:
        log.error("Unexpected error loading data: %s", e)
        sys.exit(1)

    print(f"  ✓ Loaded: {university}\n")

    # ── Step 2: Build Constraint Model ───────────────────────────────────────
    log.info("Step 2/4 — Building constraint model...")
    from constraint_model import build_model
    (
        model,
        variables,
        teacher_vars,
        conflict_penalties,
        balance_penalties,
        gap_penalties,
        course_list,
    ) = build_model(university)

    total_vars = len(course_list)
    total_constraints = (
        len(conflict_penalties) + len(balance_penalties) + len(gap_penalties)
    )
    print(f"  ✓ Decision variables : {total_vars}")
    print(f"  ✓ Penalty variables  : {total_constraints}\n")

    # ── Step 3: Solve ────────────────────────────────────────────────────────
    log.info("Step 3/4 — Running CP-SAT solver (time limit: %ds)...", args.time_limit)
    from solver import solve
    courses = solve(
        model=model,
        variables=variables,
        teacher_vars=teacher_vars,
        university=university,
        conflict_penalties=conflict_penalties,
        balance_penalties=balance_penalties,
        gap_penalties=gap_penalties,
        course_list=course_list,
        time_limit_seconds=args.time_limit,
    )

    if not courses:
        log.error("Solver did not find a feasible solution.")
        log.error("Try: relaxing constraints, increasing time limit, or checking data.")
        sys.exit(1)

    print(f"\n  ✓ Schedule generated: {len(courses)} sessions\n")

    # ── Step 4: Report + Export ───────────────────────────────────────────────
    log.info("Step 4/4 — Generating report and exporting...")
    from report import generate_report, export_to_excel
    generate_report(courses, university)
    export_to_excel(courses, output_path=args.output)

    print(f"\n  Done! Open '{args.output}' to view your timetable.\n")


if __name__ == "__main__":
    main()
