
from sqlalchemy.orm import Session
from models import Student
from schemas import StudentCreate


def get_students(db: Session):
    return db.query(Student).all()


def get_student(db: Session, student_id: int):
    return db.query(Student).filter(Student.id == student_id).first()


def create_student(db: Session, student: StudentCreate):
    new_student = Student(**student.model_dump())

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student


def update_student(db: Session, student_id: int, student: StudentCreate):
    existing_student = get_student(db, student_id)

    if existing_student is None:
        return None

    for key, value in student.model_dump().items():
        setattr(existing_student, key, value)

    db.commit()
    db.refresh(existing_student)

    return existing_student


def delete_student(db: Session, student_id: int):
    existing_student = get_student(db, student_id)

    if existing_student is None:
        return None

    db.delete(existing_student)
    db.commit()

    return existing_student
