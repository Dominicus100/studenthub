
from pydantic import BaseModel, EmailStr, ConfigDict


class StudentCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    course: str


class StudentResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: EmailStr
    course: str

    model_config = ConfigDict(from_attributes=True)
