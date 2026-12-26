from pydantic import field_validator, BaseModel, ConfigDict,EmailStr,Field


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)

class UserCreate(BaseModel):
    name: str=Field(min_length=2,max_length=100)
    email: EmailStr
    password: str=Field(min_length=8,max_length=128)

    @field_validator("name")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Must not be blank")
        return value


class UserLogin(BaseModel):
    email:EmailStr
    password:str

class TokenResponse(BaseModel):
    access_token:str
    token_type:str

class CsrfTokenResponse(BaseModel):
    csrf_token:str


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)

    @field_validator("name")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Must not be blank")
        return value


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)
