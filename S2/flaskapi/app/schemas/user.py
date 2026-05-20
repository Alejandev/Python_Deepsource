from pydantic import BaseModel, EmailStr, Field


class UserSchema(BaseModel):
    name: str = Field(..., min_length=3)
    email: EmailStr
    age: int = Field(..., ge=18)
