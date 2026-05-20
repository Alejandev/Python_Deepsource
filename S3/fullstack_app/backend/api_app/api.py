from datetime import datetime, timedelta

import jwt
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from ninja import Router
from ninja.errors import HttpError

from .schemas import TokenSchema, UserCreateSchema, UserLoginSchema, UserOutSchema

router = Router(tags=["Autenticación"])


@router.get("/status")
def status(request):
    return {"status": "ok", "message": "API ready for action 🚀"}


@router.post("/register", response=UserOutSchema)
def register_user(request, data: UserCreateSchema):
    user = User.objects.create_user(
        username=data.username, email=data.email, password=data.password
    )
    return user


@router.get("/users", response=list[UserOutSchema])
def list_users(request):
    return User.objects.all()


@router.put("/users/{user_id}", response=UserOutSchema)
def update_user(request, user_id: int, data: UserCreateSchema):
    user = User.objects.filter(id=user_id).first()
    user.username = data.username
    user.email = data.email
    user.set_password(data.password)
    user.save()
    return user


@router.delete("/users/{user_id}")
def delete_user(request, user_id: int):
    user = User.objects.filter(id=user_id).first()
    user.delete()
    return {"success": True}


@router.patch("/users/{user_id}/toggle-active")
def toggle_user_active(request, user_id: int):
    user = User.objects.filter(id=user_id).first()
    user.is_active = not user.is_active
    user.save()
    return {"success": True}


@router.post("/login", response=TokenSchema)
def login(request, data: UserLoginSchema):
    user = authenticate(request, username=data.username, password=data.password)
    if not user:
        raise HttpError(401, "Credenciales inválidas")

    payload = {"sub": user.username, "exp": datetime.utcnow() + timedelta(minutes=60)}

    token = jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

    return {
        "access_token": token,
        "token_type": "bearer",
        "username": user.username,
        "email": user.email,
    }
