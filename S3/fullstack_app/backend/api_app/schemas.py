from ninja import Schema
from pydantic import EmailStr


class UserCreateSchema(Schema):
    username: str
    email: EmailStr
    password: str


class UserLoginSchema(Schema):
    username: str
    password: str


class UserOutSchema(Schema):
    id: int
    username: str
    email: EmailStr
    is_active: bool


class TokenSchema(Schema):
    access_token: str
    token_type: str = "bearer"
    username: str
    email: str
