"""
Schedulix AI — Data Models
Defines all core data structures: University, Subject, Teacher, Room, Timeslot, Promotion, Group
"""

from dataclasses import dataclass, field
from datetime import date, time
from typing import List, Optional, Dict


@dataclass
class Timeslot:
    """Represents a single allowed time band in a day."""
    index: int          # absolute index across the entire semester
    date: date
    start: time
    end: time
    day_index: int      # 0 = Monday ... 6 = Sunday
    slot_in_day: int    # 0-based position within that day

    def __repr__(self):
        return f"{self.date.strftime('%a %d-%b')} {self.start.strftime('%H:%M')}-{self.end.strftime('%H:%M')}"


@dataclass
class Room:
    """Represents a physical or virtual classroom."""
    index: int
    name: str
    room_type: str      # 'default', 'lab', 'amphitheatre', 'online'

    @property
    def is_online(self):
        return self.room_type == 'online'

    def __repr__(self):
        return f"Room({self.name}, {self.room_type})"


@dataclass
class Subject:
    """Represents an academic subject."""
    index: int
    subject_id: str
    name: str
    promotion: str      # e.g. 'A1', 'A2', 'A3'
    hours: int          # total credit hours to be delivered
    colour: str = '#6366f1'

    @property
    def num_sessions(self) -> int:
        """Number of 90-minute sessions required."""
        return self.hours // 2  # 90-min slots = 1.5 hrs, hours given in credit hrs

    def __repr__(self):
        return f"Subject({self.subject_id}, {self.name}, {self.hours}h)"


@dataclass
class Teacher:
    """Represents a faculty member."""
    index: int
    teacher_id: str
    name: str
    subject_ids: List[str]          # list of subject IDs this teacher can teach
    availability_slots: List[int]   # list of absolute timeslot indices when available

    def __repr__(self):
        return f"Teacher({self.name})"


@dataclass
class Group:
    """Represents a student group within a promotion."""
    name: str
    promotion: str

    def __repr__(self):
        return f"Group({self.name})"


@dataclass
class Promotion:
    """Represents a year/cohort with its groups and subjects."""
    name: str           # e.g. 'A1'
    groups: List[Group]
    subjects: List[Subject]

    def __repr__(self):
        return f"Promotion({self.name}, {len(self.groups)} groups, {len(self.subjects)} subjects)"


@dataclass
class University:
    """Top-level container for the entire scheduling problem instance."""
    name: str
    start_date: date
    total_days: int
    promotions: List[Promotion]
    rooms: List[Room]
    teachers: List[Teacher]
    timeslots: List[Timeslot]       # flat list of all (date, timeband) combinations

    def slots_per_day(self) -> int:
        if not self.timeslots:
            return 0
        return max(ts.slot_in_day for ts in self.timeslots) + 1

    def __repr__(self):
        return (
            f"University({self.name}, {self.total_days} days, "
            f"{len(self.promotions)} promotions, "
            f"{len(self.rooms)} rooms, "
            f"{len(self.teachers)} teachers, "
            f"{len(self.timeslots)} timeslots)"
        )


@dataclass
class Course:
    """A materialised course session — output of the solver."""
    timeslot: Timeslot
    group: Group
    subject: Subject
    teacher: Teacher
    room: Room

    def __repr__(self):
        return (
            f"Course({self.subject.name} | {self.group.name} | "
            f"{self.teacher.name} | {self.room.name} | {self.timeslot})"
        )
